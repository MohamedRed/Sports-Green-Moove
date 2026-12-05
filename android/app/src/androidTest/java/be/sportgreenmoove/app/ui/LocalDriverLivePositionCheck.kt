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

internal data class LocalDriverRidePoint(
    val capturedAt: Long,
    val latitude: Double,
    val longitude: Double,
    val ageMs: Long,
)

private val driverAgeLabel = Regex("""Secours GPS · il y a (\d+) (s|min)""")

internal fun ComposeTestRule.displayedDriverPositionAge(): Int? {
    val label = onAllNodesWithTag(SgmTestTags.ActiveRideVehicleUpdate).fetchSemanticsNodes()
        .singleOrNull()?.config?.getOrNull(SemanticsProperties.Text)?.singleOrNull()?.text ?: return null
    if (label == "Secours GPS · à l’instant") return 0
    val (_, count, unit) = driverAgeLabel.matchEntire(label)?.groupValues ?: return null
    return count.toInt() * if (unit == "min") 60 else 1
}

internal fun awaitMovedDriverPoint(
    previousCapturedAt: Long,
    latitude: Double,
    longitude: Double,
    readRidePoint: suspend () -> LocalDriverRidePoint,
): LocalDriverRidePoint {
    fun matches(point: LocalDriverRidePoint): Boolean =
        point.capturedAt > previousCapturedAt &&
            abs(point.latitude - latitude) < 0.0001 && abs(point.longitude - longitude) < 0.0001
    val storedPoint = runBlocking {
        withTimeoutOrNull(25_000) {
            var candidate = readRidePoint()
            while (!matches(candidate)) {
                delay(500)
                candidate = readRidePoint()
            }
            candidate
        }
    }
    return checkNotNull(storedPoint) { "The moved GPS point did not reach the driver ride record." }
}

internal fun verifyDriverLivePosition(
    compose: ComposeTestRule,
    mock: LocalMockLocation,
    readRidePoint: suspend () -> LocalDriverRidePoint,
): JSONObject {
    val rideScreen = compose.onNodeWithTag(SgmTestTags.ActiveRideScreen)
    val vehicleLabel = compose.onNodeWithTag(SgmTestTags.ActiveRideVehicleUpdate)
    rideScreen.assertIsDisplayed()
    vehicleLabel.performScrollTo().assertIsDisplayed()
    var ageBefore = 0
    compose.waitUntil(50_000) {
        ageBefore = compose.displayedDriverPositionAge() ?: 0
        ageBefore >= 30
    }
    val previousCapturedAt = runBlocking { readRidePoint() }.capturedAt
    val wallTime = System.currentTimeMillis()
    val elapsedNanos = SystemClock.elapsedRealtimeNanos()
    val movedLatitude = 50.7177
    val movedLongitude = 4.6177
    var movedCapturedAt = 0L
    var ageAfter = Int.MAX_VALUE
    withMockLocationFeed(update = { mock.emit(wallTime, elapsedNanos, movedLatitude, movedLongitude) }) {
        movedCapturedAt = awaitMovedDriverPoint(previousCapturedAt, movedLatitude, movedLongitude, readRidePoint).capturedAt
        println("Moved GPS point verified in the ride record; checking the open driver screen.")
        compose.waitUntil(40_000) {
            ageAfter = compose.displayedDriverPositionAge() ?: Int.MAX_VALUE
            ageAfter <= 20
        }
    }
    rideScreen.assertIsDisplayed()
    vehicleLabel.assertIsDisplayed()
    return JSONObject().put("ageBeforeSeconds", ageBefore).put("ageAfterSeconds", ageAfter)
        .put("previousCapturedAt", previousCapturedAt).put("movedCapturedAt", movedCapturedAt)
        .put("rideScreenStayedOpen", true)
}
