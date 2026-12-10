# PCIe TX 发射端电气主线：第一小步提纲

> 本文是 PCIe 一致性测试长期专题路线图第 2 项的第一小步提纲。只定学习结构与可观察判据，不写教程正文、不做仿真。
>
> 范围仅限 TX 发射端电气量测：Gen3/Gen4/Gen5 的 NRZ 与 Gen6 的 PAM4/FLIT 代际背景，以及眼图、抖动、Preset/EQ、TX 测试通道四类量测。本文不展开路线图第 3–7 项。

## 1. 本小步目标与边界

目标是建立一张可复核的 TX 电气测试地图：对每类量测，能够指出：

1. **测谁**：DUT 类型、TX 端、lane、代际/速率、工作模式。
2. **给什么激励**：对应的合规码型、preset 或测量模式；必须来自公开 MOI/公开官方资料或已获授权的适用测试规范，不猜控制序列。
3. **在哪里观察**：测试点/参考面、原始波形或分析结果，以及是否应用规定的 breakout/package/system channel 模型。
4. **哪条判据定通过**：规范定义的被测量、适用限值和算法来源。未核实版本/数值时标“待锁定”；关键输入或判据缺失时标“证据不足”。

**本小步不产生任何产品通过/失败结论。**这里只制定后续教程的判读框架；不抄录未核实的限值，不把厂商 MOI 的示例设置泛化成 PCI-SIG 的唯一要求。

## 2. Gen3/Gen4/Gen5/Gen6 速率与编码对照

下表描述各代际的最高速率工作点，不代表设备只支持该速率。

| 代际 | 本专题对照速率 | 信号调制 | 数据编码/传输模式 | 本主线关注点 |
|---|---:|---|---|---|
| Gen3 | 8 GT/s | NRZ | 128b/130b | NRZ TX 眼图、抖动、TX EQ preset 与测试通道方法的起点 |
| Gen4 | 16 GT/s | NRZ | 128b/130b | 延续 NRZ；确认代际相关的量测定义、参考通道和测试程序变化 |
| Gen5 | 32 GT/s | NRZ | 128b/130b | Base TX jitter、preset fitting、CEM TX signal quality 等测试方法需按对应文件/ECN 锁定 |
| Gen6 | 64 GT/s | PAM4 | FLIT mode；固定尺寸 Flit 与 FEC/CRC 机制配合 | 从 NRZ 单眼量测转向 PAM4 多眼/电平质量、SNDR、RLM、抖动及 Gen6 专属 preset/通道方法 |

资料依据：

- PCI-SIG 的公开速率资料列出 Gen3 8 GT/s、Gen4 16 GT/s、Gen5 32 GT/s；PCI-SIG Gen6 页面明确 64 GT/s PAM4，并说明 FEC、CRC 与 Flit-based encoding 的关系。[PCI-SIG Gen6 Specification Overview](https://pcisig.com/pci-express-6.0-specification)；[PCI-SIG Gen5/速率 FAQ](https://pcisig.com/faq?keys=3.0&page=1)。
- PCI-SIG 公开 FAQ 说明 64 GT/s PAM4 必须使用 FLIT mode，FLIT mode 采用 256-Byte Flit，并与 FEC/CRC 配合。[PCI-SIG: What is Flit Mode?](https://pcisig.com/what-flit-mode-and-why-did-pci-sig-move-unit-data-exchange)。
- PCI-SIG 公开培训表也列出 Gen3/4/5 NRZ 与 Gen6 PAM4 的代际关系；该培训资料用于辅助交叉核对，不代替对应版本规范。[PCI-SIG Cabling Webinar，速率/编码表](https://pcisig.com/sites/default/files/2026-01/PCI-SIG%20Cabling%20Webinar_FINAL.pdf#page=4)。

**版本边界：**代际对照以对应的 Base Specification、CEM Specification、PHY Test Specification 及适用 ECN/MOI 为准。不能仅凭“GenN”标签推定某个测试项目在所有代际的算法、通道或限值相同。

## 3. 四类量测的规范定义、测试通道与证据地图

### 3.1 眼图 / TX Signal Quality

- **规范量测定义需要锁定**
  - NRZ（Gen3/4/5）：确认对应代际/接口形态下的 TX compliance eye 定义、眼高/眼宽测量点、行为模型（如规定的 CDR/RX EQ）及统计/采样条件。
  - PAM4（Gen6）：确认 PAM4 各眼的定义及被测眼（例如 top eye）要求；同时核实是否还需单独报告电平线性/幅度质量指标。不能把 NRZ 单眼判据直接移植到 PAM4。
  - 量测名称、算法版本、DUT 形态（Add-in Card/System Board）和 BER/统计口径必须逐项记录。
- **测试通道需要锁定**
  - 区分示波器实际采集的 CBB breakout path、规范规定的 embedding/de-embedding、package/channel 模型，以及最终评价所对应的 reference channel。
  - 对照“原始采集波形”与“应用规定通道模型后的波形/眼图”，明确每个测试结果是否启用 embedding。
  - 本提纲不指定夹具型号、损耗值或 S 参数文件；具体数值/文件按适用 PHY Test Specification 附录和 MOI 锁定。
- **可观察判据形态**
  - **测谁**：指定 Gen3/4/5 NRZ 或 Gen6 PAM4 DUT 的 TX lane；注明 Add-in Card 或 System Board。
  - **给什么激励**：使用对应代际的 TX compliance pattern / 测试码型和规定的 preset 状态；码型编号、发送条件标“待锁定”，由对应 Base/PHY Test/MOI 核对。
  - **在哪里观察**：在规定 TX test point 采集差分波形，按该测试项规定决定是否应用 breakout/package/reference channel。
  - **哪条判据定通过**：按适用代际、DUT 形态和测试方法计算规定眼图参数，并与对应限值比较；所有限值数值均待锁定。
  - **证据不足**：缺少规范版本、码型/预设身份、测试点、通道模型或算法/报告版本，不能给通过/失败。

### 3.2 TX Jitter

- **规范量测定义需要锁定**
  - 逐代确认 UI 定义、随机/确定性抖动分解、总抖动及指定 BER 外推口径，以及各代际新增/替换的 TX jitter 参数。
  - Gen5 32 GT/s 有独立的 Tx Jitter Measurement Methodology ECN；必须确认它与 Base/CEM 对应版本及当前 PHY Test/MOI 的关系。
  - Gen6 64 GT/s 的 PAM4 抖动定义、边沿/电平相关测量、分析模板与噪声处理方法需独立锁定，不得直接套用 Gen5 NRZ 参数。
- **测试通道需要锁定**
  - 确认 jitter 是在规定 TX test point 直接测量，还是经规定的 channel/embedding/滤波后计算。
  - 核实示波器带宽、采样率、滤波器、时钟恢复/参考时钟条件、通道去嵌入与仪器噪声处理的规范要求。
  - 不在提纲中预填带宽、采样率、滤波器角频率或 BER 数值。
- **可观察判据形态**
  - **测谁**：指定代际、速率、DUT 形态和 TX lane；若测试项目涉及 REFCLK，必须与 TX data jitter 分开列项，本小步不展开 REFCLK 教程。
  - **给什么激励**：对应代际的 jitter measurement compliance pattern / 规定测试模式；pattern 编号与切换前提待锁定。
  - **在哪里观察**：在适用 MOI 指定的 TX test point 获取波形，由规定算法提取各 jitter 分量。
  - **哪条判据定通过**：逐项比较适用规范定义的 jitter 参数与限值；参数集合、BER 口径、限值和算法版本均待锁定。
  - **证据不足**：没有 pattern 身份、采集时长/采样配置、时钟恢复设置、分析模板或规范限值出处时，标“证据不足”。

### 3.3 TX Preset / Equalization

- **规范量测定义需要锁定**
  - Gen3/4/5：确认 TX preset 编号、三抽头 TX FIR/FFE 的系数定义、符号/游标顺序、FS/LF 归一化、preset 测量方法与容差；确认各速率是否使用相同或不同的拟合方法。
  - Gen5：将已完成的 P7 教程作为先修案例，后续本主线只建立代际/测试方法地图，不重复 P7 教程正文。
  - Gen6：确认 Q0–Q10（如适用）的定义、PAM4 TX EQ/preset 测量量、CTLE 模板/分析条件与 Gen6 专属方法；不得直接沿用 NRZ P0–P10 的数值定义。
  - PCI-SIG 公布的 fitting-based Tx Preset Measurement Methodology ECN 覆盖 8/16/32 GT/s；Gen6 64 GT/s 另有 LFPR-based preset measurement methodology ECN，需分别追踪。
- **测试通道需要锁定**
  - 明确是直接测 TX 预设输出，还是按指定的参考通道/CTLE 模型分析。
  - 区分 P4/no-equalization baseline、待测 preset waveform、step-response fitting 和报告中最终 preset quantities。
  - Gen6 的 SigTest 模板可能涉及 No_CTLE 或指定 CTLE index；具体模板和适用测试项待锁定，不把某家 MOI 的默认值当作通用要求。
- **可观察判据形态**
  - **测谁**：指定代际 DUT 的 TX lane 与一个待测 preset；先以 Gen5 P7 已完成案例作为文档结构参照，不扩展其具体限值。
  - **给什么激励**：使用对应 CEM/PHY Test 合规流程进入 TX preset 测试模式，采集规定 preset 集合；进入方式、pattern 与 preset 覆盖范围待锁定。
  - **在哪里观察**：在规定 TX test point 采集 preset waveform；与同条件 reference preset 波形配对，按规定算法拟合或计算 preset quantities。
  - **哪条判据定通过**：所有规范要求的 preset quantities/coefficients 落入该代际、该 DUT 形态对应的容差；系数定义、容差、报告字段待锁定。
  - **证据不足**：缺少 baseline、preset 身份、同条件波形、分析模板或规范系数映射时，不能根据“请求被接受”或眼图较大判通过。

### 3.4 TX Test Channel / Reference Channel

- **规范量测定义需要锁定**
  - 先定义“测试通道”在该测试项里的角色：breakout channel、package model、system/reference channel、ISI channel 或规范定义的 target-loss channel。
  - 逐代确认哪些测试使用通道 embedding、哪些直接在 TP 测量、哪些要求 de-embedding，以及 S 参数端口/参考面定义。
  - 不把“TX 测试通道”误解为实际系统链路的任意一条通道，也不把眼图测试所用的 reference channel 自动套到 preset/jitter 测试。
- **测试通道需要锁定**
  - 记录通道模型的规范出处、版本/附录、目标损耗、S 参数文件标识、端口映射、参考阻抗、参考面及 embedding/de-embedding 顺序。
  - Gen3/4/5/6 分别核对；尤其 Gen6 的 64 GT/s TX Signal Quality 测试，应追踪 PHY Test Specification 中 target loss / channel 文件要求及对应 ECN。
  - 不在本提纲指定具体 dB 损耗、S4P 文件、夹具型号或校准方法。
- **可观察判据形态**
  - **测谁**：指定 DUT、lane、速率和具体 TX 测试项目，而不是抽象地“测一条通道”。
  - **给什么激励**：使用该 TX 测试项目指定的合规码型/预设；通道本身不是激励，需将 DUT 激励与通道模型分开描述。
  - **在哪里观察**：注明实际采集 TP、通道模型插入/去除位置、波形在哪个参考面上被评价。
  - **哪条判据定通过**：通道模型、参考面和处理顺序符合适用规范/MOI，且使用该通道得到的 TX 量测结果满足对应测试项判据；通道自身不得替代 DUT 的电气判据。
  - **证据不足**：没有规范指定的 target loss/S 参数文件、版本、端口映射、参考面或 embedding 状态记录时，不能声称测量通道符合要求。

## 4. 建议的小步交付顺序

本路线图第 2 项内部按以下顺序逐步形成材料；每一小步单独评审，不合并赶工：

| 小步 | 范围 | 交付形态 | 本步验收产物 |
|---|---|---|---|
| 2.1 | Gen3/4/5/6 速率、调制与编码/FLIT 对照 | 一页对照表 + 来源注记 | 每代速率、NRZ/PAM4、编码/FLIT 关系均有公开来源；未确认的说法标待锁定 |
| 2.2 | TX 眼图 / Signal Quality 量测地图 | 教程提纲，不写正文 | 量测定义—测试点—通道模型—判据来源对照表；所有数值待锁定或有明确出处 |
| 2.3 | TX Jitter 量测地图 | 教程提纲，不写正文 | jitter 参数—pattern—测量位置—算法/BER—判据出处对照表 |
| 2.4 | TX Preset / EQ 量测地图 | 教程提纲，不写正文 | preset 定义—baseline—波形—拟合量—容差来源对照表；引用第 1 项 P7 案例，不复制正文 |
| 2.5 | TX Test Channel / Reference Channel 地图 | 教程提纲，不写正文 | breakout/package/reference/ISI channel 分类表；各量测是否 embedding 的版本化矩阵 |
| 2.6 | 汇总与验收 | 规范来源矩阵 + 未决清单 | 四类量测都具备“测谁、激励、观察、判据、证据不足条件”，并逐条可追溯到公开资料或标明待锁定 |

## 5. 本提纲必须建立的来源矩阵

后续每个量测条目至少维护以下字段：

| 字段 | 要记录的内容 |
|---|---|
| 代际/速率/调制 | Gen3 8 GT/s NRZ、Gen4 16 GT/s NRZ、Gen5 32 GT/s NRZ、Gen6 64 GT/s PAM4 |
| DUT 形态 | Add-in Card / System Board / 其他适用形态；不混用其判据 |
| 测试项目名称 | 规范中的正式量测名称；无法核实则待锁定 |
| 规范定义 | Base / CEM / PHY Test Specification / ECN 的准确版本、章节或附录 |
| 激励 | compliance pattern、preset 或测试模式及进入条件 |
| 测试点/参考面 | TP 编号、连接器/夹具输出、参考面 |
| 通道处理 | breakout、package、reference/system、ISI；embedding/de-embedding 状态 |
| 量测算法 | SigTest/仪器方法/规范算法及版本；二手方法须标注 |
| 判据 | 参数、单位、限值、适用对象与来源；未核实数值不填 |
| 证据状态 | 已由公开官方来源确认 / 二手总结并交叉核对 / 待锁定 / 证据不足 |

## 6. 公开来源与可信度规则

以下来源只用于建立提纲与定位后续核验点，不将二手 MOI 当作规范原文。

1. **PCI-SIG Specifications Library（官方目录）**：公开目录显示 PCIe PHY Test Specification、CEM、ECN 的名称与版本信息；规范正文访问受会员/购买规则约束。目录中可定位：
   - “Fitting-based Tx Preset Measurement Methodology for 8.0, 16.0, and 32.0 GT/s” ECN；
   - “Tx Jitter Measurement Methodology at 32.0 GT/s” ECN；
   - “Add LFPR based preset measurement method for PCIe 6.0 (64.0 GT/s)” ECN；
   - “Tx PS21 Methodology at 32.0 & 64.0 GT/s” ECN；
   - “Transmitter Signal-to Noise and Distortion Ratio (SNDRTX) for 64.0 GT/s” ECN；
   - “Tx RLM Measurement Methodology at 64.0 GT/s” ECN。
   [PCI-SIG Specifications](https://pcisig.com/specifications)
2. **PCI-SIG PCIe 6.0 Specification Overview（官方公开页面）**：64 GT/s、PAM4、FEC、CRC、Flit-based encoding 的公开概述。[PCI-SIG](https://pcisig.com/pci-express-6.0-specification)
3. **PCI-SIG PCIe 6.0 FAQ（官方公开资料）**：PAM4 与 NRZ 的区别、64 GT/s 与 FLIT mode 的关系。[PCI-SIG FAQ](https://pcisig.com/faq?field_category_value%5B%5D=pci_express_6.0&keys=PAM4)
4. **PCI-SIG Cabling Webinar（官方公开培训，非规范正文）**：Gen3/4/5/6 速率、调制和编码对照。[PDF](https://pcisig.com/sites/default/files/2026-01/PCI-SIG%20Cabling%20Webinar_FINAL.pdf#page=4)
5. **GRL PCIe 6.0 TX MOI Rev 5.0（公开二手测试实施资料，非 PCI-SIG 规范原文）**：展示 Gen6 TX Signal Quality、Preset、Base Jitter 的项目分组和示例采集/处理流程；具体限值和设置仅用于定位核验点，不直接成为本专题判据。[PDF](https://downloads.graniteriverlabs.com/hubfs/GRL-PCIE-TX/document/GRL-PXE-TX_MOIV1.08.100.pdf)
6. **Teledyne LeCroy QPHY-PCIE5-TX-RX Instruction Manual（公开厂商手册，二手总结，非规范原文）**：展示 Gen5 Base TX、CEM TX、TX jitter、TX link equalization 等测试项目的分组，以及 signal-quality 测试中 package S-parameter embedding 的示例用途。[PDF](https://cdn.teledynelecroy.com/files/manuals/qphy-pcie5-tx-rx-im.pdf)

### 交叉核对与标记规则

- 关键代际速率/调制/FLIT 结论优先由 PCI-SIG 官方页面与另一份 PCI-SIG 公开资料交叉核对。
- 量测项目名称、算法、通道模型和测试条件，优先查 PCI-SIG 目录中的适用规范/ECN；公开 MOI/仪器手册仅作为二手交叉核对。
- 二手来源若与官方目录或其他二手来源冲突，标“存疑”，不得选一个方便的数字继续写。
- 无法从公开资料确认的数值（眼高/眼宽、jitter 限值、preset 系数/容差、target loss、S 参数文件、滤波与采样参数）一律标“待锁定”，不猜测、不填经验值。
- 规范版本、DUT 形态、测试点、pattern、通道或分析版本缺失，以致无法判断测量是否有效时，标“证据不足”。

## 7. 明确不做

- 不写本路线图第 2 项的教程正文；本文件只定提纲和后续小步验收点。
- 不做 TX 眼图、抖动、Preset/EQ 的仿真或交互演示。
- 不讨论治具选型、实验室排障、探头/线缆采购或具体接线优化。
- 不展开 RX 测试、LTSSM/链路训练、协议、配置空间、事务或互操作等路线图第 3–7 项。
- 不给真实 DUT 的 PCI-SIG 认证结论。
