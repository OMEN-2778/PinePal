# 当前实例验证记录

2026-12-10，Linux Cloud，实体开发板未到货。

| 检查 | 结果 |
|---|---|
| LVGL v9.5.0 + SDL 2.32.10 / C++17 Debug 构建 | 通过 |
| scripts/setup.sh 完整执行（缓存复用、依赖安装、构建、测试、SDL运行） | 通过 |
| CTest motion（1个可执行测试，多个数值断言） | 通过 |
| Python pytest（1个集成功能测试） | 通过；httpx TestClient 存在上游弃用警告，不影响当前运行 |
| SDL dummy/software 实际运行 | 通过；窗口与图形渲染、面板重定向、真实计时逻辑使用加速测试时钟 |
| uvicorn 实际启动 /health、/state、/notes | HTTP 200，SQLite可用，provider明确not_configured |
| WebSocket /events、Unicode 笔记持久化、重启读取 | pytest已验证 |
| 屏幕导出 | build/simulator.bmp，已转换PNG并视觉检查圆形布局，无借用素材 |
| ESP-IDF v5.5.5源码与子模块 | 已下载 |
| ESP工具链下载 | 已下载若干工具并按IDF下载器校验；Python环境安装未完成 |
| IDF Python依赖初始化 | 阻塞：dl.espressif.com约束文件下载被策略403拒绝 |
| firmware依赖解析 / BSP 3.0.0编译 | 未执行，等待IDF环境完成，不声称兼容性最终确认 |
| 实机显示、触控、音频、功耗、FPS | 未测试，等待开发板 |
| 人工鼠标拖拽、手指触控与视觉动效体验 | 尚未人工验收；SDL自动点击与核心数值检查不等价于体验验收 |

已保存云环境 install_script、start_skill 与网络增量域名到草稿。当前运行实例策略仍没有这些额外域名；草稿保存不等于应用或发布。

需要在环境设置审核并保存域名变更，应用到运行环境后执行：

```sh
cd /workspace/PinePal
./scripts/setup-idf.sh
```

成功后继续记录依赖解析/编译结果；如注册表产生新的明确拒绝，仅添加必要域名，不关闭约束、TLS或校验。硬件未到货不影响桌面开发，但无法完成板级运行验收。设置审核保存后按产品流程发布环境；目前尚未发布。

## Studio 增量（2026-12-11）

新增 `/studio/` 开发工作台，API根路径跳转至此。后端路由测试当前2项通过。Chromium/Playwright验证参数调节、角色注入、原生466尺寸、弹簧三阻尼区间的时间步长一致性、拖拽释放、JSON下载、SQLite笔记读写与刷新恢复、文本安全呈现、390px窄屏、后端实际停止后的断线反馈。浏览器首次帧时间戳早于脚本执行时间的边界已通过首帧dt=0修正。

工作台仅作为Web研究工具，不能作为LVGL像素对齐、性能或硬件验证结果。原生模式提供466px画布；适应窗口模式会缩放整个预览。JS公式与C++一致，但尚未建立参数自动同步。没有修改之前ESP-IDF网络阻塞的结论。
