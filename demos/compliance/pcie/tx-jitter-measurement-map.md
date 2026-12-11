# PCIe TX Jitter 量测地图：Gen3–Gen6

> 本文件是 PCIe 一致性测试长期专题路线图第 2 项的小步 2.3。
> 本轮只交付 TX Jitter 量测地图教程提纲，不写教程正文、不做仿真、不讨论治具选型，也不给真实 DUT 下认证结论。
>
> 速率数字只采用公开 PCI-SIG 资料确认的 8.0、16.0、32.0、64.0 GT/s。所有未由同一适用版本的公开官方来源核实的 jitter 限值、BER 数值、滤波参数、采样参数、通道文件参数、pattern/preset 编号和软件设置均保持“待锁定”。

## 1. 本小步目标与边界

本小步只建立一张可复核的 TX data jitter 量测地图。后续正文如启动，必须能够沿着表格逐项回答：

1. **测谁**：DUT 是 Add-in Card 还是 System Board，属于哪一代、哪一个速率、哪一种调制，测哪条 TX lane。
2. **给什么激励**：使用哪个 jitter measurement compliance pattern、测试模式或规定进入条件；公开资料没有锁定 pattern 编号或进入条件时，标为“待锁定”。
3. **在哪里观察**：在哪个 TX test point、哪个参考面采集，是否经过 channel、embedding、de-embedding、CTLE、滤波或其他规定处理。
4. **怎样计算**：采用哪个时钟恢复、抖动分解、统计窗口、BER 外推、分析模板和软件版本；无法从适用来源核实时，标为“待锁定”。
5. **哪条判据决定通过**：由 Base、CEM、PHY Test Specification、ECN 或认可 MOI 中的哪一份文件、哪一个版本和哪一条参数定义决定；具体单位和限值未核实时不填数值。

本文件只处理 **TX data jitter**。REFCLK jitter 是独立测试对象，不能从本表的 TX data jitter 结果推导，也不在本小步展开。

### 1.1 代际和 DUT 形态规则

- Gen3、Gen4、Gen5 的 TX 信号按 NRZ 处理。
- Gen6 的 TX 信号按 PAM4 处理。
- 不把 NRZ 的随机/确定性/总抖动参数、分解算法或 BER 口径直接套用到 Gen6 PAM4。
- 不把 Add-in Card 的判据、测试点、通道模型或 CEM 适用性直接移植到 System Board。
- 表中的 System Board 行如果只有历史 ECN、公开概述或二手资料支持，只作为“待核对的适用性占位”，不能据此下通过/失败结论。
- 表中的 Gen6 行仅使用公开资料确认的 PAM4/64.0 GT/s 背景；正式 PAM4 TX jitter 方法、参数集合和限值若未公开确认，保持“待锁定”。

## 2. Gen3–Gen6 TX Jitter 对照表

> 表中“待锁定”表示当前没有足够的同版本公开官方证据；“证据不足”表示测试记录缺少必要输入，不能形成有效测量结论；“存疑”表示公开来源之间存在版本或适用对象冲突，需要先锁定当前适用版本。
> Gen3/Gen4 System Board、Gen5 System Board 和 Gen6 两种形态的行保留是为了明确适用性缺口；这些行不是对公开资料未确认测试要求的硬性主张。

| DUT 形态 | 代际 / 速率 / 调制 | 测量定义与 jitter 参数集合 | 激励 | TX 观察位置、参考面与通道处理 | 算法 / BER 口径 / 分析模板 | 判据来源、角色与当前适用性 |
|---|---|---|---|---|---|---|
| Add-in Card | Gen3 / 8.0 GT/s / NRZ | 公开 PCI-SIG Electrical Basics 资料可用于建立概念分类：Data-Dependent Jitter（DDJ）与 Uncorrelated Jitter（UJ）；Pulse Width Jitter（PWJ）被描述为 UJ 的子集。正式合规参数名称、是否分别报告 RJ/DJ/TJ、参数之间的换算关系、单位和限值：**待锁定**。 | Gen3 jitter measurement compliance pattern、测试模式和进入条件：**待锁定**；pattern 编号：**待锁定**。 | 在适用版本 CEM/PHY Test 指定的 TX test point 采集 TX lane。具体 TP 编号、差分端口、参考面、是否通过 breakout、channel、embedding/de-embedding 或滤波后计算：**待锁定**。 | 时钟恢复、边沿/脉宽处理、DDJ/UJ 分解、RJ/DJ/TJ 统计、BER 外推、分析模板和软件版本：**待锁定**。不能把 Gen5 的 32 GT/s CTLE 方法反推为 Gen3 的默认方法。 | Gen3 Base、CEM、PHY Test Specification 和适用 MOI 的正式测试项目及版本：**待锁定**。Add-in Card 的公开适用性、参数集合和限值需逐项核对；当前不得给通过/失败结论。 |
| System Board | Gen3 / 8.0 GT/s / NRZ | 公开资料没有在本轮确认 System Board 的 Gen3 TX jitter 合规参数集合。DDJ/UJ/PWJ 只能作为概念背景，不能当作 System Board 的正式判据。正式参数、单位和限值：**待锁定**。 | Gen3 System Board jitter measurement compliance pattern、测试模式、pattern 编号和进入条件：**待锁定**。 | System Board 规定 TX test point、平台连接器参考面、端口映射、是否应用 system/reference channel 或 embedding/de-embedding：**待锁定**。 | 时钟恢复、分解方法、BER 外推、滤波、采样配置、分析模板和软件版本：**待锁定**。 | Gen3 System Board 的 Base/CEM/PHY Test 适用关系和正式限值在公开资料中尚未锁定；该行只能作为核对项，不能硬凑为已确认测试项目。 |
| Add-in Card | Gen4 / 16.0 GT/s / NRZ | 32 GT/s Base Jitter Methodology ECN 的公开摘要说明 8.0 GT/s 和 16.0 GT/s 的测量方法保持不变，但没有在公开摘要中给出本行所需的完整 Gen4 Add-in Card 参数—单位—限值矩阵。正式 RJ/DJ/TJ、DDJ/UJ/PWJ 参数集合及其分解关系：**待锁定**。 | Gen4 jitter measurement compliance pattern、测试模式、pattern 编号和进入条件：**待锁定**。 | 在适用版本 CEM/PHY Test 指定 TX test point 采集。具体参考面、breakout、channel、embedding/de-embedding、滤波和采集端口关系：**待锁定**。 | 时钟恢复、分解方法、BER 外推、统计窗口、分析模板和软件版本：**待锁定**。不能因为“8/16 GT/s 方法保持不变”就移植 Gen3 的任何未核实数值。 | Gen4 Base、CEM、PHY Test Specification、ECN 和适用 MOI 的准确版本及角色：**待锁定**。公开资料不足以在本轮锁定该 Add-in Card 行的完整 pass/fail 判据。 |
| System Board | Gen4 / 16.0 GT/s / NRZ | System Board 的 Gen4 TX jitter 参数集合、参数分类和正式限值：**待锁定**。公开资料中的概念分类或 Add-in Card 资料不能直接充当 System Board 判据。 | Gen4 System Board jitter measurement pattern、pattern 编号、测试模式和进入条件：**待锁定**。 | System Board TX test point、连接器参考面、system/reference channel、embedding/de-embedding 和滤波状态：**待锁定**。 | 时钟恢复、RJ/DJ/TJ 或其他分解、BER 外推、采样和分析模板：**待锁定**。 | Gen4 System Board 的正式 CEM/PHY Test 适用关系与限值在本轮公开资料中未锁定；不能以 Add-in Card 结果替代。 |
| Add-in Card | Gen5 / 32.0 GT/s / NRZ | PCI-SIG 公开的 32 GT/s Base Tx Jitter Methodology ECN 和 CEM Transmitter Jitter Requirements ECN 明确列出：`TTX-UTJ`、`TTX-UDJDD`、`TTX-UPW-TJ`、`TTX-UPW-DJDD`。这些是公开确认的参数名称；每个参数的正式单位、限值、BER 外推口径、分解算法和报告字段：**待锁定**。不得自行把名称展开成未经同版本核实的 RJ/DJ/TJ 数值关系。 | 使用 DUT 发出的 Jitter Measurement Pattern。公开 CEM ECN 说明该 pattern 已属于 PCIe Base 5.0，不需要新增 test mode；待测 lane 使用 clock pattern，其他 lane 使用 compliance pattern。具体 pattern 编号、进入条件、lane 配置和模式切换步骤：**待锁定**。 | 在适用 CEM/PHY Test 指定的 TX test point 和参考面采集。32 GT/s Base Methodology ECN 公开说明：该方法以 32 GT/s reference CTLE 处理捕获波形，替代 S-parameter de-embedding gain filter；具体 TP、参考面、CTLE 曲线版本、带宽、滤波和实现模板：**待锁定**。 | 以适用版本的 Tx Jitter Measurement Methodology、PHY Test 算法和认可 MOI 为准。时钟恢复、TTX 参数分解、统计窗口、BER 外推、采样率、采集长度、分析模板和软件版本：**待锁定**。 | Base 5.0 Tx Jitter Measurement Methodology ECN 定义 32 GT/s 测量方法；CEM 5.0 Transmitter Jitter Requirements ECN 将参数要求扩展到 CEM；后续 Update ECR 明确 32 GT/s transmitter jitter test 对 Add-in Card 保留。三者关系必须按当前适用版本锁定，不能只引用其中一份。 |
| System Board | Gen5 / 32.0 GT/s / NRZ | 公开 CEM ECN 页面曾写明 32 GT/s transmitter jitter requirements 同时加入 System Board 和 Add-in Card；2023 年公开 Update ECR 又写明移除 32 GT/s System Board transmitter jitter test requirement、保留 Add-in Card 要求。因此，System Board 的当前参数集合和是否需要该测试：**存疑**，当前适用版本和条件：**待锁定**。不得用 Add-in Card 的四个参数直接判 System Board。 | 如果当前适用版本仍要求执行，Jitter Measurement Pattern、lane 配置和进入条件应按该版本确认；pattern 编号和进入条件：**待锁定**。如果当前版本不要求该项目，则不能凭旧 ECN自行创建测试结论。 | TX test point、参考面、系统板通道、embedding/de-embedding、CTLE、滤波和端口映射：**待锁定**。不能将 Add-in Card 的 CBB 或 TP 直接作为 System Board 的观察面。 | 时钟恢复、参数分解、BER 外推、采集配置、模板和软件版本：**待锁定**。 | 初始 CEM Transmitter Jitter Requirements ECN 与 2023 Update ECR 构成版本演进；当前 System Board 适用状态标为“存疑/待锁定”。在版本没有锁定前，不得下通过/失败结论。 |
| Add-in Card | Gen6 / 64.0 GT/s / PAM4 | PCI-SIG 公开页面确认 Gen6 为 64.0 GT/s PAM4，但本轮没有找到足以锁定正式 PAM4 TX jitter 参数集合的公开官方测试条款。PAM4 的多眼/边沿相关 jitter 参数、是否报告 RJ/DJ/TJ、参数单位、统计算法和限值：**待锁定**。禁止直接套用 Gen3–Gen5 NRZ 的单眼或单一 jitter 分解判据。 | Gen6 PAM4 jitter measurement compliance pattern、测试模式、pattern 编号、进入条件以及是否需要特定 FLIT/link mode：**待锁定**。二手资料中出现的 pattern 长度或步骤不作为本表的规范结论。 | 在适用 Gen6 CEM/PHY Test 指定的 TX test point、参考面和采集模式观察。是否应用 PAM4 专用 channel、package/reference model、embedding/de-embedding、CTLE、滤波或电平处理：**待锁定**。 | PAM4 边沿/电平选择、时钟恢复、抖动分解、BER 外推、采样配置、分析模板、软件版本和噪声处理：**待锁定**。不能把 Gen5 32 GT/s CTLE 流程默认为 Gen6 流程。 | Gen6 Base、CEM、PHY Test Specification、适用 ECN 和认可 MOI 的准确版本、参数定义和限值：**待锁定**。公开 PAM4/RLM/SNDR 页面不能自动替代 TX jitter 判据。 |
| System Board | Gen6 / 64.0 GT/s / PAM4 | Gen6 System Board 的 PAM4 TX jitter 参数集合、测试适用性、单位和限值：**待锁定**。公开 Gen6 概述只能确认 PAM4/64.0 GT/s 背景，不能直接推出 System Board 的 jitter pass/fail 项。 | Gen6 System Board PAM4 jitter measurement pattern、测试模式、pattern 编号和进入条件：**待锁定**。 | System Board TX test point、参考面、system/reference channel、embedding/de-embedding、PAM4 滤波和电平处理：**待锁定**。 | 时钟恢复、PAM4 特定分解、BER 外推、采集配置、模板和软件版本：**待锁定**。 | Gen6 System Board 的正式 CEM/PHY Test 适用关系、参数和限值在本轮公开资料中未锁定；不能移植 Add-in Card 判据，也不能将 NRZ 单眼 jitter 结论移植到本行。 |

### 2.1 表格使用限制

- 表中唯一直接写出的代际速率是公开资料确认的 8.0、16.0、32.0、64.0 GT/s。
- `TTX-UTJ`、`TTX-UDJDD`、`TTX-UPW-TJ`、`TTX-UPW-DJDD` 仅在 Gen5 32 GT/s Add-in Card 行作为 PCI-SIG 公开 ECN 的参数名称引用；名称确认不等于单位、BER、限值或算法全部确认。
- Gen3 的 DDJ/UJ/PWJ 仅作为公开 Electrical Basics 的概念分类；不能把概念幻灯片中的分类直接变成某一 DUT 形态的正式限值。
- Gen4 不能因为 8/16 GT/s 方法在 Gen5 ECN 摘要中被描述为“保持不变”，就自动继承 Gen3 的参数名称、采样设置或限值。
- Gen5 System Board 行必须保留“存疑”：历史 CEM ECN 与后续 Update ECR 的适用状态需要按当前规范版本重新锁定。
- Gen6 的 PAM4、RLM、SNDR、FEC/CRC 或 FLIT 公开资料不能自动成为 TX jitter 参数、算法或限值来源。
- 任何一行缺少本表第 4 节列出的必要证据时，只能记录为“证据不足”。

## 3. Gen5 32 GT/s 方法与 Base / CEM / PHY Test / MOI 的关系

本节只规定后续正文的来源关系，不展开操作步骤：

1. **Base 5.0 Tx Jitter Measurement Methodology ECN**
   - 文件角色：Base Specification 的 ECN。
   - 公开支持的结论：32 GT/s 使用 Jitter Measurement Pattern；以 32 GT/s reference CTLE 处理捕获波形；方法用于避免 S-parameter de-embedding gain filter 放大示波器底噪的问题；待测 lane 使用 clock pattern，其他 lane 使用 compliance pattern；8.0 GT/s 和 16.0 GT/s 的 TX jitter measurement methods 保持不变。
   - 不能从公开摘要直接填入的内容：完整参数限值、BER 数值、采样率、带宽、滤波参数、时钟恢复配置、分析模板版本、具体 TP 和所有 DUT 形态适用条件。

2. **CEM 5.0 Transmitter Jitter Requirements ECN**
   - 文件角色：CEM Specification 的 ECN。
   - 公开支持的结论：列出 `TTX-UTJ`、`TTX-UDJDD`、`TTX-UPW-TJ`、`TTX-UPW-DJDD`；规定使用 DUT 发出的 Jitter Measurement Pattern；说明该 pattern 已属于 Base 5.0，不需要新增 test mode；将 Base 要求扩展到 CEM。
   - 不能从该页面单独确定的内容：当前所有 System Board 适用状态、完整参数单位/限值、完整 PHY Test 算法、最终软件模板和当前实验室 MOI 版本。

3. **后续 Update to Transmitter Jitter Requirements at 32.0 GT/s ECR**
   - 文件角色：CEM 要求的后续更新/修订记录。
   - 公开支持的结论：32 GT/s System Board transmitter jitter test requirement 被移除，32 GT/s Add-in Card transmitter jitter test 保留。
   - 当前处理：System Board 行标为“存疑”，当前适用版本、测试项目状态和任何例外条件标为“待锁定”。

4. **PHY Test Specification**
   - 文件角色：规定测试程序、测量流程、报告和实现边界的测试规范；不与 Base/CEM 的产品要求混为一谈。
   - 后续正文必须同时记录：适用 PHY Test 版本、对应 Base/CEM/ECN、测试项目正式名称、测试对象、参数定义、分析工具/模板版本和报告字段。
   - 公开目录或概述不能替代未公开的规范正文限值。

5. **MOI / 仪器软件**
   - 文件角色：测试实施步骤、仪器设置和自动化分析的二手实施资料，除非明确被适用 PCI-SIG 项目认可，否则不能单独作为规范限值来源。
   - MOI 中出现的 pattern、采集长度、滤波、时钟恢复、软件模板和 BER 设置必须与适用 Base/CEM/PHY Test/ECN 逐项交叉核对。
   - 与官方版本冲突时保留双方记录并标“存疑”，不能选择一个方便的配置继续写。

## 4. “证据不足”触发条件

以下任一条件成立时，本项只能记录为“证据不足”，不得下 TX jitter 通过/失败结论：

1. 不能确认 DUT 是 Add-in Card 还是 System Board。
2. 不能确认代际、速率、NRZ/PAM4 调制方式或实际 TX lane。
3. 不能确认使用的 jitter measurement compliance pattern、测试模式或 pattern 身份。
4. 不能确认 pattern 的进入条件、lane 配置、状态切换和退出条件。
5. 缺少采集时长、记录长度、触发条件或采集窗口记录。
6. 缺少示波器带宽、采样率、前端滤波或等效带宽记录。
7. 缺少时钟恢复、参考时钟模式、SSC/时钟条件或 CDR 设置记录。
8. 缺少 jitter 分解算法、统计窗口、BER 外推口径或误差处理定义。
9. 缺少分析模板、软件名称、软件版本或脚本版本。
10. 不能确认采集点是适用测试项目规定的 TX test point。
11. 缺少 TX test point 编号、端口映射、lane 映射、极性或参考面。
12. 不清楚波形是否经过 channel、embedding、de-embedding、CTLE、滤波、噪声去除或其他后处理。
13. 需要通道文件时缺少 target-loss 模型、S 参数文件、文件版本、端口定义、参考阻抗、参考面或处理顺序。
14. 缺少校准、时序 deskew、通道延迟、仪器噪声或归一化处理记录。
15. 不能确认被测参数的正式名称、单位、统计定义和测试窗口。
16. 缺少适用 Base/CEM/PHY Test/ECN/MOI 的版本、条款、文件角色或限值出处。
17. 只有眼图、TIE 或 jitter 数值截图，没有原始波形、采集元数据和分析配置。
18. 将 Add-in Card 判据用于 System Board、将 NRZ jitter 判据用于 Gen6 PAM4，或将 REFCLK jitter 结果当作 TX data jitter 结果。

## 5. 不可移植项

### 5.1 NRZ 与 PAM4

- Gen3/Gen4/Gen5 的 NRZ jitter 参数名称、单眼边沿定义、时钟恢复假设和分解算法不得直接套用到 Gen6 PAM4。
- Gen6 PAM4 需要独立确认多电平边沿、电平选择、眼间关系、统计定义、BER 口径和正式参数集合。
- Gen6 公开的 PAM4、RLM、SNDR 或 FLIT/FEC/CRC 页面只能说明代际背景或其他测试对象，不能自动替代 TX jitter 判据。
- Gen6 的正式 jitter 限值、BER 数值、滤波和采样配置全部保持“待锁定”。

### 5.2 Add-in Card 与 System Board

- Add-in Card 的 CEM TX test point、参考面、breakout、channel、pattern、限值和 MOI 不能直接移植到 System Board。
- Gen5 System Board 的 32 GT/s transmitter jitter 适用状态必须按当前 ECR/规范版本锁定；历史 ECN 与后续 ECR 的差异标为“存疑”。
- 如果当前适用版本不要求 System Board 的某个 TX jitter 项目，不能凭历史资料或 Add-in Card 流程人为补建 pass/fail 结论。

### 5.3 TX data jitter 与 REFCLK jitter

- REFCLK jitter 是独立的时钟源/系统级测试对象。
- REFCLK 的参数、测试点、时钟模式和限值不进入本表的 TX data jitter 判据。
- 本文件不展开 REFCLK jitter；任何把 REFCLK 测试结果替代 TX data jitter 结果的记录都属于“证据不足”。

### 5.4 代际方法与通道处理

- Gen5 32 GT/s 的 CTLE-based 方法不能自动替代 Gen3/Gen4 的完整量测流程，也不能自动成为 Gen6 PAM4 的默认算法。
- 公开 Base ECN 说明 32 GT/s 方法替代 S-parameter de-embedding，但这不等于所有其他代际、所有 DUT 形态和所有测试项目都禁止或要求 S 参数处理。
- target loss、S 参数、embedding/de-embedding、滤波、采样率、带宽和时钟恢复必须逐测试项、逐版本确认。
- 任何跨代复用都必须保留来源、适用对象和未支持项；无法证明可复用时标为“待锁定”。

## 6. 来源与标记规则

### 6.1 公开官方来源

1. **PCI-SIG PCI Express Electrical Basics**
   - 链接：[PCIe Electrical Basics，第 20 页](https://pcisig.com/sites/default/files/files/01_02_PCIe_Electrical_Basics_FROZEN.pdf#page=20)
   - 角色：公开概念资料。
   - 支持结论：Gen3 TX jitter 的 DDJ、UJ 和 PWJ 概念关系。
   - 不支持：本专题任何 DUT 形态的正式限值、BER 数值、采样配置或当前版本完整测试程序。
   - 状态：官方公开概念来源，不作为唯一 pass/fail 判据。

2. **PCI-SIG Tx Jitter Measurement Methodology at 32.0 GT/s**
   - 链接：[Base ECN：Tx Jitter Measurement Methodology at 32.0 GT/s](https://pcisig.com/PCI%20Express/ECN/Base/TxJitterMeasurementMethodologyat32.0GTs)
   - 角色：PCIe Base Specification 5.0 的 ECN。
   - 支持结论：32 GT/s Jitter Measurement Pattern、32 GT/s reference CTLE、替代 S-parameter de-embedding gain filter、待测 lane 的 clock pattern、其他 lane 的 compliance pattern，以及 8/16 GT/s 方法保持不变。
   - 不支持：从公开摘要直接取得完整限值、BER、采样、滤波、时钟恢复、软件模板或当前每种 DUT 形态的最终适用关系。
   - 状态：官方方法来源；与 CEM ECN 和 PHY Test/MOI 交叉核对。

3. **PCI-SIG Transmitter Jitter Requirements at 32.0 GT/s**
   - 链接：[CEM ECN：Transmitter Jitter Requirements at 32.0 GT/s](https://pcisig.com/PCI%20Express/ECN/CEM/TransmitterJitterrequirementsat32.0GTs)
   - 角色：PCIe CEM Specification 5.0 的 ECN。
   - 支持结论：`TTX-UTJ`、`TTX-UDJDD`、`TTX-UPW-TJ`、`TTX-UPW-DJDD` 参数名称；Jitter Measurement Pattern；Base→CEM 的要求扩展。
   - 不支持：当前全部 System Board 状态、完整单位/限值、完整 PHY Test 流程和当前 MOI 版本。
   - 状态：官方历史要求来源；需与后续 Update ECR 交叉核对。

4. **PCI-SIG Update to Transmitter Jitter Requirements at 32.0 GT/s**
   - 链接：[CEM Update ECR](https://pcisig.com/PCI%20Express/ECN/CEM/UpdatetoTransmitterJitterrequirementsat32.0GTs)
   - 角色：CEM 要求的后续更新。
   - 支持结论：32 GT/s System Board transmitter jitter test requirement 被移除，Add-in Card 要求保留。
   - 不支持：未锁定当前采用的完整 CEM/PHY Test 版本组合、例外条件和所有报告细节。
   - 状态：官方更新来源；与初始 CEM ECN 的演进关系标为“存疑/待锁定”。

5. **PCI-SIG Specifications Library**
   - 链接：[PCI-SIG Specifications](https://pcisig.com/specifications)
   - 角色：官方规范/ECN目录。
   - 支持结论：定位 Base、CEM、PHY Test、Tx Jitter ECN、Gen6 相关 ECN 的文件角色、版本和日期。
   - 不支持：会员限制下未公开的规范正文内容。
   - 状态：官方版本定位来源；不能把目录条目当作未公开条款全文。

6. **PCI-SIG PCI Express Architecture PHY Test Specification**
   - 链接：[PHY Test Specification Revision 6.x](https://pcisig.com/specification/pci-express-architecture-phy-test-specification-revision-6x)
   - 角色：PHY 测试程序与测试方法规范。
   - 支持结论：PHY Test 是测试方法/程序类文件，覆盖 Add-in Card/System Board 等测试对象的版本化流程。
   - 不支持：公开页面没有提供本提纲所需的全部 PAM4 jitter 参数、限值、BER、采样和软件模板细节。
   - 状态：官方规范角色来源；后续正文必须带具体版本和适用 ECN。

7. **PCI-SIG PCIe 5.0 Compliance Webinar**
   - 链接：[PCI-SIG PCIe 5.0 Compliance Webinar，公开 PDF](https://pcisig.com/sites/default/files/files/PCI-SIG%20PCIe%205.0%20Compliance%20Webinar_1.25.23_FINAL.pdf#page=39)
   - 角色：官方公开培训资料，不是规范正文。
   - 支持结论：可用于辅助定位 TX jitter 测试项目、Jitter Measurement Pattern 和公开演示中的参数术语。
   - 不支持：演示截图中的任何限值、BER 数值、采样或滤波设置不直接成为规范判据。
   - 状态：官方公开二级资料；必须与 Base/CEM/PHY Test 版本交叉核对。

8. **PCI-SIG PCIe 6.0 Specification 与 FAQ**
   - 链接：[PCIe 6.0 Specification](https://pcisig.com/pci-express-6.0-specification)
   - 链接：[PCIe 6.0 FAQ：PAM4 / FLIT / FEC / CRC](https://pcisig.com/faq?field_category_value%5B%5D=pci_express_6.0&keys=PAM4)
   - 角色：官方公开代际背景资料。
   - 支持结论：64.0 GT/s、PAM4、FLIT/FEC/CRC 的代际背景。
   - 不支持：Gen6 TX jitter 参数集合、正式 jitter 方法、BER 外推口径、滤波/采样配置、DUT 形态限值。
   - 状态：官方代际背景来源；不能替代 Gen6 PHY Test/CEM jitter 条款。

9. **PCI-SIG 代际速率资料**
   - 链接：[PCIe 3.0：8.0 GT/s](https://pcisig.com/what-bit-rate-pcie-30-and-how-does-it-compare-prior-pcie-generations-pcie)
   - 链接：[PCIe 4.0：16.0 GT/s](https://pcisig.com/what-bit-rate-pcie-40-and-how-does-it-compare-prior-pcie-generations-pcie)
   - 链接：[PCIe 5.0：32.0 GT/s](https://pcisig.com/what-bit-rates-does-pcie-50-specification-support-and-how-does-it-compare-prior-pcie-generations)
   - 角色：官方速率背景资料。
   - 支持结论：本表允许直接写入的 8.0、16.0、32.0 GT/s 速率；Gen6 速率由 Gen6 Specification 页面交叉核对。
   - 不支持：任何 jitter 参数、限值、采样、滤波或测试点结论。
   - 状态：速率交叉核对来源。

### 6.2 二手来源

以下资料只用于定位后续核验点，必须在文档中标注“二手总结，非规范原文”，不得单独成为 PCI-SIG pass/fail 判据：

1. **Teledyne LeCroy PCIe 6 PAM4 Electrical Testing**
   - 链接：[PAM4 on PCIe 6 Electrical Testing](https://cdn.teledynelecroy.com/files/appnotes/pam4onpcie6-electrical-testing.pdf#page=5)
   - 用途：辅助定位 Gen6 PAM4 TX electrical/jitter 测试术语、分析步骤和工具流程。
   - 不得直接采用：pattern 长度、BER、滤波、采样、参数限值、软件默认值或任何未由官方同版本资料确认的数字。
   - 交叉核对：与 Gen6 Base/CEM/PHY Test/ECN 逐项核对；冲突标“存疑”。

2. **GRL PCIe TX MOI**
   - 链接：[GRL PCIe TX MOI](https://downloads.graniteriverlabs.com/hubfs/GRL-PCIE-TX/document/GRL-PXE-TX_MOIV1.08.97.pdf#page=54)
   - 用途：辅助定位 Add-in Card TX jitter 测试实施步骤、工具输入和报告字段。
   - 不得直接采用：MOI 示例中的限值、BER、带宽、采样、滤波、pattern、通道文件或软件模板作为通用 PCI-SIG 要求。
   - 交叉核对：与当前适用 Base/CEM/PHY Test/ECN 版本核对；冲突标“存疑”。

### 6.3 可信度和数值标记规则

- 关键速率与调制结论优先用两份以上 PCI-SIG 公开资料交叉核对。
- Gen5 32 GT/s 的方法结论至少同时核对 Base Tx Jitter Methodology ECN 和 CEM Transmitter Jitter Requirements ECN；System Board 适用性还必须核对后续 Update ECR。
- 公开培训资料、厂商 MOI、仪器手册和应用笔记必须标为“二手总结，非规范原文”。
- 所有公开来源之间的版本差异、适用对象差异或参数名称冲突标为“存疑”。
- 以下项目一律标为“待锁定”，不填经验值：
  - Gen3/Gen4/Gen5/Gen6 的 jitter 限值；
  - 各参数的 BER 外推数值和目标 BER；
  - pattern 编号、进入条件和模式切换步骤；
  - TX test point 编号、参考面、端口映射和 lane 映射；
  - 时钟恢复、CDR、SSC/参考时钟条件；
  - 抖动分解、统计窗口、BER 外推和报告算法；
  - 示波器带宽、采样率、采集长度、前端滤波和后处理滤波；
  - CTLE 配置、embedding/de-embedding 顺序；
  - target loss、S 参数文件、端口定义、参考阻抗和文件版本；
  - 分析模板、SigTest/仪器软件版本和脚本版本；
  - Gen6 PAM4 jitter 参数集合、各眼/边沿定义及其限值；
  - Gen5 System Board 的当前适用状态，直到当前版本组合被锁定。
- 证据不足时停止下结论，不用“经验值”“通常设置”或二手资料中的默认值填空。

## 7. 本小步验收提纲

后续若将本提纲扩展为正文，验收只检查结构和证据完整性：

- 对照表包含 Gen3/Gen4/Gen5 NRZ、Gen6 PAM4。
- 每个代际分别列出 Add-in Card 和 System Board；无法确认的形态明确标为“待锁定”或“存疑”，没有伪造已确认测试行。
- 每行均有：测谁、jitter 参数集合、激励、观察位置/参考面、channel/embedding/filter 状态、算法/BER 口径、判据来源。
- Gen5 32 GT/s 明确拆开 Base Methodology ECN、CEM Requirements ECN、后续 Update ECR 和 PHY Test/MOI 的角色。
- REFCLK jitter 与 TX data jitter 分开，正文不把 REFCLK 展开成另一条未授权教程。
- NRZ 到 PAM4、Add-in Card 到 System Board 的不可移植项单独列出。
- 证据不足触发条件逐条可检查，任一触发都不能给 pass/fail。
- 所有未由同版本双源官方资料核实的数值和结论都标为“待锁定”；公开资料冲突标为“存疑”。
- 不包含教程正文、仿真、治具选型、真实 DUT 认证结论或路线图第 2.4–2.6 项内容。

## 8. 明确不做

- 不写 TX Jitter 操作教程正文。
- 不做 jitter waveform、BER 或通道仿真。
- 不讨论探头、夹具、线缆、示波器选型或实验室接线。
- 不给任何真实 DUT 下 PCI-SIG 认证、通过或失败结论。
- 不展开 REFCLK jitter。
- 不推进路线图第 2.4–2.6 项。
- 不扩展路线图第 3–7 项。
- 不编辑 README，不做仓库迁移。
