package be.sportgreenmoove.app.ui

import android.os.SystemClock
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.ComposeTestRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performScrollTo
import be.sportgreenmoove.app.services.AndroidRuntime
import com.google.firebase.database.DataSnapshot
import com.google.firebase.database.DatabaseError
import com.google.firebase.database.ValueEventListener
import java.util.concurrent.atomic.AtomicReference
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeout
import org.json.JSONArray
import org.json.JSONObject

internal fun verifyDriverLiveConnection(
    compose: ComposeTestRule,
    mock: LocalMockLocation,
    previousCapturedAt: Long,
    readRidePoint: suspend () -> LocalDriverRidePoint,
    captureWarning: () -> Unit,
): JSONObject {
    val database = AndroidRuntime.liveDatabase()
    val connection = database.getReference(".info/connected")
    val current = AtomicReference<Boolean?>()
    val listenerError = AtomicReference<DatabaseError?>()
    val listener = object : ValueEventListener {
        override fun onDataChange(snapshot: DataSnapshot) {
            current.set(snapshot.getValue(Boolean::class.java))
        }
        override fun onCancelled(error: DatabaseError) {
            listenerError.set(error)
        }
    }
    val states = JSONArray()
    fun expectConnection(expected: Boolean) {
        compose.waitUntil(20_000) {
            listenerError.get()?.let { throw it.toException() }
            current.get() == expected
        }
        states.put(expected)
    }
    fun warningVisible(): Boolean =
        compose.onAllNodesWithTag(SgmTestTags.ActiveRideStaleWarning).fetchSemanticsNodes().isNotEmpty()

    connection.addValueEventListener(listener)
    try {
        expectConnection(true)
        compose.waitUntil(75_000) { (compose.displayedDriverPositionAge() ?: 0) >= 60 }
        database.goOffline()
        expectConnection(false)
        println("Realtime Database client disconnected for the open driver screen.")

        val latitude = 50.7187
        val longitude = 4.6187
        val wallTime = System.currentTimeMillis()
        val elapsed = SystemClock.elapsedRealtimeNanos()
        lateinit var uploadedWhileOffline: LocalDriverRidePoint
        withMockLocationFeed(update = { mock.emit(wallTime, elapsed, latitude, longitude) }) {
            val stored = awaitMovedDriverPoint(previousCapturedAt, latitude, longitude, readRidePoint)
            compose.waitUntil(40_000) { warningVisible() }
            compose.onNodeWithTag(SgmTestTags.ActiveRideStaleWarning).performScrollTo().assertIsDisplayed()
            uploadedWhileOffline = runBlocking { withTimeout(10_000) { readRidePoint() } }
            check(uploadedWhileOffline.capturedAt == stored.capturedAt && uploadedWhileOffline.ageMs in 0L..45_000L) {
                "The backend must retain the moved point as fresh when the driver screen warns."
            }
            check(current.get() == false)
            println("Driver screen is stale while the callable reads the fresh GPS point.")
            captureWarning()
        }

        database.goOnline()
        expectConnection(true)
        var recoveredAge = Int.MAX_VALUE
        compose.waitUntil(20_000) {
            recoveredAge = compose.displayedDriverPositionAge() ?: Int.MAX_VALUE
            !warningVisible() && recoveredAge < 60
        }
        compose.onNodeWithTag(SgmTestTags.ActiveRideScreen).assertIsDisplayed()
        compose.onNodeWithTag(SgmTestTags.ActiveRideVehicleUpdate).performScrollTo().assertIsDisplayed()
        println("Driver display recovered after the Realtime Database client reconnected.")
        return JSONObject().put("connectionStates", states).put("warningWhileDisconnected", true)
            .put("uploadedWhileDisconnectedAt", uploadedWhileOffline.capturedAt)
            .put("backendAgeAtWarningMs", uploadedWhileOffline.ageMs)
            .put("recoveredDisplayAgeSeconds", recoveredAge).put("rideScreenStayedOpen", true)
    } finally {
        database.goOnline()
        connection.removeEventListener(listener)
    }
}
