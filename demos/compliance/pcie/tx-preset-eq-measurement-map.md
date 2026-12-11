# PCIe TX Preset / EQ 量测地图：Gen3–Gen6

> 本文件是 PCIe 一致性测试长期专题路线图第 2 项的小步 2.4。
>
> 本轮只交付 TX Preset / Equalization 量测地图和教程提纲，不写教程正文、不做仿真、不讨论治具选型，不推进 2.5–2.6，也不扩展路线图第 3–7 项。
>
> 数值纪律：所有 preset 系数、系数容差、preset 电压比值、量测限值、滤波参数、采样参数和通道参数，除非获得 PCI-SIG 官方公开来源并经过第二来源交叉核对，否则均标为“待锁定”。本文件不填经验值，不绕过付费或会员规范访问限制。

## 1. 本小步目标与边界

本小步建立一张可复核的 TX Preset / EQ 量测地图。每个代际、每种 DUT 形态都必须回答：

1. **测谁**：Add-in Card 或 System Board、代际、速率、TX lane。
2. **preset 定义**：编号体系、TX FIR/FFE 抽头定义、系数符号、游标顺序及 FS/LF 归一化方式。
3. **baseline**：采用 no-equalization reference、P4 或该代际规定的其他参考波形。
4. **给什么激励**：compliance pattern、preset 和进入 TX preset 测试模式的方法。
5. **在哪里观察**：TX test point、参考面、采集波形及 channel/CTLE/embedding 处理。
6. **如何计算**：规定的测量方法、拟合方法、输出的 preset quantities 和 coefficients。
7. **哪条判据决定通过**：Base、CEM、PHY Test、ECN、MOI 各自承担什么角色，以及正式限值的来源。

本文件不把以下事项混为一谈：

- preset 被请求或被选择；
- DUT 实际输出的 TX EQ 系数；
- 测试软件拟合得到的 preset quantities；
- 信号经过具体信道后的眼图大小；
- 链路训练过程中对均衡请求的响应。

只有规定条件下的 TX 波形和适用的 preset 测量方法，才能作为 TX preset 输出判读的电气证据。

### 1.1 代际边界

| 代际 | 速率 | 调制 | preset 方法主线 |
|---|---:|---|---|
| Gen3 | 8 GT/s | NRZ | 传统电压比值/幅度测量方法；同时追踪适用的 fitting-based 方法 |
| Gen4 | 16 GT/s | NRZ | 传统电压比值/幅度测量方法；同时追踪适用的 fitting-based 方法 |
| Gen5 | 32 GT/s | NRZ | P4 reference 与 fitting-based TX EQ 系数测量 |
| Gen6 | 64 GT/s | PAM4 | AC fitting 与 LFPR 两种 preset measurement methodology 分开追踪 |

特别说明：

PCI-SIG 的 fitting-based ECN 标题明确覆盖 8、16、32 GT/s，但 PCI-SIG 公开培训对 16 GT/s 及以下和 32 GT/s 展示了不同的传统测量流程。因此，ECN 覆盖范围不能直接等同于每个 PHY Test 版本、每个 DUT 形态下唯一强制使用的测量流程。

具体适用关系：**待锁定**。

## 2. Gen3–Gen6 TX Preset / EQ 对照表

> 共 8 行，每代分别列出 Add-in Card 和 System Board。
>
> “待锁定”表示公开证据尚不足以固定正式定义或数值；“存疑”表示不同版本或来源之间存在尚未解决的适用性差异。二手 MOI 的示例步骤不作为规范原文。

| DUT 形态 | 代际 / 速率 | Preset 定义与系数 | Baseline | 激励与模式 | 采集位置与通道处理 | 拟合/计算及输出量 | 判据来源 |
|---|---|---|---|---|---|---|---|
| Add-in Card | Gen3 / 8 GT/s / NRZ | 传统 NRZ TX preset 体系。公开二手资料涉及 P0–P10、三抽头 TX FIR。系数定义、抽头顺序、符号约定及 FS/LF 归一化：待锁定。 | 传统方法使用规定的电压幅度测量参考。是否以 P4 作为统一 baseline、Va/Vb/Vc/Vd 的正式定义：按适用 Base/PHY Test 版本待锁定。 | TX compliance pattern；preset 选择和合规模式进入方式：待锁定。 | 适用 CEM/PHY Test 指定 TX test point；参考面、breakout/package channel 和 embedding/de-embedding：待锁定。 | 传统方法涉及规定波形位置的幅度测量和电压比值；输出 preset 的预冲、去加重等量。具体算法、量纲及容差：待锁定。 | Base：preset 定义和电气要求。CEM：插卡测试适用性。PHY Test：正式测试程序。ECN：方法更新。MOI：二手实施参考。当前适用版本与条款待锁定。 |
| System Board | Gen3 / 8 GT/s / NRZ | NRZ TX preset 体系。是否与 Add-in Card 使用完全相同的预设覆盖、系数判据和归一化：待锁定。 | 规定的传统幅度参考及其与 P4 的关系：待锁定。 | System Board 对应 compliance pattern、preset 和模式进入方式：待锁定。 | 系统板规定的 TX test point、参考面和通道处理：待锁定。不得直接沿用插卡的测试点。 | 电压比值或适用版本规定的其他测量算法；输出参数及其容差：待锁定。 | Base：通用 preset 定义。CEM/PHY Test：系统板适用性和程序。公开资料不足以确认当前完整判据：待锁定。 |
| Add-in Card | Gen4 / 16 GT/s / NRZ | P0–P10 编号可由公开 Gen4 二手 MOI 交叉核对。三抽头系数的精确定义、符号、抽头顺序和 FS/LF 归一化：待锁定。 | 传统 Va/Vb/Vc/Vd 幅度测量参考；具体参考关系及 P4 是否作为全部分析的共同 baseline：待锁定。 | Gen4 TX compliance pattern，规定 preset 集合；公开 Tektronix MOI 将其列为 Add-in Card Transmitter Preset Test。pattern 编号及合规 toggle 具体条件：待锁定。 | Gen4 CEM 指定 TX test point；具体参考面、channel model、embedding/de-embedding：按适用 MOI 待锁定。 | 传统幅度测量方法，按规定电压位置计算 preset quantities。是否同时适用 fitting-based ECN，应按 PHY Test 版本锁定。系数及容差：待锁定。 | Base：preset 定义。CEM：插卡要求。PHY Test Rev 4.0：测试断言和程序。Fitting-based ECN：方法更新。Tektronix MOI：二手总结，非规范原文。 |
| System Board | Gen4 / 16 GT/s / NRZ | NRZ TX preset 体系；公开 Tektronix Gen4 MOI 单独列出 System-Board Transmitter Preset Test。系数、符号、归一化：待锁定。 | 适用版本规定的传统幅度参考；P4 baseline 的适用性：待锁定。 | System Board 对应 compliance pattern 和 preset toggle。具体 pattern 编号和进入条件：待锁定。 | 系统板 TX test point 和参考面；系统通道与 embedding/de-embedding：待锁定。 | 按系统板适用测试程序计算 preset quantities。算法、系数、容差：待锁定。 | Base：preset 定义。CEM：系统板要求。PHY Test：测试程序。Tektronix Gen4 MOI：二手总结，非规范原文，明确区分系统板与插卡流程。 |
| Add-in Card | Gen5 / 32 GT/s / NRZ | P0–P10 体系。PCI-SIG 公开 Q&A 确认合规测试要求 DUT 能输出 P0–P10。三抽头 TX FIR 系数、符号、游标顺序、FS/LF 归一化：待锁定。 | P4 no-equalization waveform 作为 baseline。该方法在 PCI-SIG 公开培训中明确说明。 | TX compliance pattern 和规定的 preset 测试状态。PCI-SIG 公开 Q&A 确认 Add-in Card Transmitter Preset Test 要求测试 P0–P10。具体 pattern 编号和进入方式：待锁定。 | 适用 Gen5 CEM/PHY Test 的 TX test point。P4 与待测 preset 波形应在规定可比条件下采集。具体参考面、channel 和 CTLE 模板：按适用版本待锁定。 | Fitting-based 方法：提取 P4 与待测波形的 step response，求使两者误差最小的 TX EQ 系数。输出 fitted coefficients、preset quantities。具体目标函数实现、报告字段和容差：待锁定。 | Base 5.0：preset 定义及 fitting-based ECN。CEM：插卡测试要求。PHY Test §2.4：Add-in Card Transmitter Preset Test。适用 ECN 和 MOI 版本需一并记录。Gen5 P7 先修案例：[p7-preset-reading.md](./p7-preset-reading.md)。 |
| System Board | Gen5 / 32 GT/s / NRZ | P0–P10 是否适用于该 System Board 测试对象、系数定义及正式容差：待锁定。不能从 Add-in Card P7 教程推断。 | 是否使用 P4 no-equalization baseline、以及是否适用相同 fitting-based 程序：待锁定。 | System Board 是否要求该速率的 TX preset compliance pattern 和对应测试模式：待锁定。 | System Board 规定 TX test point、参考面和通道处理：待锁定。不得直接使用 CBB5 插卡测试参考面。 | fitting-based 系数提取是否适用、输出字段及判据：待锁定。 | Base 5.0 fitting-based ECN 是 Base 方法来源，但不能单独证明当前 System Board CEM 测试要求。CEM/PHY Test 对 System Board 的当前适用性：存疑 / 待锁定。缺少当前版本正式测试断言和适用 MOI 证据。 |
| Add-in Card | Gen6 / 64 GT/s / PAM4 | 公开二手资料将 Gen6 的 11 个 preset 标记为 Q0–Q10，并展示四抽头结构 C−2、C−1、C0、C+1。Q0–Q10 与正式 PCI-SIG 规范定义的对应关系：待锁定为规范原文。系数顺序、符号、FS/LF 归一化及容差：待锁定。不得直接沿用 P0–P10 的 NRZ 数值。 | 公开二手资料将 Q0 作为 no-equalization reference。该参考的正式适用条件、与 Base 6.x 测试程序的对应关系：待锁定。 | PAM4 compliance pattern；preset 编号及进入 TX EQ 测试模式的方法待锁定。不得直接套用 NRZ pattern 编号或测试模式。 | Gen6 规定的 TX test point 和参考面；是否使用规定的 channel、CTLE 或其他通道处理：按适用 PHY Test/MOI 待锁定。 | 两种方法分开记录：① AC fitting；② LFPR。AC fitting 由规定低频 pattern 部分提取 pulse response；LFPR 使用 compliance pattern 中更广泛的符号和信号电平构建 pulse response。拟合量、系数及容差待锁定。 | Base 6.x：PAM4 preset 定义和 EQ 要求。Base Rev 6.x / CEM 6.0.1 的 LFPR ECN：新增 LFPR 方法并保留 AC fitting。PHY Test/MOI：正式实施与判据版本待锁定。 |
| System Board | Gen6 / 64 GT/s / PAM4 | Q0–Q10 和四抽头 TX EQ 体系目前只有公开二手资料支持；System Board 的正式 preset 覆盖、系数定义和容差：待锁定。 | Q0 是否作为 System Board 的 no-equalization reference：待锁定。不能直接移植插卡参考条件。 | Gen6 System Board compliance pattern、preset 集合及测试模式进入方式：待锁定。 | System Board 规定的 TX test point、参考面、channel/CTLE 处理和模型：待锁定。 | AC fitting 与 LFPR 的具体适用关系、输出量及容差：待锁定。 | Base Rev 6.x / CEM 6.0.1 LFPR ECN 提供方法层面的官方来源；当前 System Board 的完整测试适用性、PHY Test 程序和 MOI：待锁定。不得将 Add-in Card 的结论直接移植。 |

## 3. 测量方法分代说明

### 3.1 Gen3 / Gen4：传统幅度测量方法

Gen3/Gen4 的 NRZ TX preset 测量需要区分传统电压幅度方法和后续 fitting-based 方法。

PCI-SIG 公开 Gen5 合规培训说明：

- 16 GT/s 及以下的方法通过规定波形位置测量 Va、Vb、Vc、Vd。
- 通过这些幅度量计算 preset 对应的 emphasis 特征。
- 32 GT/s 方法则采用 P4 reference waveform 与 step-response fitting。

来源：

[PCI-SIG PCI Express 5.0 Compliance Testing，Preset Test Methodology](https://pcisig.com/sites/default/files/files/PCI-SIG%20PCIe%205.0%20Compliance%20Webinar_1.25.23_FINAL.pdf)

注意：

PCI-SIG 的 fitting-based ECN 标题明确包含 8.0、16.0、32.0 GT/s。

因此不能将公开培训中的旧方法介绍，解释为 fitting-based ECN 不覆盖 8/16 GT/s。

后续必须按适用 Base 版本、PHY Test 版本和相应 MOI 确认具体测试路径：

- 是否采用传统 Va/Vb/Vc/Vd 幅度法；
- 是否采用 fitting-based 方法；
- 是否存在允许的替代测量路径；
- 两种方法的判据是否等效。

以上适用关系：**待锁定**。

传统方法的具体电压比值、预冲、去加重和系数容差不在本文件填入。

### 3.2 Gen5：32 GT/s fitting-based 方法

PCI-SIG 发布：

**Fitting-based Tx Preset Measurement Methodology for 8.0, 16.0, and 32.0 GT/s**

- 所属文件：PCIe Base Specification ECN（具体版本与发布日期待锁定，公开 ECN 页面未给出）。
- 官方公开说明：从有 TX EQ 和无 TX EQ 的测量 step response 中提取 TX EQ coefficients。
- 方法目的：克服传统 DC voltage-level ratio 方法在频率相关损耗和输出电压摆幅变化时可能出现的误判。

官方来源：

[PCI-SIG Fitting-based Tx Preset Measurement Methodology](https://pcisig.com/PCI%20Express/ECN/Base/Fitting-basedTxPresetMeasurementMethodologyfor8.0_16.0_and32.0GTs)

公开培训中展示的 32 GT/s 流程：

1. 采集 no-equalization P4 waveform。
2. 从 P4 waveform 提取 step response。
3. 从待测 preset waveform 提取 step response。
4. 计算拟合系数，使测量响应与目标响应之间的误差最小。
5. 输出 TX EQ coefficients 和对应 preset quantities。

公开培训来源：

[PCI-SIG PCIe 5.0 Compliance Webinar，第 38 页](https://pcisig.com/sites/default/files/files/PCI-SIG%20PCIe%205.0%20Compliance%20Webinar_1.25.23_FINAL.pdf#page=38)

本专题已完成的 Gen5 P7 案例：

[p7-preset-reading.md](./p7-preset-reading.md)

该案例作为先修材料，只引用，不复制其正文、具体 P7 数值或测试操作。

本小步只建立方法地图。

### 3.3 Gen6：64 GT/s AC fitting 与 LFPR

Gen6 64 GT/s PAM4 的 TX preset 测量不能直接照搬 Gen5 NRZ 的 P0–P10 系数表。

PCI-SIG 发布（发布日期待锁定，公开 ECN 页面未给出）：

**Add LFPR based preset measurement method for PCIe 6.0 (64.0 GT/s)**

该 ECN（按 PCI-SIG 公开 ECN 页面原文）：

- 加入 PCI Express Base Specification Rev 6.x。
- 加入 PCI Express Card Electromechanical Specification Rev 6.0.1。
- 引入 Linear Fit Pulse Response（LFPR）preset measurement method。
- 明确 LFPR 是 AC fitting 之外的可选替代方法。
- 原有 64 GT/s AC fitting 方法继续支持。

官方来源：

[PCI-SIG Add LFPR based preset measurement method](https://pcisig.com/PCIExpress/ECN/Base/AddLFPRbasedpresetmeasurmentmethodforPCIe60_64.0%20GTs)

两种方法的区别：

| 项目 | AC fitting | LFPR |
|---|---|---|
| 方法状态 | 原有 64 GT/s preset measurement method | 后续新增的替代方法 |
| 主要数据基础 | Compliance pattern 中的低频 pattern 部分 | Compliance pattern 中全部符号和全部信号电平 |
| Pulse response | 由低频 pattern 数据提取 | 通过 Linear Fit Pulse Response 方法构建 |
| 方法目标 | 估计实际 TX EQ preset | 减少示波器噪声底对 preset 测量的影响 |
| 具体算法、拟合参数和容差 | 待锁定 | 待锁定 |
| 是否可以混用结果 | 不可未经验证直接混用 | 不可未经验证直接混用 |

PCI-SIG 公开说明明确指出，LFPR 相比 AC fitting 能利用更多 pattern 数据和信号电平，对示波器噪声底的影响更不敏感。

这不意味着 LFPR 与 AC fitting 的所有输出字段、容差和测试判据都可以直接视为相同。

具体算法与判据仍需按适用规范和 PHY Test 版本核对。

### 3.4 Gen6 Q0–Q10 编号与 NRZ P0–P10 的关系

公开资料交叉核对：

- Teledyne LeCroy 的 Gen6 TX EQ 应用说明指出，Gen6 有 11 个新 preset，标记为 Q0–Q10。
- Cadence 的 PCIe 6.0 电气测试资料也列出 Q0–Q10 的 Gen6 preset 表。

来源：

[Teledyne LeCroy：Making PCIe 6.0 Transmitter Equalization Measurements](https://cdn.teledynelecroy.com/files/appnotes/pcie6.0tx-eq-measurements.pdf)

[Cadence：PCIe 6.0 Electrical Testing for High Data-Bandwidth Applications](https://www.cadence.com/content/dam/cadence-www/global/en_US/documents/tools/silicon-solutions/design-ip/pcie-6-0-electrical-testing-for-high-data-bandwidth-applications.pdf)

资料性质：

**二手总结，非规范原文。**

目前可以建立的认识：

- P0–P10 是 NRZ preset 编号体系。
- Q0–Q10 是公开二手资料中使用的 Gen6 PAM4 preset 编号体系。
- 两组编号数量相同，不代表其系数、抽头结构、信号电平或容差相同。
- Gen6 公开二手资料展示了 C−2、C−1、C0、C+1 的四抽头表示；Gen5 P7 先修案例则涉及三抽头表示。

以下内容仍待锁定：

- Q0–Q10 的完整正式规范定义。
- Q preset 对应的抽头顺序与符号定义。
- 四抽头系数的 FS/LF 归一化关系。
- Q preset 的完整容差。
- Q preset 与 P preset 是否存在任何规范定义的映射关系。

**本提纲不建立 Pn 与 Qn 的数值对应表。**

## 4. 测试判读的统一结构

每个代际、每种 DUT 形态的正式教程都必须沿着以下顺序组织：

| 判读环节 | 必须回答的问题 | 证据要求 |
|---|---|---|
| 测谁 | DUT 形态、代际、速率、lane | DUT 类型、型号和测试配置 |
| preset 定义 | 测试对象采用哪个 preset 编号体系 | Base 版本、系数定义、符号和归一化 |
| baseline | 使用什么 reference waveform | baseline 身份及同条件采集记录 |
| 激励 | 采用什么 compliance pattern 和 preset 状态 | pattern 身份、模式进入条件和测试记录 |
| 观察 | TX waveform 从哪个 test point 获取 | TP、参考面、lane 和端口映射 |
| 通道处理 | 是否使用 channel、embedding、de-embedding 或 CTLE | 通道模型、处理方式及软件模板 |
| 拟合/计算 | 采用哪种测量算法 | fitting 方法、算法版本和输出字段 |
| 判据 | 哪些 preset quantities 必须满足什么要求 | 适用 Base/CEM/PHY Test/ECN 的限值及容差 |
| 结论 | 输出正确、不正确或证据不足 | 可复核的波形、分析报告和来源 |

### 4.1 不可替代的三种证据

1. **Preset 请求记录**：证明测试条件要求 DUT 使用某个 preset。
2. **TX 原始波形**：证明 DUT 在测试点实际输出了什么。
3. **Preset 分析结果**：证明规定算法从波形中提取的 EQ quantities 是否符合适用判据。

三者必须保持对应关系，不能相互替代。

## 5. 不可移植项

### 5.1 NRZ 与 PAM4 不可直接移植

- Gen3/Gen4/Gen5 的 P0–P10 体系不能直接作为 Gen6 PAM4 的 Q0–Q10 数值表。
- 三抽头与四抽头 TX EQ 结构不可仅凭编号相同而视为等价。
- NRZ 的 coefficient 定义、FS/LF 归一化和容差不能直接套用到 PAM4。
- NRZ 的 AC fitting 适用条件不能未经核对就移植到 Gen6。
- Gen6 AC fitting 与 LFPR 是两种不同方法，不能混合计算或混用其判据。

### 5.2 Add-in Card 与 System Board 不可直接移植

- Add-in Card 的 CEM 测试点不能直接替代 System Board 测试点。
- 插卡的 compliance toggle 和 preset 进入条件不能直接用于系统板。
- 插卡的 reference waveform、通道模型和拟合结果不能自动作为系统板基准。
- 不同 DUT 形态的 preset 测试是否强制、覆盖哪些 preset、采用什么判据，必须按对应版本核对。
- Gen5 System Board 的 preset 测试适用性本轮尚未充分锁定，标记为“存疑 / 待锁定”。

### 5.3 Preset 测量与链路训练响应不可混用

- 发送端在协议中接受某个 preset 请求，不等于电气输出满足该 preset。
- 链路训练期间的均衡响应，与静态 TX preset compliance measurement 是不同的测试对象。
- TX EQ 拟合结果必须来自规定波形和分析方法。
- 不得使用某个 preset 在特定信道上的眼图较大作为 preset 输出正确的唯一证据。

## 6. 证据不足触发条件

出现以下任意条件时，只能记录为“证据不足”，不得给出 TX preset 通过或失败结论。

### 6.1 DUT 和 preset 身份

1. 无法确认 DUT 是 Add-in Card 还是 System Board。
2. 无法确认代际、速率、NRZ/PAM4 模式。
3. 无法确认被测 TX lane。
4. 无法确认实际使用的 preset 编号。
5. 无法确认 DUT 是否进入了规定的 TX preset 测试模式。
6. 无法确认采集波形与 preset 请求/选择记录之间的对应关系。

### 6.2 Baseline 与采集证据

7. 缺少规定的 baseline waveform。
8. baseline 与待测 preset waveform 不来自相同 DUT。
9. baseline 与待测 waveform 的 lane、速率或测试路径不一致。
10. 无法确认两份波形采用可比的采集条件。
11. 缺少原始波形文件，只有截图或软件最终数值。
12. 无法确认波形是否削顶、截断或受到其他采集异常影响。

### 6.3 通道与参考面

13. 缺少适用 TX test point 的记录。
14. 缺少参考面和端口映射。
15. 不清楚是否使用 embedding 或 de-embedding。
16. 缺少适用的 channel model 或 S 参数文件。
17. 不清楚是否使用 CTLE、滤波或其他波形处理。

### 6.4 算法与判据

18. 缺少 fitting method 或 preset measurement methodology 的版本。
19. 无法确认系数定义、抽头顺序或符号约定。
20. 缺少 FS/LF 归一化定义。
21. 缺少拟合输出字段或软件分析报告。
22. 缺少分析模板和软件版本。
23. 缺少适用 Base/CEM/PHY Test/ECN/MOI 版本。
24. 缺少正式 preset tolerance 或判据出处。
25. 使用 Gen5 的判据直接分析 Gen6 PAM4。
26. 使用 Add-in Card 判据直接判定 System Board。
27. 将协议请求被接受或眼图较大作为唯一的 preset 通过证据。

任一条件成立，都不得给出“通过”或“失败”结论。

## 7. 来源与可信度

### 7.1 PCI-SIG 官方公开来源

#### A. Fitting-based Tx Preset Measurement Methodology

[PCI-SIG：Fitting-based Tx Preset Measurement Methodology for 8.0, 16.0, and 32.0 GT/s](https://pcisig.com/PCI%20Express/ECN/Base/Fitting-basedTxPresetMeasurementMethodologyfor8.0_16.0_and32.0GTs)

文件角色：

- PCIe Base Specification ECN（具体版本与发布日期待锁定）。
- 适用速率标题：8.0、16.0、32.0 GT/s。

公开支持的结论：

- 引入 fitting-based TX preset measurement methodology。
- 从有均衡和无均衡的测量 step response 提取 TX EQ coefficients。
- 解决传统 DC voltage-level ratio 方法在高频相关损耗和电压摆幅变化情况下的部分局限。

不能从公开摘要直接得到：

- 所有代际和 DUT 形态的强制适用矩阵。
- 完整系数表。
- 完整容差。
- 每种形态的测试点和通道要求。

#### B. PCI-SIG Specifications Library

[PCI-SIG Specifications](https://pcisig.com/specifications)

文件角色：

- Base、CEM、PHY Test Specification 和 ECN 的官方目录。
- 用于锁定规范版本、文件类别和 ECN 发布信息。

注意：

目录页面不是受限规范正文，不能据此编造未公开的条款内容。

#### C. Add LFPR based preset measurement method

[PCI-SIG：Add LFPR based preset measurement method for PCIe 6.0 (64.0 GT/s)](https://pcisig.com/PCIExpress/ECN/Base/AddLFPRbasedpresetmeasurmentmethodforPCIe60_64.0%20GTs)

文件角色：

- Base Specification ECN。
- 加入 PCIe Base Specification Rev 6.x。
- 加入 PCIe CEM Specification Rev 6.0.1。
- 发布日期待锁定（公开 ECN 页面未给出）。

公开支持的结论：

- 引入 Linear Fit Pulse Response（LFPR）方法。
- 适用于 64.0 GT/s preset measurement。
- 原有 AC fitting 方法继续支持。
- LFPR 作为另一种可用方法。

#### D. PCI-SIG PCIe 5.0 Compliance Webinar

[PCI-SIG PCIe 5.0 Compliance Webinar，第 38 页](https://pcisig.com/sites/default/files/files/PCI-SIG%20PCIe%205.0%20Compliance%20Webinar_1.25.23_FINAL.pdf#page=38)

资料角色：

- PCI-SIG 官方公开培训资料，不是规范正文。

公开支持的结论：

- 16 GT/s 及以下的传统幅度测量介绍。
- 32 GT/s P4 baseline 与 step-response fitting 方法。
- TX EQ coefficients 的测量思路。

不得直接采用：

- 培训图示中的任何未经版本核对的系数或限值。
- 将某个培训示例等同于所有 DUT 形态的正式测试程序。

#### E. PCI-SIG PCIe 5.0 Compliance Q&A

[PCI-SIG PCIe 5.0 Protocol and Electrical Compliance Testing Q&A](https://pcisig.com/blog/pcie%C2%AE-50-protocol-and-electrical-compliance-testing-deep-dive-webinar-qa)

公开支持的结论：

- Add-in Card Transmitter Preset Test 对应 PHY Test Specification §2.4。
- 合规测试要求 DUT 能够输出 P0–P10。
- 不应将协议请求被接受直接等同于电气输出满足要求。

#### F. Base Specification Revision 5.0

[PCIe Base Specification Revision 5.0](https://pcisig.com/PCIExpress/Specs/Base/_5.0_1.0)

文件角色：

- Gen5 Base 规范版本入口。

#### G. PCIe 6.x Base / CEM 版本

[PCI-SIG Specifications Library](https://pcisig.com/specifications)

重点核对：

- PCIe Base Specification Rev 6.x（LFPR ECN 页面原文措辞；具体小版本待锁定）。
- PCIe CEM Specification Revision 6.0.1。

这些目录信息只用于版本定位，不代表已经获得规范正文。

### 7.2 二手来源（必须标注：二手总结，非规范原文）

#### A. Teledyne LeCroy：Gen6 TX EQ

[Making PCIe 6.0 Transmitter Equalization Measurements with Your Oscilloscope](https://cdn.teledynelecroy.com/files/appnotes/pcie6.0tx-eq-measurements.pdf)

资料性质：

**二手总结，非规范原文。**

用途：

- 交叉核对 Gen6 Q0–Q10 编号。
- 交叉核对 PAM4 compliance pattern 的 EQ 测量思路。
- 交叉核对四抽头 C−2、C−1、C0、C+1 的拟合表示。
- 交叉核对 AC fitting 的测量流程和 Q0 reference 示例。

不得直接采用：

- 具体 preset 系数和容差。
- 具体采样率、带宽、滤波参数。
- 仪器软件默认配置作为通用规范要求。

#### B. Cadence：PCIe 6.0 Electrical Testing

[PCIe 6.0 Electrical Testing for High Data-Bandwidth Applications](https://www.cadence.com/content/dam/cadence-www/global/en_US/documents/tools/silicon-solutions/design-ip/pcie-6-0-electrical-testing-for-high-data-bandwidth-applications.pdf)

资料性质：

**二手总结，非规范原文。**

用途：

- 交叉核对 Gen6 Q0–Q10 编号体系。
- 交叉核对 Gen6 四抽头 TX EQ 结构和 preset 表的公开展示。
- 识别后续应回到 PCI-SIG Base 规范核实的参数。

不得直接采用：

- preset 数值和容差作为本教程判据。
- 厂商文档中的实现代码作为规范通用系数定义。

#### C. Tektronix：PCIe Gen4 TX CEM MOI

[PCIE Gen4 TX CEM MOI](https://download.tek.com/document/Tx_Tektronix_4.0%20Test%20Procedure%201_0.pdf)

资料性质：

**二手总结，非规范原文。**

用途：

- 交叉核对 Gen4 Add-in Card 和 System Board 分别存在 TX Preset Test 的公开实施示例。
- 了解其 MOI 对应 PHY Test Specification Revision 4.0。
- 作为不同 DUT 形态测试程序独立性的辅助证据。

不得直接采用：

- 其示例参数作为 PCI-SIG 通用要求。
- 其设备、连接方式或软件版本作为当前实验室强制配置。

#### D. Gen5 P7 先修教程

[Gen5 CEM 插卡 TX P7 预设输出判读](./p7-preset-reading.md)

资料性质：

- 本专题已完成的内部先修材料。
- 用于理解 Gen5 Add-in Card P7 的实际判读结构。
- 不代替其他代际、System Board 或 Gen6 的规范定义。

本文件只引用，不复制其正文。

### 7.3 来源交叉核对规则

| 结论 | 来源组合 | 当前状态 |
|---|---|---|
| Fitting-based ECN 覆盖 8/16/32 GT/s | PCI-SIG ECN 页面 + PCI-SIG Specifications Library | 已由官方公开来源确认其标题；具体测试强制适用矩阵待锁定 |
| Gen5 32 GT/s 使用 P4 baseline 与 step-response fitting | PCI-SIG ECN + PCI-SIG Compliance Webinar | 已交叉核对 |
| Gen5 Add-in Card P0–P10 合规要求 | PCI-SIG Compliance Q&A + Gen5 先修案例 | 已交叉核对；正式判据仍以适用规范为准 |
| Gen4 Add-in Card 与 System Board 分别有 preset 测试 | Tektronix Gen4 MOI | 二手总结，非规范原文；需对应 PHY Test 版本核对 |
| Gen6 存在 Q0–Q10 | Teledyne LeCroy + Cadence | 两份二手来源交叉核对；规范原文的精确定义待锁定 |
| Gen6 使用四抽头表示 | Teledyne LeCroy + Cadence | 二手总结，非规范原文；符号和归一化待锁定 |
| Gen6 有 LFPR preset measurement methodology | PCI-SIG LFPR ECN + PCI-SIG Specifications Library | 已由官方来源确认 |
| Gen6 LFPR 是 AC fitting 之外的替代方法 | PCI-SIG LFPR ECN | 已由官方来源确认 |
| Gen5 System Board preset 测试当前适用状态 | 公开培训、公开 MOI 和适用规范之间仍缺少完整版本化核对 | 存疑 / 待锁定 |

若发现官方文件与二手 MOI 在 DUT 形态、preset 覆盖或判据上冲突，保留双方来源和版本，标“存疑”，不擅自选择其中一个。

## 8. 待锁定清单

### 8.1 Preset 定义

- Gen3/Gen4/Gen5 的完整 TX FIR 系数定义。
- 各抽头符号、游标顺序和归一化关系。
- FS/LF 的正式定义及其适用条件。
- Gen6 Q0–Q10 的正式规范编号和定义。
- Gen6 四抽头的正式系数映射和归一化。
- P0–P10 与 Q0–Q10 是否存在任何正式规范定义的对应关系。

### 8.2 Baseline 与测量方法

- Gen3/Gen4 各版本传统幅度法的 baseline 和测量条件。
- Fitting-based ECN 对 8/16 GT/s 的实际采用范围和版本化适用关系。
- Gen5 P4 baseline 的完整规范定义和测试程序。
- Gen6 Q0 baseline 的规范原文确认。
- Gen6 AC fitting 与 LFPR 两种方法的适用测试项目和选择条件。

### 8.3 DUT 形态适用性

- Gen3 System Board preset 测试适用性。
- Gen3 Add-in Card preset 测试覆盖范围。
- Gen4 两种 DUT 形态的当前适用规范和 PHY Test 版本。
- Gen5 System Board preset 测试是否属于当前强制测试要求。
- Gen6 Add-in Card 与 System Board 的具体测试项目、测试范围和适用条件。

### 8.4 激励和测试模式

- 各代际 compliance pattern 的正式名称和编号。
- 各 preset 的进入方式。
- compliance toggle 或其他测试模式的规范定义。
- Gen6 PAM4 pattern 与 AC fitting/LFPR 方法之间的适用关系。

### 8.5 观察位置与通道

- 各代际 Add-in Card/System Board 的 TX test point。
- 测量参考面。
- baseline 与待测波形的采集一致性要求。
- channel model、embedding/de-embedding 的适用范围。
- CTLE 模型和分析模板的版本关系。

### 8.6 拟合量和判据

- preset quantities 的正式参数名称。
- 拟合系数的输出格式和单位。
- fitting 算法和目标函数的规范定义。
- 所有 preset 系数及容差。
- 各 preset 的预冲、去加重等量测限值。
- 各代际不同 DUT 形态的 pass/fail 判据。
- SigTest 或其他分析软件的适用版本与报告字段。

以上未锁定项目不得用经验值补齐。

## 9. 本小步验收要求

本提纲完成验收需要满足：

- [ ] 包含 Gen3/Gen4/Gen5 NRZ 和 Gen6 PAM4。
- [ ] 共 8 行，Add-in Card 与 System Board 分开列出。
- [ ] 每行包含 preset 定义、baseline、激励、观察位置、通道处理、拟合/计算和判据来源。
- [ ] Gen3/Gen4 的传统幅度法与 fitting-based ECN 不混为一谈。
- [ ] Gen5 32 GT/s 的 P4 baseline 和 fitting-based 方法有 PCI-SIG 官方公开来源。
- [ ] Gen5 System Board 适用性单独标记，没有从 Add-in Card 结果推导。
- [ ] Gen6 AC fitting 和 LFPR 分开说明。
- [ ] Gen6 Q0–Q10 标明二手来源及规范原文待锁定状态。
- [ ] 未把 P0–P10 系数直接复制为 Q0–Q10。
- [ ] 未填未经双源官方核对的系数、容差、限值或采样数值。
- [ ] 包含证据不足触发条件。
- [ ] 包含 Add-in Card/System Board、NRZ/PAM4 不可移植项。
- [ ] 引用已完成的 P7 先修教程，但没有复制正文。
- [ ] 不包含仿真、治具选型或路线图第 2.5–2.6 项内容。
- [ ] 不扩展路线图第 3–7 项。

## 10. 本轮明确不做

- 不写 TX Preset / EQ 教程正文。
- 不做 TX EQ 仿真或交互演示。
- 不讨论示波器、探头、夹具或线缆选型。
- 不讨论实验室排障。
- 不做 RX 测试。
- 不做 LTSSM 或链路训练回放。
- 不做配置空间、BAR 或事务回放。
- 不做 Gen5 NRZ 与 Gen6 PAM4 眼图对照。
- 不推进路线图第 2.5–2.6 项。
- 不扩展路线图第 3–7 项。
- 不给真实 DUT 下 PCI-SIG 认证结论。

---

**协作仪表盘进度摘要：**PCIe 路线图第 2 项已推进至 2.4（TX Preset / EQ 量测地图提纲）；下一步为 2.5 TX Test Channel / Reference Channel 地图；仓库：https://github.com/mopaaa5/mop-five-collab
