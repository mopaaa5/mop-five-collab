# PCIe TX Signal Quality 量测地图：Gen3–Gen6

> 本文件是 PCIe 一致性测试路线图第 2 项内部小步 2.2 的教程提纲。它只建立 TX Signal Quality 的量测定义、测试点、通道模型和判据来源对照，不写教程正文，不做仿真，不填未经公开官方来源确认的数值限值。

## 1. 本小步目标与边界

本小步要把四类信息放在同一张可复核的表里：

1. **测谁**：明确代际、信号调制、DUT 形态和 TX lane。
2. **给什么激励**：写明应使用该测试项目规定的 compliance pattern、preset 或测试模式。公开资料没有锁定的 pattern 编号、preset 编号和进入条件标为“待锁定”。
3. **在哪里观察**：明确 TX test point、参考面，以及是否应用 breakout、package、reference/system channel 或其他规定的 embedding/de-embedding。
4. **哪条判据决定通过**：只引用适用 Base、CEM、PHY Test Specification、ECN 或认可 MOI 的参数定义、单位、算法和限值来源。具体限值未核实时标为“待锁定”。

本文件只定后续教程的结构和证据字段。表中的通用测试点、通道和判据来源不能替代某一版本规范或 MOI 的正式条款。

## 2. Gen3–Gen6 TX Signal Quality 对照表

| DUT 形态 | 代际与信号 | 测量定义 | 激励 | TX 测试点与观察位置 | 通道模型 | 判据来源 |
|---|---|---|---|---|---|---|
| Add-in Card | Gen3，8.0 GT/s，NRZ | TX compliance eye / Signal Quality。后续教程需锁定眼高、眼宽、统计口径、参考电平和必要的时钟恢复或行为模型。所有具体参数和限值：待锁定。 | 该代际的 TX compliance pattern 与规定 preset 状态。pattern 编号、preset 编号、合规模式进入条件：待锁定。 | 在适用 CEM/PHY Test 流程指定的插卡 TX test point 或 CBB breakout 输出观察差分波形。具体 TP 编号、通道端口和参考面：待锁定。 | 先确认该测试是直接评价采集波形，还是要应用 breakout、package 或 reference channel 的 embedding/de-embedding。具体模型、target loss 和 S 参数文件：待锁定。 | 适用版本的 PCIe Base、CEM 和 PHY Test Specification，以及对应 ECN/MOI。参数名称、单位、算法版本和限值出处：待锁定。 |
| System Board | Gen3，8.0 GT/s，NRZ | TX compliance eye / Signal Quality。眼高、眼宽、采样统计和可能的时钟恢复模型不能沿用 Add-in Card 的默认值：待锁定。 | 该系统形态规定的 TX compliance pattern 与 preset。pattern/preset 编号及进入测试状态的方法：待锁定。 | 在系统板规定的 TX test point、连接器或合规板接口观察。系统板与插卡的参考面、端口映射和 TP 编号：待锁定。 | 核对 system breakout、package、reference channel 和 embedding/de-embedding 是否属于本测试项目。具体通道文件、target loss、S 参数和处理顺序：待锁定。 | 适用版本的 System/CEM/PHY Test 测试定义和认可 MOI。不能把插卡限值直接移植到系统板。具体参数、单位和限值：待锁定。 |
| Add-in Card | Gen4，16.0 GT/s，NRZ | TX compliance eye / Signal Quality。继续以 NRZ 单眼为测量结构，但具体眼图定义、统计条件、时钟恢复和限值需按 Gen4 文件核对：待锁定。 | Gen4 TX compliance pattern 与规定 preset。pattern/preset 编号和合规模式进入条件：待锁定。 | 在适用 CEM/PHY Test 指定的插卡 TX test point 或 CBB breakout 输出观察。具体 TP 和参考面：待锁定。 | 核对是否直接评价波形，或应用 breakout/package/reference channel 模型。模型版本、target loss、S 参数文件及 embedding 状态：待锁定。 | Gen4 适用的 Base、CEM、PHY Test Specification、ECN 和认可 MOI。参数、单位、算法、限值和 DUT 形态适用性：待锁定。 |
| System Board | Gen4，16.0 GT/s，NRZ | TX compliance eye / Signal Quality。眼高、眼宽、统计口径和行为模型按系统板测试定义核对：待锁定。 | Gen4 System Board 规定的 TX compliance pattern 与 preset。编号和进入条件：待锁定。 | 在系统板规定 TX test point 或平台合规接口观察。TP 编号、连接器参考面和采集端口：待锁定。 | 核对 system/package/reference channel 和 embedding/de-embedding 的适用关系。具体通道参数、S 参数、target loss 和参考面：待锁定。 | Gen4 System/CEM/PHY Test 适用版本和认可 MOI。不能把 Add-in Card 判据直接移植到 System Board；具体限值：待锁定。 |
| Add-in Card | Gen5，32.0 GT/s，NRZ | TX compliance eye / Signal Quality。仍是 NRZ 单眼量测，但 Gen5 的测试算法、采集条件和参考通道需按对应 PHY Test/MOI 锁定。已完成的 P7 预设判读属于独立先修案例，本表不重复其教程内容。 | Gen5 TX compliance pattern 与规定 preset。pattern/preset 编号、合规 toggle 或其他进入方法：待锁定。 | 在适用 CEM/PHY Test 指定的插卡 TX test point 或 CBB5 breakout 输出观察。具体 TP、参考面、通道端口和采集条件：待锁定。 | 核对 signal-quality 测试是否直接采集、是否需要 package/channel embedding，以及 embedding 文件和端口参考面。target loss、S 参数、滤波和处理顺序：待锁定。 | Gen5 Base、CEM、PHY Test Specification、适用 ECN 和认可 MOI。参数、单位、SigTest/分析算法版本、限值和 DUT 形态适用性：待锁定。 |
| System Board | Gen5，32.0 GT/s，NRZ | TX compliance eye / Signal Quality。系统板的眼图定义、统计条件、行为模型和限值单独核对：待锁定。 | Gen5 System Board 规定的 TX compliance pattern 与 preset。编号及进入测试状态的方法：待锁定。 | 在系统板规定 TX test point、连接器或合规板接口观察。系统参考面、TP 编号和通道端口：待锁定。 | 核对 system/package/reference channel 的使用，以及是否应用规定 embedding/de-embedding。具体通道文件、target loss、S 参数、参考面和处理顺序：待锁定。 | Gen5 System/CEM/PHY Test 适用版本、ECN 和认可 MOI。不能把 Gen5 CEM 插卡的判据直接移植到系统板；具体限值：待锁定。 |
| Add-in Card | Gen6，64.0 GT/s，PAM4 | PAM4 TX Signal Quality。后续教程需分别定义各眼、电平质量、统计口径和可能的 SNDR/RLM 等量测。不能把 NRZ 单眼的眼高/眼宽判据直接移植到 PAM4。正式指标、算法和限值：待锁定。 | Gen6 PAM4 TX compliance pattern、测试模式和适用 preset。pattern/preset 编号、FLIT/链路模式前提及进入方法：待锁定。 | 在适用 Gen6 CEM/PHY Test 指定的插卡 TX test point 或 breakout 输出观察多电平差分波形。具体 TP、参考面和采集模式：待锁定。 | 核对 Gen6 规定的 breakout/package/reference channel、embedding/de-embedding、带宽和分析模板。target loss、S 参数文件、参考面和处理顺序：待锁定。 | Gen6 Base、CEM、PHY Test Specification、适用 ECN 和认可 MOI。PAM4 各眼、SNDR、RLM、抖动及其他参数的单位、算法和限值：待锁定。 |
| System Board | Gen6，64.0 GT/s，PAM4 | PAM4 TX Signal Quality。系统板的多眼定义、电平质量指标、统计方法和行为模型独立核对。NRZ 单眼判据不能直接使用；正式指标、算法和限值：待锁定。 | Gen6 System Board 规定的 PAM4 compliance pattern、测试模式和 preset。pattern/preset 编号、FLIT/链路模式前提及进入方法：待锁定。 | 在系统板规定的 Gen6 TX test point、连接器或平台合规接口观察。TP 编号、参考面、端口映射和采集设置：待锁定。 | 核对 system/package/reference channel、Gen6 target-loss 文件和 embedding/de-embedding。具体 target loss、S 参数、参考面、滤波和处理顺序：待锁定。 | Gen6 System/CEM/PHY Test 适用版本、ECN 和认可 MOI。PAM4 多眼、电平质量、SNDR、RLM、抖动等判据及限值：待锁定。 |

## 3. 表格字段的统一解释

| 字段 | 后续教程必须补齐的内容 | 当前状态 |
|---|---|---|
| 测量定义 | 正式测试项目名称、被测参数、单位、统计口径、算法和 DUT 形态 | 具体版本、算法和数值限值待锁定 |
| 激励 | compliance pattern、preset、测试模式和进入条件 | pattern/preset 编号与进入条件待锁定 |
| TX 测试点 | TP 编号、差分端口、连接器/夹具输出、参考面 | 具体 TP、端口和参考面待锁定 |
| 通道模型 | breakout、package、reference/system、ISI 或 target-loss channel，以及 embedding/de-embedding 顺序 | 具体模型、target loss、S 参数文件和处理顺序待锁定 |
| 判据来源 | Base、CEM、PHY Test Specification、ECN、认可 MOI 或工具模板 | 规范版本、条款、算法版本和限值出处必须逐项锁定 |
| DUT 形态 | Add-in Card 或 System Board | 两种形态分行维护，判据不可直接互换 |

## 4. 证据不足时不得下结论

出现以下任一情况时，本项只能记录为“证据不足”，不能给出 TX Signal Quality 通过或失败结论：

- 不能确认 DUT 是 Add-in Card 还是 System Board。
- 不能确认代际、速率、NRZ/PAM4 模式或实际 TX lane。
- 不能确认使用了哪个 compliance pattern、preset 或测试模式。
- 不能确认波形确实来自适用的 TX test point。
- 缺少 TP 编号、端口映射、参考面或差分通道关系。
- 不清楚采集波形是否需要 embedding 或 de-embedding。
- 缺少适用的 breakout、package、reference/system 或 target-loss channel 文件。
- 缺少 S 参数文件、端口定义、文件版本或通道处理顺序。
- 不清楚是否使用了滤波、时钟恢复、统计窗口或其他分析处理。
- 缺少带宽、采样率、采样时长或分析模板记录。上述数值均不能用经验值补齐。
- 缺少正式测量定义、算法版本、规范条款或认可 MOI 的适用关系。
- 只有眼图截图而没有原始波形、测试条件和分析配置。
- 把 Add-in Card 的眼图判据直接用于 System Board。
- 把 NRZ 单眼的眼高/眼宽判据直接用于 Gen6 PAM4。
- 只有“preset 请求被接受”或“眼图较大”的现象，没有对应 TX Signal Quality 测量证据。

## 5. 待锁定与存疑规则

### 待锁定

以下内容在没有对应公开官方条款、版本化 ECN 或适用认可 MOI 前，一律保持“待锁定”：

- Gen3/Gen4/Gen5 NRZ 眼高、眼宽及其他 Signal Quality 限值。
- Gen6 PAM4 各眼的定义、眼高/眼宽或其他电平质量限值。
- 所有代际的具体 compliance pattern 编号。
- 所有代际的具体 preset 编号、preset 覆盖范围和进入条件。
- TP 编号、参考面、端口映射和采集位置。
- breakout、package、reference/system、ISI 和 target-loss channel 的具体定义。
- target loss、S 参数文件、S 参数版本、滤波器、带宽、采样率和采样窗口。
- embedding/de-embedding 的适用条件、顺序和工具模板。
- CDR、RX EQ、PAM4 电平处理和其他行为模型。
- Gen6 PAM4 的 SNDR、RLM、抖动和多眼统计算法。
- 规范版本、ECN、MOI、分析软件版本和限值出处。

### 存疑

本提纲没有把某一条具体速率、调制或编码结论标为“存疑”。如果后续公开资料在 DUT 形态、测试通道、算法或限值上发生冲突，应保留冲突双方的来源，标为“存疑”，再单独核对版本和适用对象，不能选择一个数字继续写。

## 6. 来源与可信度

### 公开官方来源

- [PCI-SIG PCIe 3.0 速率说明](https://pcisig.com/what-bit-rate-pcie-30-and-how-does-it-compare-prior-pcie-generations)
- [PCI-SIG PCIe 3.0 FAQ：128b/130b](https://pcisig.com/faq?field_category_value%255B%5D=pci_express_3.0&keys=)
- [PCI-SIG PCIe 4.0 速率说明](https://pcisig.com/what-bit-rate-pcie-40-specification-and-how-does-it-compare-prior-pcie-generations)
- [PCI-SIG PCIe 5.0 速率说明](https://pcisig.com/what-bit-rates-does-pcie-50-specification-support-and-how-does-it-compare-prior-pcie-generations)
- [PCI-SIG PCIe 5.0 Protocol and Electrical Compliance Testing Q&A](https://pcisig.com/blog/pcie%C2%AE-50-protocol-and-electrical-compliance-testing-deep-dive-webinar-qa)
- [PCI-SIG Cabling Webinar，第 4 页速率、调制和编码表](https://pcisig.com/sites/default/files/2026-01/PCI-SIG%20Cabling%20Webinar_FINAL.pdf#page=4)
- [PCI-SIG PCIe 6.0 Specification](https://pcisig.com/pci-express-6.0-specification)
- [PCI-SIG PCIe 6.0 FAQ：PAM4、FLIT、FEC 与 CRC](https://pcisig.com/faq?field_category_value%5B%5D=pci_express_6.0&keys=PAM4)
- [PCI-SIG：What is Flit Mode?](https://pcisig.com/what-flit-mode-and-why-did-pci-sig-move-unit-data-exchange)
- [PCI-SIG：FEC in PCIe 6.0](https://pcisig.com/what-forward-error-correction-fec-and-how-it-utilized-pcie-60-specification)
- [PCI-SIG Compliance Program](https://pcisig.com/developers/compliance-program)

### 二手来源

- GRL 的 PCIe TX MOI：用于交叉核对测试项目、采集流程和工具步骤，属于二手测试实施资料，不作为 PCI-SIG 规范原文或通用限值来源。
- Teledyne LeCroy 的 PCIe TX/RX 仪器手册：用于交叉核对测试项目分组、工具模板和示例通道处理，属于二手仪器资料，不作为规范限值来源。

二手来源如果与 PCI-SIG 官方资料、规范版本或另一份公开来源冲突，标为“存疑”。没有可靠公开来源的数值不填经验值，标为“待锁定”。

## 7. 本小步明确不做

- 不写 TX Signal Quality 教程正文。
- 不做眼图、抖动或通道仿真。
- 不选择夹具、探头、线缆或实验室设备。
- 不给任何真实 DUT 下 PCI-SIG 认证结论。
- 不展开 TX Jitter、TX Preset/EQ、RX、LTSSM、协议、配置空间或互操作项目。
- 不修改 README，不推进路线图第 3–7 项，也不做仓库迁移。
