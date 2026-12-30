package be.sportgreenmoove.app.ui

import android.content.Context
import android.location.Location
import android.os.SystemClock
import be.sportgreenmoove.app.BuildConfig
import com.google.android.gms.location.LocationServices
import com.google.android.gms.tasks.Tasks
import java.util.concurrent.TimeUnit
import java.io.File
import org.json.JSONObject

internal class LocalMockLocation(context: Context) : AutoCloseable {
    private val client = LocationServices.getFusedLocationProviderClient(context)

    init {
        check(BuildConfig.DEBUG && BuildConfig.SGM_USE_FIREBASE_EMULATOR)
        val session = JSONObject(File(context.filesDir, "local-qa-session.json").readText())
        check(session.getString("projectId") == "demo-sgm-local-qa" && session.getBoolean("disposableEmulator"))
        Tasks.await(client.setMockMode(true), 15, TimeUnit.SECONDS)
    }

    fun emit(
        capturedAt: Long = System.currentTimeMillis(),
        captureElapsedNanos: Long = SystemClock.elapsedRealtimeNanos(),
        latitudeDegrees: Double = 50.7167,
        longitudeDegrees: Double = 4.6167,
    ): Location {
        val location = Location("fused").apply {
            latitude = latitudeDegrees
            longitude = longitudeDegrees
            accuracy = 5f
            time = capturedAt
            elapsedRealtimeNanos = captureElapsedNanos
        }
        Tasks.await(client.setMockLocation(location), 15, TimeUnit.SECONDS)
        return location
    }

    override fun close() {
        Tasks.await(client.setMockMode(false), 15, TimeUnit.SECONDS)
    }
}
