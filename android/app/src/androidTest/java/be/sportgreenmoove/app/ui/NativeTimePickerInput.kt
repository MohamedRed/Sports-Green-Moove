package be.sportgreenmoove.app.ui

import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.uiautomator.By
import androidx.test.uiautomator.BySelector
import androidx.test.uiautomator.UiDevice
import androidx.test.uiautomator.Until
import java.time.LocalTime

internal fun enterNativePickerTime(time: LocalTime, confirm: Boolean = true) {
    val instrumentation = InstrumentationRegistry.getInstrumentation()
    val device = UiDevice.getInstance(instrumentation)
    fun control(selector: BySelector) = requireNotNull(device.wait(Until.findObject(selector), 15_000)) {
        "The configured Android time picker did not expose $selector"
    }
    fun enter(id: String, value: Int) {
        val field = By.res("android", id)
        control(field).click()
        // Keyboard focus can replace the accessibility node for the field.
        instrumentation.waitForIdleSync()
        control(By.res("android", id).focused(true)).text = value.toString()
        check(control(field).text.toIntOrNull() == value) { "The time picker did not retain $value in $id" }
    }

    control(By.res("android", "toggle_mode")).click()
    enter("input_hour", time.hour)
    enter("input_minute", time.minute)
    control(By.res("android", if (confirm) "button1" else "button2")).click()
    check(device.wait(Until.gone(By.res("android", "input_minute")), 15_000)) {
        "The time picker did not close after the selected action"
    }
}
