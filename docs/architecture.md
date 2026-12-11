# PinePal：架构与实施边界

Small screen. Big personality.

本仓库从空仓库建立。当前交付是第一阶段纵向基础，不是完整产品；用户总纲作为产品方向，未确认的视觉方案不作为品牌定稿。生活助理需求目前只收到“AI 文字与语音聊天”，后续需求继续补入 backlog。

## 分层

```text
场景 / 应用（home、focus，后续 chat、tasks、music）
  ↓ 事件与状态 reducer（后续抽取，禁止页面直接驱动硬件）
角色表现状态机             Motion Engine（core/motion.hpp）
  ↓                         ↓
LVGL view / design tokens / 圆形安全布局
  ↓
SDL desktop HAL | ESP-IDF BSP / FreeRTOS HAL
                   ↕ HTTP / WebSocket（BLE 后续）
            Python companion → SQLite / provider adapters
```

现状：Motion 核心不依赖 SDL、LVGL、FreeRTOS；桌面视图仍在 simulator/main.cpp，固件仅有板级探针，下一阶段提取共同 UI。Python 服务已独立实现，桌面尚未接入服务。明确保留 not_configured，不生成虚假的 AI 或 Codex 状态。SQLite 在电脑侧；设备侧先用 NVS 存设置与有限离线队列，不在 MCU 上默认部署 SQLite。

未来事件统一含 source、event_id、monotonic timestamp、revision。断线时将 provider 标为 unknown/stale；只有匹配 task_id 的权威完成事件能触发任务完成表情。真实任务、计时器、演示注入采用不同 source。AI 密钥只留在 companion，ESP 只持设备级认证。HTTP 当前仅 loopback 开发用途，没有鉴权，禁止直接暴露到局域网或互联网。

## Motion Engine

已实现：mass/stiffness/damping、初始 velocity、target、位置与速度静止阈值；解析欠阻尼/临界/过阻尼求解；实际 dt；中断重定向保留速度；独立 Spring 实例可驱动各属性；Bezier 通过 x 反解；面板跟手拖拽与释放速度、目标判定。UI 目标 60 Hz，角色姿态 8 Hz 独立更新。当前原型没有承诺硬件帧率。

未完成：统一属性绑定器、关键帧/分段曲线、手势竞技场、低通速度估计、惯性列表、共享元素几何映射、颜色/裁切插值、reduced-motion 开关、动画取消生命周期。现有 sheet 是端到端样例，不应被复制成各页面的私有系统。反转必须从当前 value/velocity 开始，禁止重新置零。

## 资源预算（假设，待板上测量）

RGB565 全帧 466×466×2 = 434,312 B；双帧 868,624 B。60 Hz 全帧净像素量约 26.06 MB/s，30 Hz 约 13.03 MB/s，未含命令/总线空闲；不得据此推断 QSPI 实际 FPS。建议初期两个 466×40×2 tile buffer，共 74,560 B，但以 BSP 的 DMA/PSRAM 约束为准。

PSRAM 8 MB 不是可任意分配的空闲空间；SRAM 受 Wi-Fi/BLE、DMA、栈与音频竞争。优先局部 dirty 区、角色小纹理、固定容量缓存、网络有界队列。实机记录 internal heap / largest block / PSRAM / flush 时间 / input-to-frame / P95 frame time。闲置降低角色刷新，按状态关闭屏幕，避免长时间高亮静态元素造成 AMOLED 老化。不要加入实时模糊。

## 角色、视觉与圆形布局

当前临时颜色：深松绿 101b19、面板 20312b、米白 eee8cf、果实 d8ae60；仅方案 A，最终需用户确认。当前像素角色由原创矩形拼成，6 px 栅格，没有借用游戏资产。下一轮应提供至少两组角色/配色再定稿。

美术候选：233×233 精确 2×；155×155 精确 3×得到465，留1px边；116×116 精确4×得到464，居中各留1px。禁止将116直接拉伸到466。UI文字在466原生分辨率渲染；当前仅用内置拉丁字体，中文字体子集与授权待接入，不能宣称中文 UI 已完成。

圆形安全宽度按 chord(y)=2√((r-inset)²-(y-r)²)；每行独立约束，不只给矩形列表加圆形遮罩。主要文字保持内侧，按钮触控尺寸至少44px，圆边控件还需实机手指验证。当前拖动面板受圆形遮罩约束，长消息与径向菜单下一阶段开发。

状态规划：idle/curious/listening/thinking/speaking/happy/confused/resigned/surprised/drowsy/asleep/working/complete/offline/low_battery/updating。当前只有 idle、真实本地 focus working 与计时结束文本、独立眨眼；其余状态待真实来源接入。语音/低电量/网络不能通过循环装饰自动假装触发。

## 阶段验收

1. 当前：SDL/LVGL 可编译运行、核心动画有数值测试、SQLite/HTTP/WS 有功能测试、硬件资料可追溯。
2. 交互实验：至少两种视觉方向、环形应用入口、聊天按圆弦排版、共享元素转场、手势取消/反转测试；用户确认形象与配色。
3. 端到端 companion：桌面真实订阅、断线/重连/去重、鉴权与显式授权动作；接入有正式接口的服务，不抓取假额度。
4. 到货：核对 PCB revision、原理图、供电，再刷官方基线；屏/触控/电源/音频分项验证，再迁移共同 UI 和性能测量。
5. 后续：语音流水线、BLE、跨设备任务、生命周期/存储升级/OTA与回滚。每项按真实能力验收，不能以模拟动画替代。
