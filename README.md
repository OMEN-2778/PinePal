# PinePal · 菠萝头

**Small screen. Big personality.**

面向 Waveshare **ESP32-S3-Touch-AMOLED-1.75C** 的个人助理终端。当前是第一阶段基础工程：可运行的 LVGL 9.5 / SDL2 桌面交互实验、可复用 C++ Motion 核心、Python / SQLite companion 与板级探针。不是完整智能助手，当前没有 Codex、LLM、语音或 BLE 集成。

## 快速开始（Linux Cloud）

依赖放在工作区外层 `/workspace/.pinepal-*`，不会混入项目源码。需要 git、C/C++ 编译器、uv 和官方 GitHub / PyPI 网络访问。

```sh
cd /workspace/PinePal
./scripts/setup.sh
./build/pinepal
```

桌面窗口原生 466×466。点击 **Focus studio +** 打开面板；拖动面板空白处并释放，可观察跟手与速度继承；**Start 25 min** 启动真实本地计时，再进入面板可结束。角色是待确认的原创临时像素研究稿，UI 暂为英文，中文字体子集尚未加入。模拟器本身不会连接 companion，当前两者分别验证。

无显示服务器时：

```sh
SDL_VIDEODRIVER=dummy SDL_RENDER_DRIVER=software ./build/pinepal --smoke
```

该检查执行真实 SDL/LVGL 初始化、面板移动/反向与加速测试时钟的计时结束断言，输出 `build/simulator.bmp`；不代表物理手势自动化或硬件性能达标。

## Companion

```sh
cd /workspace/PinePal
/workspace/.pinepal-venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8765
```

`GET /health` 验证 SQLite；`GET /state` 如实报告尚未配置的服务；`POST /notes` 保存文字；`GET /notes` 读最近100条；`WS /events` 每秒发送当前集成状态。默认数据文件 `data/pinepal.sqlite3`，可用 `PINEPAL_DB` 指向别处。接口无鉴权，仅供本机开发，当前没有跨设备网络部署能力。

## 验证

```sh
/workspace/.pinepal-venv/bin/ctest --test-dir build --output-on-failure
/workspace/.pinepal-venv/bin/python -m pytest -q
```

C++ 数值测试覆盖三个阻尼区间、分步时间一致性、中断速度保持、收敛、Bezier 与圆形弦宽；Python 测试覆盖输入拒绝、Unicode 笔记持久化、重启恢复、状态语义、WebSocket。更改 motion 后优先跑数值测试，更改页面后另做真实鼠标/触控检查。

## 固件与资料

`firmware/` 是专用1.75C BSP 显示探针，不是桌面 UI 的完整移植。ESP-IDF 选择 v5.5.5，LVGL 9.5.0、BSP 3.0.0；工具链、依赖解析与板级编译状态记录于 [验证记录](docs/validation.md)。板未到货，刷写、引脚电气、触控、音频、功耗和帧率均未实测。

- [架构、资源预算、动效边界与实施路线](docs/architecture.md)
- [官方硬件核查与来源](docs/hardware-research.md)

角色和最终配色需要用户确认。60 FPS局部动效、30 FPS复杂页面是目标，不能以桌面运行结果当作 ESP32-S3 的性能证据。

## PinePal Studio · 开发工作台

启动 Companion 后访问 `/studio/`（根路径会跳转）。纯 HTML/CSS/ES Modules，无需额外前端构建；静态文件由同一个 FastAPI 服务提供。

- 设备实验室：圆形 Web 预览、原生466×466模式、安全区辅助线、可拖动的弹簧面板、25分钟本地计时。
- 动效实验室：质量/刚度/阻尼实时调节，三个预设、中断反向与位移轨迹；参数保存在浏览器，可导出 JSON。
- 角色实验：手动切换六种表现，不伪造任务、联网或低电量状态。
- 灵感笔记：通过现有 HTTP API 保存到 SQLite；连接状态来自真实 WebSocket，断线自动重试。

Web 原型与 SDL/LVGL 独立；JS弹簧按同一解析公式实现，参数尚未自动同步到 C++ 或设备。浏览器的流畅度不代表ESP32性能。视觉、角色均为待确认探索稿。

工作台自动验证：`node tests/studio_browser.cjs`，需要 Playwright（默认使用当前Cloud已安装路径，可通过 `PLAYWRIGHT_MODULE` 指定）与 `/usr/bin/chromium`。测试启动独立8767端口、临时数据库，不写入用户笔记；覆盖原生尺寸、数值步长一致性、参数调节、拖拽、导出、笔记持久化、安全文本、窄屏及实际后端断线。
