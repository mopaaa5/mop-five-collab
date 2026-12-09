# Gen5 CEM 插卡 TX P7 预设输出判读

> 本文是 PCIe 一致性测试长期专题的第一项短教程，只讨论问题一：发送器是否正确输出被测的 P7 预设。本文不判断 P7 在某条具体信道上能打开多大的眼。

## 0. 结论边界与资料等级

本项要回答：

**在规定的 PCIe 5.0 CEM 插卡 TX 预设测试条件下，DUT 输出的 P7 TX 均衡特征是否落在 P7 的标称要求及适用容差内？**

必须区分三件事：

- **预设选择/请求**：测试条件要求 DUT 输出哪个预设，或合规测试流程使 DUT 依次输出哪些预设。
- **预设实际输出**：从 DUT TX 波形提取的预冲、去加重或拟合 TX FIR 系数等量测结果。
- **信道后的眼图**：信号经过指定信道及接收端均衡后的眼开度，属于另一测试问题，不作为本项 P7 预设正确性的替代判据。

资料标记：

- **公开官方资料**：PCI-SIG 发布的公开培训材料或公开测试指南。
- **二手总结，非原文**：芯片厂商、仪器厂商或其他公开技术资料对规范要求的转述；可作交叉核对，不能冒充 PCI-SIG 规范原文。
- **待锁定**：公开资料不足以无歧义确定，或不同资料的系数定义/归一化不一致。
- **证据不足**：现有记录无法支持通过或失败结论。

PCI-SIG Base、CEM、PHY Test Specification 的受限规范原文不在本文中转载，也不尝试绕过会员访问。正式认证应使用实验室有权访问的适用版本规范和 PCI-SIG 认可的测试流程。

## 1. P7 是什么

PCIe Gen5 以 32 GT/s 运行时采用 NRZ。TX 预设是发送端三抽头 FFE/FIR 均衡器的离散预定义配置之一。P7 不是“眼图等级”，也不是接收端均衡档位；它是一个发送端 TX 均衡预设编号。

### 1.1 P7 可公开交叉核对的标称量

公开的 TI PCIe Gen5 应用说明列出 P7 的 PCIe TX preset limits：

| P7 参数 | 标称值 | 容差 | 资料状态 |
| --- | ---: | ---: | --- |
| Pre-shoot（预冲） | +3.5 dB | ±1.0 dB | 二手总结，非原文；TI Gen5 应用说明 |
| De-emphasis（去加重/后游标相对主游标） | −6.0 dB | ±1.5 dB | 二手总结，非原文；TI Gen5 应用说明 |

TI 的 Gen5 应用说明表 2-2 直接将这两个数值标为 PCIe Preset Limits，并给出一组 redriver 后的典型实测值（P7：pre-shoot 3.43 dB、post-shoot −5.36 dB）。这组 redriver 实测值只是器件应用示例，不是待测插卡的通过门限。[TI：How to Tune TI PCIe Gen5 Redrivers，表 2-2](https://www.ti.com/lit/pdf/snla433)

独立交叉核对：

- Teledyne LeCroy 的 PCIe 3.0 技术培训表列出 P7：pre-shoot 3.5 ±1 dB、de-emphasis −6.0 ±1.5 dB，并说明 TX 使用三抽头预设形成 pre-shoot 和 de-emphasis。**二手总结，非原文**；资料年代为 Gen3，不能单独作为 Gen5 测试规范依据。[Teledyne LeCroy：PCI Express 3.0 Characterization, Compliance, and Debug，相关预设表](https://cdn.teledynelecroy.com/files/whitepapers/designcon2013_slides_pcie_gen3_seminar.pdf)
- NXP 的 PCIe 认证应用说明也列出 P7：3.5 ±1 dB / −6.0 ±1.5 dB，但该表对应其 PCIe 1.1/2.0/3.0 测试设置。**二手总结，非原文**；仅作数值交叉核对，不将其版本外推为 Gen5 原文。[NXP AN12444：PCIe Certification Guide for i.MX8 Series](https://www.nxp.com.cn/docs/en/application-note/AN12444.pdf)

因此，本教程可把 **3.5 ±1.0 dB** 与 **−6.0 ±1.5 dB** 作为有多个公开二手来源支持的 P7 参考标称量；但正式判定仍须回到实验室适用版本的 PCIe 5.0 PHY Test Specification、对应 MOI 和 SigTest 版本。本文不声称上述公开二手资料等同于规范原文。

### 1.2 系数/比值关系：哪些能写，哪些待锁定

P7 属于三抽头 TX FIR。常见公开系数表以归一化三抽头表示，并将 P7 写成：

- 前游标系数 C−1：约 −0.100
- 主游标系数 C0：约 0.700
- 后游标系数 C+1：约 −0.200

**二手总结，非原文；待锁定为 Gen5 规范系数映射。** 例如公开的二手 preset 表将 P7 列为 C−1 = −0.100、C+1 = −0.200，并按归一化关系给出主游标；但公开厂商 IP 文档也存在以整数 FS 代码表示的系数表，其符号、游标编号、FS/LF 定义和归一化方式不完全相同。不能把不同实现的整数代码直接当作规范通用系数。

可核对的二手资料包括：

- Teledyne LeCroy 公开培训：P7 的三抽头系数列为 C−1 = −0.100、C+1 = −0.200；同页列出 P7 的 pre-shoot/de-emphasis 数值。[Teledyne LeCroy 培训 PDF](https://download.tek.com/document/13.pdf)
- Intel/Altera PCIe IP 的 preset mapping 文档列有器件/IP 相关的 FS 系数编码；它说明了系数代码依赖具体 IP/FS 配置，不能不加转换地视为通用规范比值。[Intel/Altera：Preset Mappings](https://docs.altera.com/r/docs/683501/26.1.1/r-tile-avalon-streaming-ip-for-pci-express-user-guide/preset-mappings)

**本教程的数值处理规则：**预冲和去加重可作为公开交叉核对的参考标称量；三抽头系数的规范精确定义、系数顺序、符号约定、FS/LF 归一化及其容差，在拿到适用版本的规范/认可 MOI 前一律标为“待锁定”，不据此独立判定通过。

## 2. 激励条件：如何让插卡输出 P7

### 2.1 本项采用 CEM 合规预设测试路径，不伪造单独的协议 P7 请求

PCI-SIG 公开 Gen5 合规培训将 Transmitter Preset Test 描述为：对每个 TX equalization preset 采集波形，再交给 SigTest；SigTest 将每个波形的 pre-shoot/de-emphasis 与 P4（0 dB/0 dB）基准比较。[PCI-SIG：PCI Express 5.0 Compliance Testing，预设测试与方法说明](https://pcisig.com/sites/default/files/files/PCI-SIG%20PCIe%205.0%20Compliance%20Webinar_1.25.23_FINAL.pdf)

公开的 GRL PCIe 5.0 TX 测试 MOI 对 Add-In Card 的流程进一步说明：

1. DUT 安装在 PCIe Gen5 CBB（CBB5）的 CEM 插槽。
2. CBB 上开启 −0.5% down-spread SSC。
3. 示波器配置为 32 GT/s、33 GHz 带宽、采样率至少 128 GS/s，且该 preset 测试采集设置为 No embedding。
4. 通过 DUT/CBB 的 compliance toggle 流程，使 DUT 输出合规测试信号，并采集 P0–P10 各预设波形。
5. 保存各预设波形，随后交给 SigTest Phoenix 的 PCIe 5.0 PresetTestAC 分析流程。

来源：GRL-PXE-TX User Guide/MOI Rev 1.1，§4.2.2、§7.4（Add-In Card Tx Preset Test）。**二手测试实施指南，非 PCI-SIG 规范原文；公开文档标注其基于 PCI-SIG 认可 MOI。**[GRL-PXE-TX User Guide/MOI PDF](https://downloads.graniteriverlabs.com/hubfs/GRL-PCIE-TX/document/GRL-PXE-TX_UserGuide_PCI-SIG.pdf)

关键边界：

- 上述公开 CEM 预设测试流程是通过合规 toggle 采集 P0–P10，不应写成“测试仪通过链路训练协议单独发出一个 P7 请求”。
- 如果另一个测试场景确实通过链路均衡协议向 DUT 请求 P7，那是链路训练/预设响应测试；它需要同时观察协议请求与物理输出变化，不能把它与本教程的 CEM TX Preset Test 混称。
- 本教程以 CEM 合规测试流程中采集到的 P7 波形为被判对象。测试记录必须能确认波形文件确实对应 P7，而不能只凭操作者口述或文件名推断。

### 2.2 必须记录的测试前提

| 条件 | 本教程要求 |
| --- | --- |
| DUT 类型 | PCIe Gen5 CEM Add-In Card（插卡），不是 System Board。 |
| 速率/信号 | 32 GT/s，NRZ。 |
| 测试夹具 | PCI-SIG Gen5 CBB/CBB5，插卡安装于指定 CEM 插槽。 |
| 合规模式 | 按该插卡及 CBB5 的合规 toggle 操作进入规定的 TX 合规测试状态；具体开关/控制器实现依夹具和 DUT MOI，不自行猜测。 |
| SSC | GRL 公开 Add-In Card MOI 指定 CBB 开启 −0.5% down-spread SSC；执行时须核对所采用的 MOI 版本。 |
| Lane | 记录实际采集的 lane；公开 GRL 示例流程为 Lane 0。未测 lane 按测试夹具/MOI 要求正确终端。 |
| 预设覆盖 | 测试流程采集 P0–P10；本教程从该批数据中抽出 P4 与 P7 作为 P7 判读所需的对照。 |
| 参考波形 | P4 为 no-equalization（0 dB/0 dB）参考；P4 与 P7 必须来自相同 DUT、lane、速率、测试路径和可比采集条件。 |

**不确定项：**不同 DUT 的合规模式进入方法、CBB 控制方式和固件/strap 前提可能不同。没有对应 DUT 用户手册或适用 MOI 时，不能声称某个通用按键、寄存器或协议包一定能让该插卡进入合规状态；应标为“待确认”，不能猜。

## 3. 观察位置与量测

### 3.1 观察位置

观察的是 **DUT TX 在 CBB5 TX 测试输出端的差分波形**，而不是经过某条系统信道后接收端的眼图。

典型连接关系：

```text
                    ┌──────────────────────┐
                    │ PCIe Gen5 CEM 插卡   │
                    │ DUT                  │
                    └──────────┬───────────┘
                               │ CEM Connector
                    ┌──────────▼───────────┐
                    │ PCI-SIG Gen5 CBB5    │
                    │                      │
                    │ TX Lane X + ─────────┼──── Scope CH1
                    │ TX Lane X - ─────────┼──── Scope CH3
                    │                      │
                    │ RX / Compliance      │◄── Compliance Toggle
                    │ control path         │    (按夹具/MOI)
                    └──────────────────────┘

        Scope：差分波形采集 → 保存 P4/P7 waveform
              → SigTest Phoenix / PCIe 5.0 PresetTestAC
```

接线说明：GRL 公开指南的插卡接线示例将 CBB 的 Tx+ 接示波器 Channel 1、Tx− 接 Channel 3；CBB Rx 端连接合规控制器输出。控制器可选，亦可按 MOI 使用其他合规 toggle 方式。[GRL MOI §4.2.2](https://downloads.graniteriverlabs.com/hubfs/GRL-PCIE-TX/document/GRL-PXE-TX_UserGuide_PCI-SIG.pdf)

### 3.2 仪器与采集设置

GRL 公开的 Gen5 插卡 TX 预设测试 MOI 给出的典型设置：

| 项目 | 公开指南中的设置 | 适用说明 |
| --- | --- | --- |
| 仪器 | 高带宽实时示波器 | 必须支持所用 MOI 和 SigTest 的采集要求 |
| 模拟带宽 | ≥33 GHz | Gen5 32 GT/s 预设测试示例 |
| 采样率 | ≥128 GS/s | 指南允许 2× interpolation 的具体说明应按仪器/MOI 核实 |
| Embedding | No embedding | GRL §7.4 预设采集步骤 |
| 输入 | TX 差分输出，分别接示波器通道 | 按 CBB5 接线图和通道 deskew/校准要求执行 |
| 分析 | SigTest Phoenix，PCIe → 5_0 → PresetTestAC，Template = No_CTLE | 具体软件版本须记录；不能把任意版本结果视为自动等效 |

以上设置来自公开 GRL 实施指南，属于**二手测试实施资料，非规范原文**。具体测试必须按适用版本的 PCI-SIG PHY Test MOI 和仪器厂商认可配置执行。

### 3.3 实际读的是什么量

本项的实际测量对象是 **TX 预设均衡特征**，不是 eye height / eye width：

- P7 的 pre-shoot（dB）。
- P7 的 de-emphasis / post-cursor 相对主游标的量（dB）。
- SigTest 按 PCIe 5.0 AC preset 测试方法从采集波形提取并报告的 preset 结果/判定。
- 如分析流程提供三抽头拟合系数，可将其作为辅助证据，但系数定义、符号、归一化必须与所用测试规范及软件模板一致。

PCI-SIG 公开培训对 32 GT/s 的方法说明是：先采集 no-equalization P4 波形作为 baseline；从 P4 与待测波形分别提取 step response；再求使两个 step response 均方误差最小的 TX equalization coefficients。公开培训也说明 SigTest 对每个 preset 波形计算 pre-shoot/de-emphasis，并与 P4（0 dB/0 dB）作比较。[PCI-SIG Gen5 Compliance Webinar，预设测试方法页](https://pcisig.com/sites/default/files/files/PCI-SIG%20PCIe%205.0%20Compliance%20Webinar_1.25.23_FINAL.pdf)

注意：P4 在这里是 TX 均衡测量基准，不是“把 P7 经过某条信道后眼图打开”的参考眼图，也不能用 P4 的眼图大小直接推算 P7 是否正确。

## 4. 判读步骤：从测试条件到 P7 结论

1. **确认 DUT 与测试配置。**确认这是 Gen5 CEM 插卡 TX 测试；记录 DUT、CBB5、lane、32 GT/s、SSC、合规 toggle 方法、示波器和 SigTest 版本。
2. **确认合规测试状态。**按 DUT/CBB5 对应的公开 MOI 进入 TX 合规测试状态。若设备未输出预期合规码型，停止判读；不能把任意活动链路波形当作合规预设波形。
3. **采集 P4 基准。**从同一 lane、同一测试输出路径采集 P4 波形，确认它确为 P4 no-equalization 基准。记录文件名、采集条件和波形完整性。
4. **采集 P7 波形。**从同一 DUT、lane 和可比设置下获取 P7 波形。若测试流程采集 P0–P10，核对预设序号与波形文件/测试记录的对应关系。
5. **验证输入数据与分析配置。**检查波形是否削顶、通道映射是否正确、采样/带宽是否满足 MOI；SigTest 选择 PCIe 5.0 PresetTestAC 与规定模板（公开 GRL 指南示例为 No_CTLE）。不满足条件则判“证据不足”，不强行运行后解释结果。
6. **执行预设分析。**用 SigTest 按 PCIe 5.0 AC preset 方法从 P4 和 P7 波形提取阶跃响应并拟合/计算 TX EQ 预设量；保留原始波形、软件版本、模板、分析报告和日志。
7. **核对 P7 标称量与容差。**将 P7 的 pre-shoot、de-emphasis 等报告字段，与适用版本的 P7 规范限值逐项比较。公开二手来源可用于核对 P7 参考数值：pre-shoot 3.5 ±1.0 dB，de-emphasis −6.0 ±1.5 dB；正式判定必须核实当前实验室使用的 PCIe 5.0 PHY Test Specification/MOI 与 SigTest 对应版本。
8. **给出受限结论。**
   - **输出正确（本项通过）**：测试条件有效、P4/P7 波形身份和可比性成立，适用分析流程有效，且所有要求的 P7 量测字段均落在适用限值内。
   - **输出不正确（本项失败）**：测试条件与证据有效，但至少一个规范要求的 P7 量测字段超出适用限值。
   - **证据不足**：缺少 P4 基准、P7 身份无法确认、采集条件不满足、SigTest 版本/模板不匹配、规范限值来源未锁定，或关键报告字段缺失。
9. **保留可复核证据。**归档 P4/P7 原始波形、测试设置、lane、DUT 标识、SigTest 版本和模板、报告及规范版本。结论必须能由第三方从这些记录复算/复核。

## 5. 常见误判

| 误判 | 为什么错 | 正确做法 |
| --- | --- | --- |
| “P7 眼图比其他 preset 更大，所以 P7 输出正确。” | 眼图大小取决于信道、接收端均衡、参考面和测量条件；这回答的是问题二，不是 P7 本身的输出是否符合标称。 | 本项分析 CBB5 TX 输出波形的 P7 预设量，按对应规范限值判读。 |
| “对端接受了 P7 均衡请求，所以 TX 已正确输出 P7。” | 请求/接受是链路训练协议层面的事件，不等于实测模拟输出已满足 P7 电气要求。 | 需要波形采集和预设量测报告；协议记录只能证明请求/响应过程。 |
| “我在链路训练里看到 P7 字段，因此可替代 CEM Preset Test。” | 链路训练预设响应测试与 CEM TX 预设电气测试的测试条件、激励和判据不同。 | 本教程只按 CEM compliance toggle + P0–P10 波形采集 + SigTest PresetTestAC 流程判读。 |
| “只看 P7 的单份波形，不需要 P4。” | Gen5 32 GT/s AC preset 方法以 P4 no-equalization 波形为 baseline 进行 step-response fitting。 | 缺少同条件 P4 时标为证据不足，不自行补造基准。 |
| “示波器测得的 pre-shoot/de-emphasis 数字看起来接近就算过。” | 测量算法、波形处理、模板、限值版本均影响结果；肉眼估算不等于认可测试流程。 | 用适用版本的 MOI 和 SigTest 流程，保留软件报告和原始波形。 |
| “把链路均衡训练中的 preset 请求值当作实测 preset。” | 请求值是协议控制信息；实测预设量来自发送波形。 | 请求记录和 TX 电气测量分栏记录，二者不可互相替代。 |

## 6. 本教程的验收记录模板

| 字段 | 记录 |
| --- | --- |
| DUT 型号/版本/序列标识 | 待填写 |
| DUT 类型 | Gen5 CEM Add-In Card |
| 速率/编码 | 32 GT/s / NRZ |
| CBB/CBB5 版本 | 待填写 |
| Lane | 待填写 |
| SSC | 按适用 MOI 记录；GRL 示例为 −0.5% down-spread |
| 合规模式进入方法 | 待填写，不得猜测 |
| 示波器型号/带宽/采样率 | 待填写 |
| P4 波形文件 | 待填写 |
| P7 波形文件 | 待填写 |
| SigTest Phoenix 版本/模板 | 待填写 |
| P7 pre-shoot 实测值/限值 | 待填写 |
| P7 de-emphasis 实测值/限值 | 待填写 |
| 系数拟合结果及定义 | 待填写；定义未核实则标“待锁定” |
| 规范/MOI 版本 | 待填写 |
| 结论 | 输出正确 / 输出不正确 / 证据不足 |
| 证据与偏差说明 | 待填写 |

## 7. 本轮明确不做

- 不做 TX preset / 眼图交互演示。
- 不做 RX 压力眼校准。
- 不做 LTSSM 或链路训练回放。
- 不做配置空间/BAR。
- 不做事务层或链路层回放。
- 不做 Gen5 NRZ 与 Gen6 PAM4 眼图对比。
- 不据此判断某条实际信道上的眼图裕量，也不作真实产品 PCI-SIG 认证结论。

## 8. 公开资料与来源说明

1. **PCI-SIG，PCI Express 5.0 Compliance Testing（公开培训材料，官方公开资料）**：预设测试说明、P4 no-equalization baseline、32 GT/s step-response fitting 方法，以及 SigTest 的 preset 分析思路。[PDF](https://pcisig.com/sites/default/files/files/PCI-SIG%20PCIe%205.0%20Compliance%20Webinar_1.25.23_FINAL.pdf)
2. **GRL，GRL-PXE-TX User Guide/MOI Rev 1.1（公开二手测试实施指南，非规范原文）**：§4.2.2 插卡 CBB5 接线；§7.4 插卡 TX preset 测试、SSC、示波器设置、P0–P10 采集和 SigTest PresetTestAC 流程。[PDF](https://downloads.graniteriverlabs.com/hubfs/GRL-PCIE-TX/document/GRL-PXE-TX_UserGuide_PCI-SIG.pdf)
3. **Texas Instruments，How to Tune TI PCIe Gen5 Redrivers，SNLA433（厂商应用说明，二手总结，非原文）**：表 2-2 列出 PCIe Gen5 P7 的 pre-shoot 3.5 ±1.0 dB 与 de-emphasis −6.0 ±1.5 dB。[PDF](https://www.ti.com/lit/pdf/snla433)
4. **Teledyne LeCroy，PCI Express 3.0 Characterization, Compliance, and Debug（厂商公开培训，二手总结，非原文）**：说明三抽头 TX FIR 预设机制及 P7 的预冲、去加重和系数示例；年代为 Gen3，仅作交叉核对。[PDF](https://cdn.teledynelecroy.com/files/whitepapers/designcon2013_slides_pcie_gen3_seminar.pdf)
5. **NXP，AN12444 PCIe Certification Guide for i.MX8 Series（厂商应用说明，二手总结，非原文）**：P7 的预冲/去加重数值交叉核对；该表为 Gen1/2/3 测试设置，不作为 Gen5 规范来源。[PDF](https://www.nxp.com.cn/docs/en/application-note/AN12444.pdf)
6. **Intel/Altera，Preset Mappings（厂商 IP 文档，二手资料，非原文）**：说明具体 IP 采用的 FS 系数编码；用于提示系数编码依赖定义和实现，不作为通用规范系数表。[文档](https://docs.altera.com/r/docs/683501/26.1.1/r-tile-avalon-streaming-ip-for-pci-express-user-guide/preset-mappings)

**规范访问边界：**PCIe Base Specification、CEM Specification 和 PHY Test Specification 的受限原文以 PCI-SIG 正式发布、实验室有权访问的适用版本为准。本文不复制受限规范内容；公开资料无法确认的条款、系数映射或容差一律标为“待锁定/证据不足”。
