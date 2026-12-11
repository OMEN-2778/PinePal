# 工作约定

每个 Cloud task 自带隔离环境，使用 /workspace/PinePal 现有 checkout；用户未要求时不要创建 worktree。

安装：scripts/setup.sh（桌面与companion）；scripts/setup-idf.sh（网络开通后板级）。依赖缓存和工具链在 /workspace/.pinepal-*，源码内 build/data 均忽略。安装脚本不应修改应用源码或锁文件，代码开发与环境排障分开记录。

启动：从项目根目录运行 build/pinepal；companion 使用 /workspace/.pinepal-venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8765。进程不会随环境快照恢复；复用健康的同应用监听者，不终止无关进程。GET /health 必须返回 status=ok。

当前只实现本地计时与笔记存储，不伪造网络、额度、执行进度。增加任务或AI adapter必须提供真实状态源、失联语义和测试。最终配色、角色定稿交由用户确认。硬件参数只引用1.75C。

## Web 开发工作台

静态源码在 `studio/`；同一 Companion 提供 `/studio/`，无需 npm 安装或额外服务。当前工作台调试实例使用8766端口，原8765实例保留；新任务默认按上文启动8765即可。WebSocket 与 HTTP 同源，浏览器会根据 HTTPS 自动选择 WSS。不把此无鉴权开发 API 直接公开。

`studio/motion.js` 是 core/motion.hpp 的浏览器对应实现；改动公式时需同时校验两个版本。开发工作台不会调用烧录、终端命令或Codex，不存在可点击却虚假成功的设备操作。截图在 build/studio-desktop.png 和 build/studio-mobile.png。
