# 仅针对 ESP32-S3-Touch-AMOLED-1.75C

核查日期：2026-12-10。主来源官方仓库 c2f5ee1bc721417e126f26630eef7ad45d19d56c。

- https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-1.75C
- 官方 README.md、examples/esp-idf/02_lvgl_demo_v9/main/idf_component.yml、sdkconfig.defaults
- 官方 examples/arduino/libraries/board_config/pin_config.h（下表引脚），hardware/schematic/ 原理图待到货交叉确认。
- 用户指定 https://docs.waveshare.net/ESP32-S3-Touch-AMOLED-1.75C/ 和官方 README 指向的 docs.waveshare.com 地址均返回403，未读取成功。
- https://docs.lvgl.io/ 的 SDL 文档请求返回403；实际按 LVGL v9.5.0 官方源码 src/drivers/sdl 与 CMake 配置编译验证。
- https://github.com/espressif/esp-brookesia 核查提交 708bf2e3e2b8793f7bb9bc3bcb57f8ce9253700b。master v0.8 需要 IDF >=6.0；release/v0.7 标示支持 >=5.5 <=6.0。暂不直接纳入整套系统，借鉴 HAL / service / app 生命周期分层，避免把 watch UI 框架和自有 Motion 叠加。未来采用稳定组件前单独验证 LVGL 9.5 兼容性。

| 项目 | 官方证据 |
|---|---|
| MCU | ESP32-S3；示例 CPU 240 MHz |
| 存储 | 32 MB Flash、8 MB PSRAM；示例 octal PSRAM 80 MHz |
| 显示 | 466×466、QSPI、CO5300 |
| 触控 | CST9217 / I2C |
| 电源 / IMU | AXP2101 / QMI8658 |
| 音频 | ES7210 双数字麦 ADC / ES8311 codec |
| LCD SDIO0..3 | GPIO 4,5,6,7 |
| LCD SCLK / RESET / CS | GPIO 38 / 1 / 12 |
| I2C SDA / SCL | GPIO 15 / 14 |
| TP INT / RST | GPIO 11 / 2 |

严禁套用1.75非C、1.8、2.06等型号驱动。固件通过专用 waveshare/esp32_s3_touch_amoled_1_75c BSP 引入，不再抄写一套裸驱动。官方当前示例 LVGL=9.5.0，BSP ^3.0.0，IDF CI 列 v5.5.5/v6.0.2；本项目暂取5.5.5与BSP 3.0.0，编译状态见 README。

边界疑点：需求是圆形可视区；当前官方 README 文案写 square AMOLED。466×466 只说明寻址尺寸，不能据此确认有效物理形状。桌面先遵循圆形安全区，硬件可视边界以到货面板/盖板为准。电池容量、续航、亮度、可持续刷新率均不做未经验证的承诺。
