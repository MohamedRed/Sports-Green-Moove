package be.sportgreenmoove.app.ui

import androidx.compose.ui.test.hasTestTag
import android.app.ActivityManager
import android.content.Context
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.printToString
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.test.core.app.ActivityScenario
import androidx.test.platform.app.InstrumentationRegistry
import be.sportgreenmoove.app.BuildConfig
import be.sportgreenmoove.app.MainActivity
import be.sportgreenmoove.app.services.ActiveRideLocationService
import be.sportgreenmoove.app.services.AndroidRuntime
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.functions.FirebaseFunctions
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withTimeout
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Rule
import org.junit.Test
import java.io.File
import java.security.MessageDigest

class LocalNativeTrackingStartupTest {
    @get:Rule val compose = createLocalAppComposeRule()
    @Test fun retainedStartupAndWallClockChangesUseMonotonicCaptures() {
        assumeTrue(BuildConfig.DEBUG && BuildConfig.SGM_USE_FIREBASE_EMULATOR)
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val session = JSONObject(File(context.filesDir, "local-qa-session.json").readText())
        check(session.getString("projectId") == "demo-sgm-local-qa" && session.getBoolean("disposableEmulator"))
        val rideId = requireNotNull(InstrumentationRegistry.getArguments().getString("liveRideId"))
        val runtime = AndroidRuntime.create(context); runtime.auth.signOut()
        context.getSharedPreferences("appearance", Context.MODE_PRIVATE).edit().putBoolean("darkTheme", false).commit()
        val directory = File(context.getExternalFilesDir(null), "local-ui-evidence")
        val captures = JSONObject(); val receipts = JSONObject(); val points = JSONObject()
        suspend fun fetchRide(): Map<*, *> =
            FirebaseFunctions.getInstance().getHttpsCallable("getActiveRide").call(mapOf("rideSessionId" to rideId)).await().data as Map<*, *>
        fun serverReference() = runBlocking { fetchRide() }
        suspend fun fetchRidePoint(): LocalDriverRidePoint {
            val ride = fetchRide()["ride"] as Map<*, *>
            assertEquals(rideId, ride["rideSessionId"])
            val point = ride["vehiclePoint"] as Map<*, *>
            val observation = ride["observation"] as Map<*, *>
            return LocalDriverRidePoint((point["capturedAt"] as Number).toLong(), (point["lat"] as Number).toDouble(),
                (point["lng"] as Number).toDouble(), (observation["vehicleAgeMs"] as Number).toLong())
        }
        fun vehicle(): Map<*, *> = runBlocking {
            withTimeout(30_000) {
                AndroidRuntime.liveDatabase().getReference("liveTrips/$rideId/vehicle").get().await().value as Map<*, *>
            }
        }
        fun send(update: Map<String, Any>): Map<*, *> = runBlocking {
            FirebaseFunctions.getInstance().getHttpsCallable("writeLocationBatch")
                .call(mapOf("updates" to listOf(update))).await().data as Map<*, *>
        }
        fun clockPoint(name: String, wallTime: Long, previous: Long): Long {
            val point = vehicle()
            val capture = (point["capturedAt"] as Number).toLong()
            val reference = (serverReference()["serverTimeMs"] as Number).toLong()
            assertEquals("serverElapsedRealtime", point["captureClock"])
            assertEquals(wallTime, (point["deviceCapturedAt"] as Number).toLong())
            assertTrue(capture > previous && capture <= reference)
            assertTrue(kotlin.math.abs(wallTime - capture) > 23 * 60 * 60 * 1000L)
            points.put(name, JSONObject(point))
            return capture
        }
        fun capture(name: String, tag: String) {
            compose.onNodeWithTag(tag).assertIsDisplayed()
            val file = "local-native-startup-$name.png"; captureNativeStartupWindow(compose, file)
            compose.onNodeWithTag(tag).assertIsDisplayed()
            captures.put(file, MessageDigest.getInstance("SHA-256").digest(File(directory, file).readBytes()).joinToString("") { "%02x".format(it) })
        }
        var capturedAt = 0L
        lateinit var liveDisplay: JSONObject
        lateinit var liveConnection: JSONObject
        try {
            LocalMockLocation(context).use { mock ->
                fun step(time: Long, fixedElapsed: Long? = null, action: () -> Unit) = mock.withCaptureFeed(time, fixedElapsed, action)
                fun retainFailure(action: () -> Unit) {
                    try { action() }
                    catch (error: Throwable) {
                        try {
                            captureNativeStartupWindow(compose, "local-native-startup-failure.png")
                            File(directory, "local-native-startup-failure-tree.txt").writeText(
                                compose.onRoot(useUnmergedTree = true).printToString().replace(session.getString("password"), "[REDACTED]"))
                        } catch (diagnostic: Throwable) { error.addSuppressed(diagnostic) }
                        throw error
                    }
                }
                ActivityScenario.launch(MainActivity::class.java).use {
                  retainFailure {
                    waitFor(SgmTestTags.AuthEmailAction)
                    compose.onNodeWithTag(SgmTestTags.AuthEmailInput).performTextInput(session.getString("driver"))
                    compose.onNodeWithTag(SgmTestTags.AuthPasswordInput).performTextInput(session.getString("password"))
                    compose.onNodeWithTag(SgmTestTags.AuthEmailAction).performScrollTo().performClick(); waitFor(SgmTestTags.HomeScreen)
                    compose.onNodeWithTag(SgmTestTags.BottomNavTripsAction).performClick(); waitFor(SgmTestTags.ActiveRideResumeAction)
                    assertEquals(rideId, runBlocking { runtime.firebase.getActiveRide() }?.rideSessionId)
                    val location = mock.emit()
                    capturedAt = (serverReference()["serverTimeMs"] as Number).toLong()
                    val seed = mapOf<String, Any>("rideSessionId" to rideId, "role" to "driver", "lat" to location.latitude,
                        "lng" to location.longitude, "accuracyM" to 5, "capturedAt" to capturedAt)
                    val first = send(seed); assertEquals(1, (first["written"] as Number).toInt())
                    val duplicate = send(seed); assertEquals(0, (duplicate["written"] as Number).toInt())
                    assertEquals("retained", ((duplicate["receipts"] as List<*>).single() as Map<*, *>)["status"])
                    receipts.put("first", JSONObject(first)); receipts.put("duplicate", JSONObject(duplicate))
                    val original = vehicle()
                    step(capturedAt, location.elapsedRealtimeNanos) {
                        compose.onNodeWithTag(SgmTestTags.ActiveRideResumeAction).performScrollTo().performClick()
                        waitFor(SgmTestTags.ActiveRidePickupAction); waitRunning(context, true)
                        assertEquals(original, vehicle())
                        points.put("retainedStart", JSONObject(vehicle()))
                        capture("started", SgmTestTags.ActiveRideScreen)
                    }
                    runtime.firebase.stopNativeLocationFallback(rideId); waitRunning(context, false)
                    compose.onNodeWithTag(SgmTestTags.BottomNavTripsAction).performClick(); waitFor(SgmTestTags.ActiveRideResumeAction)
                    val rejectedAt = (serverReference()["serverTimeMs"] as Number).toLong() + 86_400_000
                    val invalid = send(seed + ("capturedAt" to rejectedAt))
                    assertEquals(0, (invalid["written"] as Number).toInt())
                    assertEquals("invalid", ((invalid["receipts"] as List<*>).single() as Map<*, *>)["status"])
                    assertEquals(original, vehicle()); receipts.put("future", JSONObject(invalid))
                    val ahead = System.currentTimeMillis() + 86_400_000
                    var aheadCapture = 0L
                    step(ahead) {
                        compose.onNodeWithTag(SgmTestTags.ActiveRideResumeAction).performScrollTo().performClick()
                        waitFor(SgmTestTags.ActiveRidePickupAction); waitRunning(context, true)
                        aheadCapture = clockPoint("wallAhead", ahead, capturedAt)
                        compose.onNodeWithText("Position GPS non confirmée. Réessayez.").assertDoesNotExist()
                        capture("ahead", SgmTestTags.ActiveRideScreen)
                    }
                    runtime.firebase.stopNativeLocationFallback(rideId); waitRunning(context, false)
                    compose.onNodeWithTag(SgmTestTags.BottomNavTripsAction).performClick(); waitFor(SgmTestTags.ActiveRideResumeAction)
                    val behind = System.currentTimeMillis() - 86_400_000
                    step(behind) {
                        compose.onNodeWithTag(SgmTestTags.ActiveRideResumeAction).performScrollTo().performClick()
                        waitFor(SgmTestTags.ActiveRidePickupAction); waitRunning(context, true)
                        assertEquals(rideId, runBlocking { runtime.firebase.getActiveRide() }?.rideSessionId)
                        clockPoint("wallBehind", behind, aheadCapture)
                        compose.onNodeWithText("Position GPS non confirmée. Réessayez.").assertDoesNotExist()
                        capture("resumed", SgmTestTags.ActiveRideScreen)
                    }
                    val observedDisplay = verifyDriverLivePosition(compose, mock, ::fetchRidePoint)
                    capture("live-update", SgmTestTags.ActiveRideVehicleUpdate)
                    liveDisplay = observedDisplay.put("movedPoint", JSONObject(vehicle()))
                    liveConnection = verifyDriverLiveConnection(compose, mock, liveDisplay.getLong("movedCapturedAt"), ::fetchRidePoint) {
                        capture("live-disconnected", SgmTestTags.ActiveRideStaleWarning)
                    }
                    capture("live-reconnected", SgmTestTags.ActiveRideVehicleUpdate)
                    liveConnection.put("recoveredPoint", JSONObject(vehicle()))
                    compose.onNodeWithTag(SgmTestTags.BottomNavProfileAction).performClick()
                    compose.onNodeWithText("SE DÉCONNECTER").performScrollTo().performClick(); waitFor(SgmTestTags.AuthEmailAction)
                    waitRunning(context, false); assertNull(FirebaseAuth.getInstance().currentUser)
                    capture("signed-out", SgmTestTags.AuthEmailAction)
                  }
                }
            }
        } finally {
            runtime.firebase.stopNativeLocationFallback(rideId); runtime.auth.signOut()
            runBlocking {
                FirebaseFirestore.getInstance().waitForPendingWrites().await()
                FirebaseFirestore.getInstance().terminate().await()
            }
        }
        File(directory, "local-native-startup-device.json").writeText(JSONObject()
            .put("scope", "local-monotonic-clock-startup-not-physical-gps").put("clockProtocolVersion", 2).put("projectId", "demo-sgm-local-qa")
            .put("runId", session.getString("runId")).put("rideSessionId", rideId).put("capturedAt", capturedAt)
            .put("driverUid", "sgm-qa-driver").put("receipts", receipts).put("points", points).put("screenshots", captures)
            .put("liveDisplay", liveDisplay).put("liveConnection", liveConnection)
            .put("captureMethod", "render-enabled-decor-window-pixel-copy")
            .put("retainedStarted", true).put("futureUploadRejected", true).put("wallAheadStarted", true).put("wallBehindResumed", true)
            .put("serviceStoppedOnSignOut", true).put("mockModeRestored", true).put("driverSignedOut", true)
            .put("firestoreClientTerminated", true)
            .put("physicalDevice", false).put("providerTrackingVerified", false).put("mapMovementVerified", false).toString(2))
    }
    private fun waitFor(tag: String) {
        compose.waitForComposeNode(hasTestTag(tag), 60_000)
        if (tag in setOf(SgmTestTags.ActiveRideResumeAction, SgmTestTags.ActiveRidePickupAction)) compose.onNodeWithTag(tag).performScrollTo()
        compose.onNodeWithTag(tag).assertIsDisplayed()
    }
    private fun waitRunning(context: Context, expected: Boolean) { compose.waitUntil(15_000) { serviceRunning(context) == expected } }
    @Suppress("DEPRECATION")
    private fun serviceRunning(context: Context) = (context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager)
        .getRunningServices(50).any { it.service.className == ActiveRideLocationService::class.java.name }
}
