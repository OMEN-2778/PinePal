#include "bsp/esp-bsp.h"
#include "bsp/display.h"
#include "lvgl.h"
// Hardware bring-up target only. Desktop UI sharing follows panel/touch validation.
void app_main(void) {
    if (!bsp_display_start()) return;
    bsp_display_lock(-1);
    lv_obj_set_style_bg_color(lv_screen_active(), lv_color_hex(0x101b19), 0);
    lv_obj_t *label = lv_label_create(lv_screen_active());
    lv_label_set_text(label, "PinePal\n1.75C board probe\nHardware validation pending");
    lv_obj_set_style_text_color(label, lv_color_hex(0xeee8cf), 0);
    lv_obj_set_style_text_align(label, LV_TEXT_ALIGN_CENTER, 0);
    lv_obj_center(label);
    bsp_display_unlock();
}
