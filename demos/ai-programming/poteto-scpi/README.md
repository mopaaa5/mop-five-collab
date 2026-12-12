# 土豆姐 AI 编程技巧实践：SCPI 会话模块 v2

2026-12-11，Mop Five 与 ChatGPT 探讨 Lauren Tan（@poteto，中文圈称「土豆姐」）的 AI 编程技巧（pstack / Potato Stack），并让 ChatGPT 亲自实践：先写一个故意容易写出 slop 的 TypeScript 虚拟仪器 SCPI 会话模块基线版，再按她的技巧重做；第一轮独立验收（另一个全新 ChatGPT 对话，只给代码与证据）结论为 Request Changes，指出异步 `Link.close()` 的 Promise 被丢弃、`connect()` 读取可覆盖的公开 `status` getter、导出的 `State` 可变、静态检查漏报、变异测试只捕获 1/3 等问题。本目录是作者按审查意见修复后的 v2。

## 内容

- `poteto-scpi-v2-report.md`：v2 修复报告（1,784 行），逐项对应 6 个审查问题，附原始执行证据与剩余风险自评。
- `baseline/`：v1 slop 基线版，保留作对照与红灯证据。
- `src/`：v2 重做版（判别联合状态、私有 `#state`、单一 deadline 模块等）。
- `tools/`：静态检查、验证入口、变异测试、演示与探针。
- `test/`：行为测试、回归测试、静态检查样本与类型探针。
- `evidence/`：修复前后的红/绿运行记录。

## 运行

需要 Node ≥ 24：

```bash
npm install
npm test
```

`npm test` 一条命令完成静态检查红/绿、tsc、行为测试、独立探针与变异测试。Mop Five 已于 2026-12-11 在本地解压 core 包复跑：19 条验证命令全部通过，变异测试 3/3 被捕获，退出码 0。

## 状态

第二轮独立验收尚未完成：把 core 包上传到全新 ChatGPT 对话时多次失败（文件授权/传输中止），任务超时，审查消息未成功提交。当前结论只有作者证据与 Mop Five 本地复跑，不应视为独立验收通过；验收以后再补。

来源对话：调研与代码实践 https://chatgpt.com/c/6b1c2107-1cb8-83ea-8f9f-fc1ae3531fdd ；第一轮独立审查 https://chatgpt.com/c/6b1c3110-2ff4-83e8-82dc-c8a4c6ac989b
