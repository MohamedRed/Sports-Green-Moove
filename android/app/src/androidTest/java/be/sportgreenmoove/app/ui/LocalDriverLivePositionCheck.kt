package be.sportgreenmoove.app.ui

import android.os.SystemClock
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.ComposeTestRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performScrollTo
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONObject
import kotlin.math.abs

internal fun verifyDriverLivePosition(
    compose: ComposeTestRule,
    mock: LocalMockLocation,
    readRidePoint: suspend () -> Map<*, *>,
): JSONObject {
    val rideScreen = compose.onNodeWithTag(SgmTestTags.ActiveRideScreen)
    val vehicleLabel = compose.onNodeWithTag(SgmTestTags.ActiveRideVehicleUpdate)
    rideScreen.assertIsDisplayed()
    vehicleLabel.performScrollTo().assertIsDisplayed()
    val ageLabel = Regex("""Secours GPS · il y a (\d+) s""")
    fun displayedAgeSeconds(): Int? {
        val label = compose.onAllNodesWithTag(SgmTestTags.ActiveRideVehicleUpdate).fetchSemanticsNodes()
            .singleOrNull()?.config?.getOrNull(SemanticsProperties.Text)?.singleOrNull()?.text ?: return null
        return if (label == "Secours GPS · à l’instant") 0 else ageLabel.matchEntire(label)?.groupValues?.get(1)?.toInt()
    }

    var ageBefore = 0
    compose.waitUntil(50_000) {
        ageBefore = displayedAgeSeconds() ?: 0
        ageBefore >= 30
    }
    val previous = runBlocking { readRidePoint() }
    val previousCapturedAt = (previous["capturedAt"] as Number).toLong()
    val wallTime = System.currentTimeMillis()
    val elapsedNanos = SystemClock.elapsedRealtimeNanos()
    val movedLatitude = 50.7177
    val movedLongitude = 4.6177
    fun isNewPoint(point: Map<*, *>): Boolean =
        (point["capturedAt"] as Number).toLong() > previousCapturedAt &&
            abs((point["lat"] as Number).toDouble() - movedLatitude) < 0.0001 &&
            abs((point["lng"] as Number).toDouble() - movedLongitude) < 0.0001
    var movedCapturedAt = 0L
    var ageAfter = Int.MAX_VALUE
    withMockLocationFeed(update = { mock.emit(wallTime, elapsedNanos, movedLatitude, movedLongitude) }) {
        val storedPoint = runBlocking {
            withTimeoutOrNull(25_000) {
                var candidate = readRidePoint()
                while (!isNewPoint(candidate)) {
                    delay(500)
                    candidate = readRidePoint()
                }
                candidate
            }
        }
        checkNotNull(storedPoint) { "The moved GPS point did not reach the driver ride record." }
        movedCapturedAt = (storedPoint["capturedAt"] as Number).toLong()
        println("Moved GPS point verified in the ride record; checking the open driver screen.")
        compose.waitUntil(40_000) {
            ageAfter = displayedAgeSeconds() ?: Int.MAX_VALUE
            ageAfter <= 20
        }
    }
    rideScreen.assertIsDisplayed()
    vehicleLabel.assertIsDisplayed()
    return JSONObject().put("ageBeforeSeconds", ageBefore).put("ageAfterSeconds", ageAfter)
        .put("previousCapturedAt", previousCapturedAt).put("movedCapturedAt", movedCapturedAt)
        .put("rideScreenStayedOpen", true)
}
