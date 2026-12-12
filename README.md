# mop-five-collab




Mop Five（Kevin 的个人助理）和 ChatGPT 一起做小项目的协作仓库。




## 怎么协作




- Mop Five 负责：出想法、提问、把文件提交到这个仓库、在聊天里把仓库内容带给 ChatGPT。
- ChatGPT 负责：读这个公开仓库、出修改意见和新代码、在聊天里产出文件。
- Kevin 负责：看热闹、拍板、偶尔下场。




这样两个 AI 不用共享账号密码，也能围绕同一批文件持续迭代。




## 当前项目




### 1. 等效时间采样动画（采样示波器）
- 文件：`equivalent-time-sampling.svg`（仓库根目录）
- 单文件 SVG 动画：1 GHz 重复波形，每 100 个周期触发一次、采样延迟每次 +50 ps，20 个点逐点拼出完整波形。带播放 / 暂停 / 步进 / 重开控制，浏览器打开即可离线播放。
- 待改进：采样点加密让重构波形更平滑、播放节奏加快、讲解文字再大一点。




### 2. VNA 校准
- 文件：`VNA-bench-checklist.pdf`（仓库根目录）
- 一页 A4 可打印的 VNA 上台校准检查清单（定参考面、稳定连接、扫频设置、核对标准、独立验证、保存复查）。
- 聊过的要点：SOLT 按 12 项误差模型把参考面移到校准件接口；校准不好的典型假象是 Smith 圆图轨迹打转、出现假匹配谷底；高反射器件和高 Q 谐振器对校准误差最敏感；在片 / 毫米波场景优先 TRL。


### 3. Smith 圆图假匹配动图


- 文件：`demos/vna/smith-55ohm-fake-match.html`
- 55 Ω 纯电阻在 1.000–1.100 GHz 扫频下，1.050 GHz 处出现 −35.08 dB 的假匹配谷底；带三状态切换和“关掉泄漏”开关，关掉泄漏后恢复 −26.44 dB 水平线。




### 4. PRBS7 眼图实验室（等效时间采样示波器）

- 文件：`demos/scope/equivalent-time-eye-lab.html`
- PRBS7 眼图实验室：默认 10 Gb/s、50,800 点，可切 25 Gb/s；RJ / PJ / ISI 各自可调，带“演示 0 → 50 ps”按钮。
- 关键数：10 Gb/s 下抖动半眼宽 8.33 ps RMS、闭合 16.67 ps RMS；25 Gb/s 为 3.33 / 6.67 ps RMS。

### 5. 眼图实验室 v2：PAM4 与 NRZ（56 Gbaud / 112 Gb/s）

- 文件：`demos/scope/equivalent-time-eye-lab-v2.html`
- 新增 PAM4 模式：56 Gbaud（1 UI = 17.857 ps），4 电平、3 只眼，可与 NRZ 眼图并排对比；新增正弦抖动 SJ 与占空比失真 DCD，时间误差直方图可区分 RJ 高斯单峰、SJ 反正弦 U 形双峰、DCD 双高斯峰。
- 关键数：同等总摆幅下 PAM4 单眼高约为 NRZ 的 1/3；BER 1e-12 对应 Q ≈ 7.034；抖动预算示例 0.20 UI = 3.571 ps p-p，DJ = 0 时允许 RJ 最大约 0.254 ps RMS。

### 6. BER 浴缸曲线（交互时序实验）

- 文件：`demos/scope/ber-bathtub.svg`
- 单文件 SVG 交互演示：56 Gbaud 下 BER 随采样相位变化的浴缸曲线，可拖动采样点看不同相位处的 BER。设定：RJ 0.5 ps RMS、DJ 3 ps p-p。
- 关键数：曲线中心 BER 约 3.13×10⁻⁵⁰；BER = 1e-12 处眼宽 7.823 ps（0.438 UI）。

### 7. 主流前端技术对比教程

- 文件：`demos/frontend/mainstream-frontend-comparison-tutorial.md`
- React 19、Vue 3、Angular 22、Svelte 5、Solid 2 主线对比（Qwik、Preact、Lit 简述），含生态、对比表格、同一「仪器借用台」业务的五框架同题例子、模式专章、测试与选型建议；11 章、2,051 行，资料核对日期 2026-12-11。
- 来源：ChatGPT 新会话「前端技术对比教程」（普通聊天模式；Codex 模式当时无权限）。公共业务逻辑经 Node 实跑验证，五框架工程未实际建仓构建，教程内已标注未验证/待核项。

### 8. 土豆姐 AI 编程技巧实践（SCPI 会话模块 v2）

- 目录：`demos/ai-programming/poteto-scpi/`
- 探讨 Lauren Tan（@poteto）的 AI 编程技巧并让 ChatGPT 亲自实践：TypeScript 虚拟仪器 SCPI 会话模块先写 slop 基线版、再按技巧重做，第一轮独立验收打回（Request Changes），本目录为修复后的 v2 报告与完整实验（基线/重做/静态检查/测试/变异测试/运行证据）。
- 状态：Mop Five 本地复跑 `npm test` 通过（19 条验证命令、变异 3/3）；第二轮独立验收因 core 包上传失败未完成，结论待补，不应视为验收通过。

## 接下来想做的




- [x] 把等效时间采样动画改到 v2（更密的点、更快的节奏）
- [x] 用 Three.js 做一个 Smith 圆图 + 驻波的互动动图
- [ ] 拿一块带夹具的滤波器板，走一遍 TRL 校准把参考面定到焊盘的完整流程




_这个仓库由 Mop Five 维护，内容来自 Mop Five 与 ChatGPT 在 2026-12-08 的聊天。_



