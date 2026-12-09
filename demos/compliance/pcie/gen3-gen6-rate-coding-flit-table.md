# PCIe Gen3–Gen6 速率、调制与编码/FLIT 对照表

> 本文件是 PCIe 一致性测试路线图第 2 项内部小步 2.1 的一页对照表与来源注记。它只固定代际速率、信号调制、编码/FLIT 关系及 TX 量测关注点，不展开完整教程正文，不给出具体产品通过/失败结论，也不填未经核实的限值表。

## 对照表

| 代际 | 最高数据速率 | 调制 | 编码或传输模式 | TX 量测相关要点 |
|---|---:|---|---|---|
| **Gen3** | **8.0 GT/s** | **NRZ** | **128b/130b** | 作为后续 NRZ TX 量测的起点。关注单眼信号质量、TX 抖动、预设/均衡和规定测试通道。眼高、眼宽、抖动参数集合、测试码型和限值仍需按具体 DUT 形态与规范版本锁定。 |
| **Gen4** | **16.0 GT/s** | **NRZ** | **128b/130b** | 延续 NRZ 与 128b/130b 体系。TX 量测继续围绕信号质量、抖动、均衡和通道模型展开，具体测试定义、算法、参考面和限值不能从 Gen3 行直接推定。 |
| **Gen5** | **32.0 GT/s** | **NRZ** | **128b/130b** | 仍是 NRZ 单眼量测体系。当前路线图已单独完成 Gen5 CEM 插卡 P7 预设判读案例，后续 TX 主线关注 preset fitting、TX jitter、signal quality 与测试通道的版本化关系。具体限值、模板和 MOI 适用关系按测试项目继续锁定。 |
| **Gen6** | **64.0 GT/s** | **PAM4** | **FLIT mode**；64 GT/s 下要求使用固定尺寸 FLIT。PCI-SIG 公开资料说明 FLIT mode 也可用于较低链路速率，因此代际名称与实际协商模式需要分开记录。 | TX 量测从 NRZ 单眼扩展到 PAM4 多眼和多电平质量，同时要跟踪 Gen6 的抖动、SNDR、RLM、preset 和通道方法。FLIT 使用 **256-Byte** 固定尺寸，并与低延迟 **FEC**、强 **CRC** 配合处理 PAM4 带来的误码压力。PAM4 各眼的正式量测定义、指标集合、算法和限值仍待锁定。 |

## 读表时的边界

- 表中的速率是各代际的最高速率工作点，不表示设备只能运行在该速率。
- Gen3、Gen4、Gen5 的 128b/130b 是这些代际最高速率工作点的编码关系。
- FLIT mode 不能简单理解成一个与 128b/130b 完全同层级的替换字符串。它同时涉及固定尺寸的流控单元、PAM4 传输、FEC、CRC 和链路级处理。实际记录应分别写明代际、协商速率和是否进入 FLIT mode。
- Gen6 的 256-Byte FLIT、FEC 和 CRC 关系属于本表已经由公开 PCI-SIG 资料确认的架构结论。具体 FLIT 字段、纠错范围、重试细节和测试判据留给后续协议与链路项目。
- Gen6 的多眼、电平质量、SNDR、RLM 等是后续 TX 量测地图的关注方向。正式测量定义、算法、模板和限值没有在本小步锁定。

## 来源注记

| 表中结论 | 公开来源与交叉核对 |
|---|---|
| Gen3 为 8.0 GT/s、NRZ、128b/130b | PCI-SIG 的 Gen3 说明页给出 8.0 GT/s，PCI-SIG 的 Gen3 FAQ 明确 Gen3 移除 8b/10b 并采用 128b/130b。官方 Cabling Webinar 的代际表再次列出 8.0 GT/s、128b/130b、NRZ。 |
| Gen4 为 16.0 GT/s、NRZ、128b/130b | PCI-SIG 的 Gen4 说明页给出 16.0 GT/s，官方 Cabling Webinar 的代际表列出 16.0 GT/s、128b/130b、NRZ。 |
| Gen5 为 32.0 GT/s、NRZ、128b/130b | PCI-SIG 的 Gen5 FAQ/说明页给出 32.0 GT/s，PCI-SIG 的 Gen5 合规问答说明 32 GT/s 合规码型采用 128b/130b，官方 Cabling Webinar 的代际表列出 32.0 GT/s、128b/130b、NRZ。 |
| Gen6 为 64.0 GT/s、PAM4 | PCI-SIG 的 PCIe 6.0 Specification 页面和 PCIe 6.0 FAQ 都明确给出 64.0 GT/s 与 PAM4，官方 Cabling Webinar 的代际表也列出 64.0 GT/s、PAM4。 |
| Gen6 使用 FLIT mode，64 GT/s 下必须使用，FLIT 为 256 Byte | PCI-SIG 的 “What is Flit Mode” 页面明确说明 256-Byte Flit，并说明 64.0 GT/s PAM4 要求 FLIT mode，同时指出 FLIT mode 可支持其他链路速率。PCI-SIG PCIe 6.0 FAQ 对 256-Byte Flit 作独立说明。 |
| Gen6 中 FEC 与 CRC 配合使用 | PCI-SIG 的 PCIe 6.0 Specification 页面、FEC 说明页和 Error Detection and Correction Q&A 都说明 PAM4 误码压力由低延迟 FEC 与 CRC 配合处理。 |

### 公开来源链接

1. [PCI-SIG PCIe 3.0：What is PCI Express 3.0?](https://pcisig.com/what-bit-rate-pcie-30-and-how-does-it-compare-prior-pcie-generations)
2. [PCI-SIG PCIe 3.0 FAQ：128b/130b 与 8.0 GT/s](https://pcisig.com/faq?field_category_value%255B%5D=pci_express_3.0&keys=)
3. [PCI-SIG PCIe 4.0：What is the bit rate for PCIe 4.0?](https://pcisig.com/what-bit-rate-pcie-40-specification-and-how-does-it-compare-prior-pcie-generations)
4. [PCI-SIG PCIe 5.0：What bit rates does PCIe 5.0 support?](https://pcisig.com/what-bit-rates-does-pcie-50-specification-support-and-how-does-it-compare-prior-pcie-generations)
5. [PCI-SIG PCIe 5.0 Protocol and Electrical Compliance Testing Q&A](https://pcisig.com/blog/pcie%C2%AE-50-protocol-and-electrical-compliance-testing-deep-dive-webinar-qa)
6. [PCI-SIG Cabling Webinar，速率、编码与调制表，第 4 页](https://pcisig.com/sites/default/files/2026-01/PCI-SIG%20Cabling%20Webinar_FINAL.pdf#page=4)
7. [PCI-SIG PCIe 6.0 Specification](https://pcisig.com/pci-express-6.0-specification)
8. [PCI-SIG PCIe 6.0 FAQ：PAM4、FLIT、FEC 与 CRC](https://pcisig.com/faq?field_category_value%5B%5D=pci_express_6.0&keys=PAM4)
9. [PCI-SIG：What is Flit Mode?](https://pcisig.com/what-flit-mode-and-why-did-pci-sig-move-unit-data-exchange)
10. [PCI-SIG：What is Forward Error Correction and how is it used in PCIe 6.0?](https://pcisig.com/what-forward-error-correction-fec-and-how-it-utilized-pcie-60-specification)
11. [PCI-SIG PCIe 6.0 FEC Q&A](https://pcisig.com/blog/pcie%C2%AE-60-specification-webinar-qa-error-detection-and-correction-fec)

## 未锁定和存疑项

**待锁定：**

- 四代具体 TX 眼图定义、眼高/眼宽测量条件、统计口径和算法版本。
- Gen3/Gen4/Gen5 的具体抖动参数、BER 外推口径和限值。
- Gen6 PAM4 各眼的正式测量定义、SNDR、RLM、抖动和电平质量算法及限值。
- 各代 TX compliance pattern、preset 状态和进入测试模式的方法。
- preset 系数定义、容差、分析模板以及 Gen6 专属 preset 方法。
- breakout、package、reference/system、ISI channel 的版本化定义和 embedding/de-embedding 顺序。
- target loss、S 参数文件、参考面和具体测试通道参数。
- FLIT 字段分配、FEC 纠错范围、CRC 字段和链路级重试的正式测试判据。

**存疑：**

- 本表目前没有发现公开来源之间对四代基本速率、NRZ/PAM4 或 128b/130b/FLIT 关系的直接冲突，因此没有把具体表格行标为“存疑”。
