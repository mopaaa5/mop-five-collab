# SCPI 会话 v2 修复报告

**原审查决定为 Request Changes。本轮已完成修复并自验，交回独立复审。**

最严重的两个缺陷均复现。原来，关闭还没完成，会话就变回 idle，异步拒绝逃到了进程。另一个缺陷允许外部伪造“空闲”读数，骗过连接许可。v2 把两条清理路径合到同一个等待点，把所有操作的许可判断收回私有状态。10 个隔离 P1 反例从 0/10 到 10/10。三项原变异均由行为测试捕获。

**兼容性变更**　`Link.close()` 和 `Session.close()` 统一返回 `Promise<void>`，调用者必须等待或向上返回这个 Promise。TS 驱动需将同步 close 迁移到异步签名。内部 State 不再导出，外部可使用 Status 和只读属性 `session.status`。每次连接须取得一个新链路。公开调用顺序由运行时检查。

## 快速复审

在任一压缩包的解压根目录执行下列命令。实测 Node v24.24.0、npm 11.21.3，项目要求 Node 24 或以上。压缩包内含 TypeScript 5.9.3 编译与检查所需子集和许可文件。无需联网、安装依赖、读取作者报告或访问仪器。运行变异测试需要项目目录可写。

```sh
npm test
```

| 复审项目 | v1 观测 | v2 观测 | 证据 |
|---|---|---|---|
| P1-01 主动关闭与失败清理 | 两个原探针均 exit 1 | 错误可捕获，两个原探针均 exit 0 | A、B、K、L |
| P1-02 连接判断 | 重复连接成功，开 2 关 1 | 第二次拒绝，没有第二次识别，开 1 关 1 | A、B、C、K |
| 类型与状态 | retag 可写，允许同步关闭，类型探针 12/17 | 内部只读联合、私有状态，探针 17/17 | D、K |
| 链路所有权 | 外部改配置，读回 777，外部触发会造成两次 TX | 内置及受控交接句柄撤销旧权限，读回 1000，只有一次 TX | E、J、K |
| 静态检查 | 原审查中的六类漏报和一个同名误报 | 20 组符合预期，其中 16 组拒绝、4 组通过 | A、F、G、I、K |
| 变异 | 原测试捕获 1/3 | 相同变异捕获 3/3，三者都能通过 tsc 和静态检查 | A、H、K |
| core 入口 | 缺失 tools/verify.mjs，npm test exit 1 | 两个包分别空缓存、离线解压实跑，均 exit 0 | A、K、L |

**证据口径**　`baseline/session.ts` 是最早故意写坏的教学样本。此轮真正的修复起点是审查附件中的 v1 `src/`。两者分开验证。附件清单的 10 个 SHA-256 逐项匹配，原始 `node audit/run.mjs` 复跑 34 条命令，没有偏离记录。该复现器返回 0 只表示它复现了问题。下文的 1 或 2 可能是预期的拒绝、编译失败或变异被识别。只有总入口在核对完退出码和具体故障后才会返回 0。

---

## 1　P1-01　两条清理路径必须等到关闭完成

**复现。** 附件的 async-close.ts、async-cleanup.ts 原样移到 v2/test，分别在旧版与新版运行。旧版先报告已空闲或只交给调用者 SEND_FAILED，随后 Node 因未处理的 ASYNC_CLOSE_FAILED 退出 1。两个旧探针中，主动关闭的 catch 会打印错误栈，因此新版出现 caught close 的栈是捕获到的错误输出。是否泄漏还要看进程退出码及独立断言。

**根因。** v1 将 `close` 写为 `(): void`。TypeScript 允许一个返回值会被丢弃的回调匹配这种签名，异步函数能混进来。旧代码的 try/catch 只能接住同步抛错，finally 也在关闭真正完成之前执行。

**结构修复。** `src/session.ts` 定义唯一关闭契约。主动关闭和 `#run` 的失败路径共同调用 `#release`。等待期间保持 busy，释放结束才在 finally 进入 idle。不会先放行另一条连接再等待旧连接清理。与关闭有关的行为都在公开接口上测试。

```ts
async #release(link: Link | undefined): Promise<void> {
  try {
    await link?.close()
  } finally {
    this.#state = { tag: 'idle' }
  }
}
```

| 情况 | 调用者得到的结果 |
|---|---|
| 主动关闭成功或空闲时重复关闭 | Promise 正常完成，空闲时无重复释放 |
| 主动关闭失败 | 拒绝并保留原始关闭错误对象 |
| 命令失败、清理成功 | 拒绝并保留原始命令错误对象 |
| 命令失败、清理也失败 | AggregateError，errors[0] 是命令错误，errors[1] 是关闭错误 |
| 清理未完成 | 再连接拒绝 NEED_IDLE，再关闭拒绝 BUSY，无额外 I/O |
| 超时且清理失败 | TIMEOUT 与 CLOSE_FAILED 均保留。测试还核对 TIMEOUT 对象与 signal.reason 相同 |

**修复后。** 同一对附件探针由 exit 1 变为 exit 0。额外的六项延迟完成与拒绝测试覆盖主动关闭、识别失败和读失败，每项单独启动 `--unhandled-rejections=strict` 子进程。独立测试检查错误对象身份、顺序、调用次数、关闭等待期与后续重连。没有注册吞异常的进程级监听器。另有超时叠加关闭失败的用例。

**边界。** 若驱动自己的关闭 Promise 永不结算，当前策略是继续保持 busy。没有设置第二条“超时后假定已经关好”的路径。idle 表示会话已放弃该链路，驱动报告关闭失败时无法据此推断物理设备已释放。调用者若丢弃 Session.close() 返回的拒绝仍需承担后果。

## 2　P1-02　外部可见状态不参与准入决策

**复现。** 旧版 connect 读取 this.status，既可被子类 getter 覆盖，也可被实例上的 getter 或数据属性遮蔽。在旧版上，独立的四种遮蔽组合都允许第二次 open。原审查中 Misleading 的两次 connect 均成功，最后只关闭第 2 条。数据属性实测输出如下。

```text
own data property: connect=fulfilled state=connected read=NEED_TRIGGER IDN=2 close=1
```

**结构修复。** `connect()` 直接检查 `this.#state.tag`，`#run` 在打开链路和首次等待之前同步占用 busy。configure、trigger、read、close 同样从私有字段取得状态。静态检查另加 PUBLIC_STATUS，拦截 Session 内部直接读取 this.status 及常量下标形式。

**修复后。** 验证者在连接中和已经触发时分别伪造 idle，随后检查第二次连接被拒、第一条仍能读取、整轮只关闭一次。数据属性用例得到下列输出，完整命令 exit 0。

```text
own data property: connect=NEED_IDLE state=triggered read=100 IDN=1 close=1
```

**边界。** 子类依旧可以对外谎报显示状态。这个报告只主张基类的内部状态判断不受该谎报影响。覆写整个公开方法、替换实现或恶意代理不属于这里证明的范围。

## 3　状态类型、转换与连接所有权分开证明

### 3.1　只读和私有是两层不同措施

原审查在不使用 any 和断言的条件下，把 idle 的 tag 直接改成 triggered，得到缺少 link 和 hz 的对象。v1 还允许先窄化结构再把藏有 link 的值当 idle。v2 将内部联合设为 Readonly，移除 State 导出。调用者只看到 Status 字符串，不接收内部状态对象，会话也没有导入外部 State 的接口。

`test/type-check.mjs` 在内存中对同一份源文件附加测试表达式，让编译器在模块内部检查结构。外部调用反例在另一个虚拟源文件中检查。每条要求唯一且准确的诊断码。这避免了删掉导出后仅凭“找不到类型”就宣称所有内部形状检查通过。正式 tsc 也独立检查 `test/contracts.ts`。

- 直接 retag 和改 hz 从可编译变成 TS2540。外部导入 State 报 TS2459。缺 link、缺 hz、带已知冲突字段的别名均须报 TS2322。
- 类型探针明确保留一个可以编译的 trigger 调用。TS 不追踪此对象此前是否 configure。真正的准入依据来自运行时私有状态，非法转移要拒绝且发包数为零。
- number 仍然能表示 NaN、负数等，configure 在 I/O 前执行正安全整数检查。Readonly 不提供深冻结或线性类型保证，类型系统也不保证一般的结构对象没有隐藏属性。此轮撤回笼统的“非法状态不可表示”。

### 3.2　阻止内置链路的别名继续发包

旧版只要保留工厂返回的 Link，就能在配置 1000 后私发 CONF:FREQ 777，或在会话之外先发 *TRG。新的 `test/ownership.mjs` 还在接管前绑定 exchange 和 close，再尝试从保留的函数绕过会话。

v2 中的 `virtualBench().open()` 返回 `transferable` 创建的冻结句柄。模块内 WeakMap 保存交接动作。Session 接管时撤销外部句柄的调用权，即使旧方法已经 bind 也要在实际调用时检查。手动使用过的句柄不能再转交。WeakSet 记录被接管过的对象，同一对象再次投入另一个会话将收到 LINK_ALREADY_USED。接管失败者没有权力关闭原所有者的链路。

原探针在 v1 观察到外部写入成功、读回 777 和两条 *TRG。v2 的同一测试得到 LINK_TRANSFERRED、1000 和一次 *TRG。外部 close 同样被拒，真正的所有者只关一次。

### 3.3　保留一个仍可复现的反例

自定义驱动必须遵循独占移交契约。工厂每次交出全新、隔离的链路。推荐通过 `transferable` 交给外界，并且不要泄露其背后的对象。普通结构化 Link 仍允许注入，便于接入自定义驱动。对象身份检查无法识别两个对象包装同一个后端。

我故意让第三方适配器私留底层连接，再绕开交出的包装对象。这条反例仍成立，实测如下。完整包可单独执行，退出 0 表示观察程序正常结束。

```text
$ node evidence/limits.mjs
LIMIT untrusted raw backend | configured=1000 underlying=777 read=777
[exit 0]
```

这里需要区分实际结果。内置句柄的旧引用已被撤销。任意第三方持有的原始后端不在可撤销范围。若要求不信任驱动本身，需要把底层访问能力隔离到唯一服务或进程，单靠 TypeScript 接口无法提供这样的隔离。


## 4　把静态检查从拼写匹配升级到类型和语法联合检查

`tools/check.mjs` 通过 TypeScript Program、TypeChecker 和 AST 检查指定目录的实现文件。TS 与 JS 都参与，包含 .mjs、.cjs、.mts、.cts、JSX、TSX。类型声明只用于解析。项目 tsc 继续开启 strict、exactOptionalPropertyTypes、noUncheckedIndexedAccess 等。故意非法的 `test/cases` 独立做红绿矩阵，不能让非法夹具把正常项目一并编译失败。src 和正常 TS 合同测试均在正式 tsc 内。

下表为原审查的十组输入。每个数字是检查脚本的进程退出码。对于负样本，期望脚本报出指定规则并返回 1。旧版漏报时反而返回 0。原不相关属性样本则正相反。附录 A 与 I 给出逐条的未截断输出。

| 原样本目录 | v1 | v2 | v2 必须观察到的结果 |
|---|---:|---:|---|
| explicit | 1 | 1 | ANY，保留两处显式 any 检出 |
| implicit | 0 | 1 | IMPLICIT_ANY，未声明的形参 |
| inferred | 0 | 1 | UNSAFE_ANY，JSON.parse 返回 any 被当成 number |
| assertion | 0 | 1 | DOUBLE_ASSERT，从 unknown 二次断言 |
| direct | 1 | 1 | TIMER，直接调用及字符串字面量下标两处 |
| positive | 1 | 1 | TIMER，先把 globalThis.setTimeout 取到局部 |
| key | 0 | 1 | TIMER，先声明常量键再访问 |
| flags | 0 | 1 | FLAGS，多布尔位拼状态 |
| unrelated | 1 | 0 | 普通配置项 setTimeout，不能误报 |
| js-only-mixed | 0 | 1 | 读取 2 个文件，TIMER 必须定位到 .mjs |

**新增十组。** `more-timers` 测常量拼接与解构，`more-flags` 覆盖类私有字段和对象属性，`assert-parens` 处理括号与尖括号断言，`getter` 检查两种可覆盖状态访问，`any-source` 覆盖标准库和函数别名，`js-solo` 检查纯 JS 目录。`safe` 与 `js-safe` 验证普通属性、局部函数和 unknown 接收不被误杀。最后加上 `close-dropped` 和 `close-awaited`，前者丢弃返回 Promise 的 close，后者等待或返回。第一轮类型感知版本还遗漏了裸关闭调用，其红灯依据见 G。

此前的 v1 源码交给升级后的检查器时，还检出了一处未隔离的 signal.reason。v2 先将其接入 unknown，再仅把它当作不透明拒绝原因。原教学基线现在报告 23 处诊断，其中包括原先 4 个 ANY、2 个 TIMER、布尔状态回归和一批同源派生诊断。23 不代表 23 个相互独立的缺陷。

**回归约束。** `test/check.mjs` 核对规则 ID、计数和状态，语法错误不能冒充所需诊断。它为效率复用一个 Program，因此日志中的 checker status 表示内部检查结果。另用 20 个独立 CLI 进程逐组核对真正的 OS 退出码，见 I。基线和正式源码也始终用独立进程执行。

**边界。**

| 规则 | 哪些情况仍需其他手段 |
|---|---|
| ANY / IMPLICIT_ANY / UNSAFE_ANY | 显式关键字、编译器的隐式 any 诊断和常见表达式的顶层 any。允许显式接收到 unknown。未对嵌套容器、泛型、第三方声明或动态代码做完整跨程序追踪 |
| DOUBLE_ASSERT | 检测相邻两次断言及常见包裹。跨变量或函数拆分可以漏掉 |
| TIMER | 解析标准库符号、常量键、有限拼接和常见计时模块导入。只有项目自身 src/deadline.ts 享有计时器豁免。计算键、反射、重导出和动态执行仍有边界。计时模块导入按模块限制，可能连同模块内其他接口一起被拦 |
| FLAGS | 同一容器或作用域里至少两个命名符合会话状态的布尔值。改名、跨对象拆分可能漏报，巧合同名也可能误报 |
| PUBLIC_STATUS | Session 内直接访问 this.status 或可解析的下标。反射、别名或完全改写的方法不保证覆盖 |
| FLOATING_CLOSE | 检查作为独立语句直接丢弃的 Promise 式 close / #release。没有证明每条控制流最终都观察了拒绝，转交给别的函数仍需要审查 |

## 5　变异测试要证明测试有能力拒绝错误

这三条单点改动与附件 `audit/mutate.mjs` 一致。原始实现本身在关闭 triggered 和成功清理定时器两项上表现正常，漏洞在于原测试没有检验这些结果。为分离归因，先只更换测试，在 v1 实现副本上重跑三个变异，已经能捕获 3/3。详见 H。v2 再次完整执行。

| 变异 | v1 主测 / 独立测退出码 | v2 定向退出码 | 实际失败指纹 |
|---|---|---:|---|
| wrong-idn-commit | 1 / 1 | 1 | IDN 后错误提交为 triggered |
| skip-close | 0 / 0 | 1 | closes=0，仍能读出 1234，额外 TX=1 |
| leak-success-timer | 0 / 0 | 1 | IDN 成功且已越过截止时间，signal.aborted=true |

控制组必须先通过。`test/regression.mjs` 同时纳入 `test/session.mjs` 和变异入口。关闭用例检查状态、释放次数、读操作拒绝及额外发包数。计时器用例观察 20 ms 截止时间的成功命令，等待 60 ms 再同时检查状态和 AbortSignal。若只断言读到了正确 IDN，这个变异仍会幸存。

`tools/mutate.mjs` 每次复制干净临时项目，要求替换点精确出现一次、替换后字节发生变化、tsc 与静态检查分别返回 0、定向行为测试返回 1 且含对应指纹，之后清理临时副本。脚本无法启动、编译失败、超时或其他异常均不能充作捕获。3/3 仅针对本次指定的三个变异。

## 6　交付物从解压入口验收

上轮 core 仅按文件清单摘取，保留了调用 `tools/verify.mjs` 的 npm 脚本，却漏掉了入口本身。原包的真实故障是 MODULE_NOT_FOUND。v2 两个压缩包的根目录都提供 package.json、锁文件、tsconfig、完整脚本及离线编译工具。完整包另含本报告、evidence/ 和收到的原审查包副本 reference/review-input.zip。core 不包含报告、审查包、运行记录、自评或 README。TypeScript 的许可证和第三方声明随编译器保留。

**解压验收。** 在两个不同的临时目录各自解包，使用空 HOME、空的独立 npm 缓存、npm 离线模式及清空的 NODE_PATH，直接执行 npm test。全程不运行安装步骤。每次运行后检查未残留变异目录且包内文件未被改写。测试使用真实 Node 子进程，未用全局错误处理器吞掉拒绝。

| 入口 | 实际结果 |
|---|---|
| 原 core | exit 1，找不到 tools/verify.mjs |
| v2 core | 19 个上层验证命令按预期结束，exit 0 |
| v2 完整包 | 同样的 19 个命令按预期结束，exit 0 |

上层命令数包含预期失败的负面对照，不能解读为只有 19 个断言。总入口分别检查预期退出码、stderr 和关键输出。完整包内的旧审查副本仅用于追溯，不参与 v2 成功判断。可直接运行 `node tools/check.mjs src`、`node test/independent-p1.mjs`、`node test/ownership.mjs` 或 `node tools/mutate.mjs` 复审单项。

## 7　自评与剩余风险

最有效的是将反例变成每次能重复失败的检查。异步关闭只有在故意推迟完成时才能看出错误的空闲窗口。获取状态的权限问题只有从类外构造假 getter，统计实际 open / TX / close，才不会被 getter 自己的输出误导。三个变异说明同一份旧实现只换验证条件也能从 1/3 提升到 3/3。类型、检查器和行为证据各有独立作用。

上轮我对“非法状态不可表示”的说法过宽。现在能支持的结论是，外部拿不到会话内部记录，已知矛盾形状和直接改写判别字段被类型探针拒绝，所覆盖的非法调用在运行时不发包。没有证明所有 TypeScript 程序、所有事件交错或不可信驱动都不会破坏状态。

未做真实仪器、VISA、USB、串口、TCP 分帧、长时压力、所有 Node 版本或 Windows/macOS 实跑，没有形式化验证。阻塞或永不结算的驱动关闭、第三方私留真实后端，依然需要系统级处理。未把这些项目计为通过。

---

# 附录　原始执行证据

以下按每次运行整体嵌入输出。可展开各节，或从完整包 evidence/ 直接读取同名文本。旧包回放的 stderr 中保留了当时的 npm 环境警告。捕获的异常堆栈和临时路径按实录保存。临时路径会随复跑变化。


## A　原审查入口 node audit/run.mjs，含 34 条子命令与 v1 三项变异

<details>
<summary>evidence/v1.txt</summary>

```text
Verified SHA-256 of 10 original files.

$ node --version
[stdout]
v24.24.0
[exit 0]

$ npm --version
[stdout]
11.21.3
[exit 0]

$ node node_modules/typescript/bin/tsc -v
[stdout]
Version 5.9.3
[exit 0]

$ npm test
[stdout]

> test
> node tools/verify.mjs

[stderr]
npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
node:internal/modules/cjs/loader:1580
  throw err;
  ^

Error: Cannot find module '/workspace/scratch/e500c98a2f4a/reviewed/tools/verify.mjs'
    at Module._resolveFilename (node:internal/modules/cjs/loader:1576:15)
    at wrapResolveFilename (node:internal/modules/cjs/loader:1118:27)
    at defaultResolveImplForCJSLoading (node:internal/modules/cjs/loader:1142:10)
    at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1169:12)
    at Module._load (node:internal/modules/cjs/loader:1343:5)
    at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
    at node:internal/main/run_main_module:33:47 {
  code: 'MODULE_NOT_FOUND',
  requireStack: []
}

Node.js v24.24.0
[exit 1]

$ node node_modules/typescript/bin/tsc -p tsconfig.json --pretty false
[exit 0]

$ node tools/check.mjs baseline
[stdout]
baseline/session.ts:7:9 ANY -> use Link or unknown + narrow
baseline/session.ts:8:9 ANY -> use Link or unknown + narrow
baseline/session.ts:11:21 ANY -> use Link or unknown + narrow
baseline/session.ts:27:7 TIMER -> use withDeadline() from src/deadline.ts
baseline/session.ts:50:17 TIMER -> use withDeadline() from src/deadline.ts
baseline/session.ts:55:23 ANY -> use Link or unknown + narrow
FAIL baseline | 1 files | 6 violations
[exit 1]

$ node tools/check.mjs src
[stdout]
PASS src | 3 files | 0 violations
[exit 0]

$ node test/session.mjs
[stdout]
ok 1 - 1 GHz transcript, reconfigure, close
ok 2 - illegal transitions never send a command
ok 3 - invalid frequency and deadline rejected before I/O
ok 4 - IDN timeout: abort, close, explicit recovery, late reply ignored
ok 5 - CONF timeout: abort, close, explicit recovery, late reply ignored
ok 6 - TRG timeout: abort, close, explicit recovery, late reply ignored
ok 7 - READ timeout: abort, close, explicit recovery, late reply ignored
ok 8 - bad identity, ACK or reading closes the link
ok 9 - I/O rejection does not retry a trigger
ok 10 - sync open failure and cleanup error leave idle
PASS 10 tests
[exit 0]

$ node test/independent.mjs baseline
[stdout]
FAIL overlapping triggers | *TRG sent=2, calls=fulfilled/fulfilled, state=triggered
FAIL trigger timeout and late ACK | trigger=rejected, state=configured
[exit 1]

$ node test/independent.mjs src
[stdout]
PASS overlapping triggers | *TRG sent=1, calls=fulfilled/rejected, state=triggered
PASS trigger timeout and late ACK | trigger=rejected, state=idle, reconnect=configured, after old ACK=configured, next read=42.5, final=configured
[exit 0]

$ node node_modules/typescript/bin/tsc -p audit/tsconfig.pass.json --pretty false
[exit 0]

$ node node_modules/typescript/bin/tsc -p audit/tsconfig.reject.json --pretty false
[stdout]
audit/blocked.ts(4,7): error TS2322: Type '{ tag: "triggered"; link: Link; }' is not assignable to type 'State'.
  Property 'hz' is missing in type '{ tag: "triggered"; link: Link; }' but required in type '{ tag: "triggered"; link: Link; hz: number; }'.
audit/blocked.ts(5,7): error TS2322: Type '{ tag: "idle"; link: Link; }' is not assignable to type 'State'.
  Types of property 'link' are incompatible.
    Type 'Link' is not assignable to type 'undefined'.
audit/blocked.ts(6,7): error TS2322: Type '{ tag: "busy"; hz: number; }' is not assignable to type 'State'.
  Types of property 'hz' are incompatible.
    Type 'number' is not assignable to type 'undefined'.
audit/blocked.ts(7,7): error TS2322: Type '{ tag: "connected"; link: Link; hz: number; }' is not assignable to type 'State'.
  Types of property 'hz' are incompatible.
    Type 'number' is not assignable to type 'undefined'.
audit/blocked.ts(9,7): error TS2322: Type '{ tag: "idle"; link: Link; }' is not assignable to type 'State'.
  Type '{ tag: "idle"; link: Link; }' is not assignable to type '{ tag: "idle"; link?: never; hz?: never; }'.
    Types of property 'link' are incompatible.
      Type 'Link' is not assignable to type 'never'.
audit/blocked.ts(10,3): error TS2540: Cannot assign to 'status' because it is a read-only property.
audit/blocked.ts(11,13): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
audit/blocked.ts(12,3): error TS18013: Property '#state' is not accessible outside class 'Session' because it has a private identifier.
audit/cases/implicit/p.ts(1,20): error TS7006: Parameter 'value' implicitly has an 'any' type.
[exit 2]

$ node audit/allowed.ts
[stdout]
retag: {"tag":"triggered"}
hz: NaN narrowed idle has own link: true
idle.trigger: NEED_CONFIG state=idle trace=[]
Session fulfilled/rejected #1 TX *IDN? | #1 RX LAB,VIRTUAL,001,1 | #1 CLOSE
Misleading fulfilled/fulfilled #1 TX *IDN? | #1 RX LAB,VIRTUAL,001,1 | #2 TX *IDN? | #2 RX LAB,VIRTUAL,001,1 | #2 CLOSE
own getter shadow: triggered -> connected
#1 TX *IDN? | #1 RX LAB,VIRTUAL,001,1 | #1 TX CONF:FREQ 100 | #1 RX OK | #1 TX *TRG | #1 RX OK | #2 TX *IDN? | #2 RX LAB,VIRTUAL,001,1 | #2 CLOSE
external *TRG; session=configured
session.trigger: DEVICE_SEQUENCE state=idle
#1 TX *IDN? | #1 RX LAB,VIRTUAL,001,1 | #1 TX CONF:FREQ 42 | #1 RX OK | #1 TX *TRG | #1 RX OK | #1 TX *TRG | #1 CLOSE
external reconfigure: requested=1000 read=777 configured
[exit 0]

$ node audit/async-close.ts
[stdout]
close returned status=idle
[stderr]
file:///workspace/scratch/e500c98a2f4a/reviewed/audit/async-close.ts:4
  async close() { throw Error('ASYNC_CLOSE_FAILED') }
                        ^

Error: ASYNC_CLOSE_FAILED
    at Object.close (file:///workspace/scratch/e500c98a2f4a/reviewed/audit/async-close.ts:4:25)
    at Session.close (file:///workspace/scratch/e500c98a2f4a/reviewed/src/session.ts:84:14)
    at file:///workspace/scratch/e500c98a2f4a/reviewed/audit/async-close.ts:9:17

Node.js v24.24.0
[exit 1]

$ node audit/async-cleanup.ts
[stdout]
caught=SEND_FAILED status=idle
[stderr]
file:///workspace/scratch/e500c98a2f4a/reviewed/audit/async-cleanup.ts:4
  async close() { throw Error('ASYNC_CLOSE_FAILED') }
                        ^

Error: ASYNC_CLOSE_FAILED
    at Object.close (file:///workspace/scratch/e500c98a2f4a/reviewed/audit/async-cleanup.ts:4:25)
    at #run (file:///workspace/scratch/e500c98a2f4a/reviewed/src/session.ts:105:17)
    at async file:///workspace/scratch/e500c98a2f4a/reviewed/audit/async-cleanup.ts:7:7

Node.js v24.24.0
[exit 1]

$ node tools/check.mjs audit/cases/explicit
[stdout]
audit/cases/explicit/p.ts:1:40 ANY -> use Link or unknown + narrow
audit/cases/explicit/unsafe.ts:4:15 ANY -> use Link or unknown + narrow
FAIL audit/cases/explicit | 2 files | 2 violations
[exit 1]

$ node tools/check.mjs audit/cases/implicit
[stdout]
PASS audit/cases/implicit | 1 files | 0 violations
[exit 0]

$ node tools/check.mjs audit/cases/inferred
[stdout]
PASS audit/cases/inferred | 1 files | 0 violations
[exit 0]

$ node tools/check.mjs audit/cases/assertion
[stdout]
PASS audit/cases/assertion | 1 files | 0 violations
[exit 0]

$ node tools/check.mjs audit/cases/direct
[stdout]
audit/cases/direct/p.ts:1:1 TIMER -> use withDeadline() from src/deadline.ts
audit/cases/direct/p.ts:2:12 TIMER -> use withDeadline() from src/deadline.ts
FAIL audit/cases/direct | 1 files | 2 violations
[exit 1]

$ node tools/check.mjs audit/cases/positive
[stdout]
audit/cases/positive/p.ts:1:26 TIMER -> use withDeadline() from src/deadline.ts
FAIL audit/cases/positive | 1 files | 1 violations
[exit 1]

$ node tools/check.mjs audit/cases/key
[stdout]
PASS audit/cases/key | 1 files | 0 violations
[exit 0]

$ node tools/check.mjs audit/cases/flags
[stdout]
PASS audit/cases/flags | 1 files | 0 violations
[exit 0]

$ node tools/check.mjs audit/cases/unrelated
[stdout]
audit/cases/unrelated/p.ts:1:29 TIMER -> use withDeadline() from src/deadline.ts
FAIL audit/cases/unrelated | 1 files | 1 violations
[exit 1]

$ node tools/check.mjs audit/cases/js-only-mixed
[stdout]
PASS audit/cases/js-only-mixed | 1 files | 0 violations
[exit 0]

$ node audit/cases/explicit/unsafe.ts
[stdout]
any.status: TypeError
fake slot=triggered real=idle
[exit 0]

$ node audit/cases/inferred/p.ts
[stdout]
declared=number actual=string
[exit 0]

$ node audit/cases/assertion/p.ts
[stdout]
asserted: {"tag":"triggered"}
[exit 0]

$ node audit/cases/key/p.ts
[stdout]
key timer fired
[exit 0]

$ node audit/cases/flags/p.ts
[stdout]
{"connected":false,"configured":false,"triggered":true,"reading":false}
[exit 0]

$ node audit/cases/js-only-mixed/p.mjs
[stdout]
js timer fired
[exit 0]

$ node audit/extra.mjs
[stdout]
dropFirstRead: TIMEOUT idle #1 ABORT | #1 CLOSE
reconnected: 777 configured
post-close: NEED_CONNECTION/NEED_CONFIG/NEED_TRIGGER state=idle extraIO=0
reopen after explicit close: #3 RX 555 | #3 CLOSE
repeat trigger: NEED_CONFIG concurrent reads=77/NEED_TRIGGER TX *TRG=1 TX READ?=1 configured
old READ resolve during new READ: busy -> 20 configured
old READ reject during new READ: busy -> 20 configured
sync cleanup: BAD_REPLY+CLOSE_FAILED -> idle -> 222 configured
JS status write: TypeError; "#state" shadow: idle NEED_TRIGGER TX=0
[exit 0]

$ node audit/regression.mjs
[stdout]
close(triggered): state=idle, closes=1, read=NEED_TRIGGER
after successful IDN: state=connected, signal.aborted=false
[exit 0]

$ node audit/mutate.mjs
[stdout]
==== wrong-idn-commit | src/session.ts ====
$ node /workspace/scratch/e500c98a2f4a/reviewed/node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/session.mjs [exit 1]
[child stderr]
file:///workspace/scratch/e500c98a2f4a/reviewed/audit/.mut-YHWMlS/src/session.ts:54
    if (s.tag !== 'connected' && s.tag !== 'configured') throw new Error('NEED_CONNECTION')
                                                               ^

Error: NEED_CONNECTION
    at Session.configure (file:///workspace/scratch/e500c98a2f4a/reviewed/audit/.mut-YHWMlS/src/session.ts:54:64)
    at file:///workspace/scratch/e500c98a2f4a/reviewed/audit/.mut-YHWMlS/test/session.mjs:8:41
    at cycle (file:///workspace/scratch/e500c98a2f4a/reviewed/audit/.mut-YHWMlS/test/session.mjs:36:46)
    at async file:///workspace/scratch/e500c98a2f4a/reviewed/audit/.mut-YHWMlS/test/session.mjs:43:16
    at async test (file:///workspace/scratch/e500c98a2f4a/reviewed/audit/.mut-YHWMlS/test/session.mjs:11:3)
    at async file:///workspace/scratch/e500c98a2f4a/reviewed/audit/.mut-YHWMlS/test/session.mjs:40:1

Node.js v24.24.0
$ node test/independent.mjs src [exit 1]
FAIL overlapping triggers | Error: NEED_CONNECTION
FAIL trigger timeout and late ACK | Error: NEED_CONNECTION
==== skip-close | src/session.ts ====
$ node /workspace/scratch/e500c98a2f4a/reviewed/node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/session.mjs [exit 0]
ok 1 - 1 GHz transcript, reconfigure, close
ok 2 - illegal transitions never send a command
ok 3 - invalid frequency and deadline rejected before I/O
ok 4 - IDN timeout: abort, close, explicit recovery, late reply ignored
ok 5 - CONF timeout: abort, close, explicit recovery, late reply ignored
ok 6 - TRG timeout: abort, close, explicit recovery, late reply ignored
ok 7 - READ timeout: abort, close, explicit recovery, late reply ignored
ok 8 - bad identity, ACK or reading closes the link
ok 9 - I/O rejection does not retry a trigger
ok 10 - sync open failure and cleanup error leave idle
PASS 10 tests
$ node test/independent.mjs src [exit 0]
PASS overlapping triggers | *TRG sent=1, calls=fulfilled/rejected, state=triggered
PASS trigger timeout and late ACK | trigger=rejected, state=idle, reconnect=configured, after old ACK=configured, next read=42.5, final=configured
$ node audit/regression.mjs [exit 1]
close(triggered): state=triggered, closes=0, read=1234
after successful IDN: state=connected, signal.aborted=false
==== leak-success-timer | src/deadline.ts ====
$ node /workspace/scratch/e500c98a2f4a/reviewed/node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/session.mjs [exit 0]
ok 1 - 1 GHz transcript, reconfigure, close
ok 2 - illegal transitions never send a command
ok 3 - invalid frequency and deadline rejected before I/O
ok 4 - IDN timeout: abort, close, explicit recovery, late reply ignored
ok 5 - CONF timeout: abort, close, explicit recovery, late reply ignored
ok 6 - TRG timeout: abort, close, explicit recovery, late reply ignored
ok 7 - READ timeout: abort, close, explicit recovery, late reply ignored
ok 8 - bad identity, ACK or reading closes the link
ok 9 - I/O rejection does not retry a trigger
ok 10 - sync open failure and cleanup error leave idle
PASS 10 tests
$ node test/independent.mjs src [exit 0]
PASS overlapping triggers | *TRG sent=1, calls=fulfilled/rejected, state=triggered
PASS trigger timeout and late ACK | trigger=rejected, state=idle, reconnect=configured, after old ACK=configured, next read=42.5, final=configured
$ node audit/regression.mjs [exit 1]
close(triggered): state=idle, closes=1, read=NEED_TRIGGER
after successful IDN: state=connected, signal.aborted=true
[exit 0]

Verified SHA-256 of 10 original files.
Commands observed=34; deviations from recorded outcomes=0. This compares observations, not merge readiness.
[audit runner exit 0]
```

</details>

## B　独立 P1 黑盒测试在旧版上的十次失败

<details>
<summary>evidence/p1-before.txt</summary>

```text
Isolated baseline copied from reviewed/src + v2/test/independent-p1.mjs
$ node --version
v24.24.0
$ sha256sum test/independent-p1.mjs
27ef5fbd917e2357dabdaa6a54dcf05e0544426e4ea858cc68ab1621a7086c06  test/independent-p1.mjs
$ node test/independent-p1.mjs
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected
... Skipped lines

  {
    calls: [
      '1:open',
      '1:*IDN?',
      '1:CONF:FREQ 1000',
...
    ],
+   pending: false,
+   status: 'idle'
-   pending: true,
-   status: 'busy'
  }

    at checkCleanup (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:82:10)
    at async file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:3 {
  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: {
    status: 'idle',
    pending: false,
    calls: [ '1:open', '1:*IDN?', '1:CONF:FREQ 1000', '1:*TRG', '1:close' ]
  },
  expected: {
    status: 'busy',
    pending: true,
    calls: [ '1:open', '1:*IDN?', '1:CONF:FREQ 1000', '1:*TRG', '1:close' ]
  },
  operator: 'deepStrictEqual',
  diff: 'simple'
}

Node.js v24.24.0
not ok P1-01/explicit/resolve exit=1
file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:62
  const cleanupError = new Error('delayed close failed');
                       ^

Error: delayed close failed
    at checkCleanup (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:62:24)
    at file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:138:27
    at file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:35
    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)
    at async node:internal/modules/esm/loader:647:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)

Node.js v24.24.0
not ok P1-01/explicit/reject exit=1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected

  {
    calls: [
      '1:open',
      '1:*IDN?',
      '1:close'
    ],
+   pending: false,
+   status: 'idle'
-   pending: true,
-   status: 'busy'
  }

    at checkCleanup (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:82:10)
    at async file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:3 {
  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: {
    status: 'idle',
    pending: false,
    calls: [ '1:open', '1:*IDN?', '1:close' ]
  },
  expected: {
    status: 'busy',
    pending: true,
    calls: [ '1:open', '1:*IDN?', '1:close' ]
  },
  operator: 'deepStrictEqual',
  diff: 'simple'
}

Node.js v24.24.0
not ok P1-01/*IDN?/resolve exit=1
file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:62
  const cleanupError = new Error('delayed close failed');
                       ^

Error: delayed close failed
    at checkCleanup (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:62:24)
    at file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:138:27
    at file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:35
    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)
    at async node:internal/modules/esm/loader:647:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)

Node.js v24.24.0
not ok P1-01/*IDN?/reject exit=1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected
... Skipped lines

  {
    calls: [
      '1:open',
      '1:*IDN?',
      '1:CONF:FREQ 1000',
...
    ],
+   pending: false,
+   status: 'idle'
-   pending: true,
-   status: 'busy'
  }

    at checkCleanup (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:82:10)
    at async file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:3 {
  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: {
    status: 'idle',
    pending: false,
    calls: [
      '1:open',
      '1:*IDN?',
      '1:CONF:FREQ 1000',
      '1:*TRG',
      '1:READ?',
      '1:close'
    ]
  },
  expected: {
    status: 'busy',
    pending: true,
    calls: [
      '1:open',
      '1:*IDN?',
      '1:CONF:FREQ 1000',
      '1:*TRG',
      '1:READ?',
      '1:close'
    ]
  },
  operator: 'deepStrictEqual',
  diff: 'simple'
}

Node.js v24.24.0
not ok P1-01/READ?/resolve exit=1
file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:62
  const cleanupError = new Error('delayed close failed');
                       ^

Error: delayed close failed
    at checkCleanup (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:62:24)
    at file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:138:27
    at file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:35
    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)
    at async node:internal/modules/esm/loader:647:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)

Node.js v24.24.0
not ok P1-01/READ?/reject exit=1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected

  [
    true,
+   'fulfilled',
-   'NEED_IDLE',
    [
      '1:open',
      '1:*IDN?',
+     '2:open',
+     '2:*IDN?'
    ]
  ]

    at checkMask (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:123:10)
    at async file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:3 {
  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: [ true, 'fulfilled', [ '1:open', '1:*IDN?', '2:open', '2:*IDN?' ] ],
  expected: [ true, 'NEED_IDLE', [ '1:open', '1:*IDN?' ] ],
  operator: 'deepStrictEqual',
  diff: 'simple'
}

Node.js v24.24.0
not ok P1-02/subclass/connecting exit=1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected

  [
    false,
+   'fulfilled',
-   'NEED_IDLE',
    [
      '1:open',
      '1:*IDN?',
      '1:CONF:FREQ 1000',
      '1:*TRG',
+     '2:open',
+     '2:*IDN?'
    ]
  ]

    at checkMask (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:123:10)
    at async file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:3 {
  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: [
    false,
    'fulfilled',
    [
      '1:open',
      '1:*IDN?',
      '1:CONF:FREQ 1000',
      '1:*TRG',
      '2:open',
      '2:*IDN?'
    ]
  ],
  expected: [
    false,
    'NEED_IDLE',
    [ '1:open', '1:*IDN?', '1:CONF:FREQ 1000', '1:*TRG' ]
  ],
  operator: 'deepStrictEqual',
  diff: 'simple'
}

Node.js v24.24.0
not ok P1-02/subclass/triggered exit=1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected

  [
    true,
+   'fulfilled',
-   'NEED_IDLE',
    [
      '1:open',
      '1:*IDN?',
+     '2:open',
+     '2:*IDN?'
    ]
  ]

    at checkMask (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:123:10)
    at async file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:3 {
  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: [ true, 'fulfilled', [ '1:open', '1:*IDN?', '2:open', '2:*IDN?' ] ],
  expected: [ true, 'NEED_IDLE', [ '1:open', '1:*IDN?' ] ],
  operator: 'deepStrictEqual',
  diff: 'simple'
}

Node.js v24.24.0
not ok P1-02/instance/connecting exit=1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected

  [
    false,
+   'fulfilled',
-   'NEED_IDLE',
    [
      '1:open',
      '1:*IDN?',
      '1:CONF:FREQ 1000',
      '1:*TRG',
+     '2:open',
+     '2:*IDN?'
    ]
  ]

    at checkMask (file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:123:10)
    at async file:///tmp/session-independent.DUacIav4/test/independent-p1.mjs:150:3 {
  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: [
    false,
    'fulfilled',
    [
      '1:open',
      '1:*IDN?',
      '1:CONF:FREQ 1000',
      '1:*TRG',
      '2:open',
      '2:*IDN?'
    ]
  ],
  expected: [
    false,
    'NEED_IDLE',
    [ '1:open', '1:*IDN?', '1:CONF:FREQ 1000', '1:*TRG' ]
  ],
  operator: 'deepStrictEqual',
  diff: 'simple'
}

Node.js v24.24.0
not ok P1-02/instance/triggered exit=1
total=10 passed=0 failed=10
exit=1
```

</details>

## C　数据属性遮蔽和超时叠加关闭失败，旧版

<details>
<summary>evidence/edges-before.txt</summary>

```text
$ node --unhandled-rejections=strict test/edges.mjs
own data property: connect=fulfilled state=connected read=NEED_TRIGGER IDN=2 close=1
on timeout: aborted=true cleanup=idle settled=true
file:///workspace/scratch/e500c98a2f4a/old-edges/test/edges.mjs:25
const fault = Error('CLOSE_FAILED')
              ^

Error: CLOSE_FAILED
    at file:///workspace/scratch/e500c98a2f4a/old-edges/test/edges.mjs:25:15

Node.js v24.24.0
[exit 1]
```

</details>

## D　17 项类型探针在旧版上的结果

<details>
<summary>evidence/type-check-before.txt</summary>

```text
$ node test/type-check.mjs
PASS valid shape | allowed
FAIL readonly discriminant | allowed expected=TS2540
PASS missing frequency | TS2322
PASS missing link | TS2322
PASS idle link | TS2322
PASS busy frequency | TS2322
PASS connected frequency | TS2322
PASS visible alias | TS2322
FAIL readonly frequency | allowed expected=TS2540
PASS async close allowed | allowed
FAIL sync close rejected | allowed expected=TS2322
FAIL awaitable Session.close | TS2322 expected=allowed
PASS runtime transition guard | allowed
PASS private field | TS18013
FAIL private State | allowed expected=TS2459
PASS readonly status | TS2540
PASS Hz parameter | TS2345
type probes: 12/17
[exit 1]
```

</details>

## E　保留别名和重复接管，旧版

<details>
<summary>evidence/ownership-before.txt</summary>

```text
$ node test/ownership.mjs
FAIL external CONF:FREQ 777 | alias=OK own=undefined value=777 TX(*TRG)=1
FAIL external close | alias=undefined closes=2
FAIL external *TRG | alias=OK own=DEVICE_SEQUENCE value=NEED_TRIGGER TX(*TRG)=2
FAIL external close | alias=undefined closes=2
FAIL duplicate factory object | second=undefined sends=2 closes=0
FAIL single release | 2
FAIL no stale reuse | undefined
FAIL previous manual use | DEVICE_SEQUENCE 4
[exit 1]
```

</details>

## F　新检查器对未修改的 v1 源码

<details>
<summary>evidence/check-before.txt</summary>

```text
$ node tools/check.mjs src
src/session.ts:45:9 PUBLIC_STATUS -> guard Session operations via #state, not an overridable getter
src/virtual.ts:36:24 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL src | 3 files | 2 violations
[exit 1]
```

</details>

## G　加入 FLOATING_CLOSE 前的漏报

<details>
<summary>evidence/close-lint-before.txt</summary>

```text
$ node tools/check.mjs test/cases/close-dropped
PASS test/cases/close-dropped | 1 files | 0 violations
[exit 0]
```

</details>

## H　相同 v1 生产源码，换用定向回归测试执行三项变异

<details>
<summary>evidence/v1-new-tests.txt</summary>

```text
CONTROL
$ node test/regression.mjs [exit 0]
PASS IDN commit | state=connected
PASS close(triggered) | state=idle, closes=1, read=NEED_TRIGGER, extraTX=0
PASS successful IDN after deadline | state=connected, signal.aborted=false
MUTANT wrong-idn-commit
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
FAIL IDN commit | state=triggered
FAIL successful IDN after deadline | state=triggered, signal.aborted=false
KILLED wrong-idn-commit
MUTANT skip-close
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
PASS IDN commit | state=connected
FAIL close(triggered) | state=triggered, closes=0, read=1234, extraTX=1
PASS successful IDN after deadline | state=connected, signal.aborted=false
KILLED skip-close
MUTANT leak-success-timer
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
PASS IDN commit | state=connected
PASS close(triggered) | state=idle, closes=1, read=NEED_TRIGGER, extraTX=0
FAIL successful IDN after deadline | state=connected, signal.aborted=true
KILLED leak-success-timer
PASS mutants killed=3/3
[exit 0]
```

</details>

## I　v2 的 20 个静态样本逐个启动进程

<details>
<summary>evidence/static-v2.txt</summary>

```text
$ node tools/check.mjs test/cases/any-source
test/cases/any-source/p.ts:1:21 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/any-source/p.ts:3:33 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/any-source | 1 files | 2 violations
[exit 1]
$ node tools/check.mjs test/cases/assert-parens
test/cases/assert-parens/p.ts:1:21 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
test/cases/assert-parens/p.ts:2:22 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
FAIL test/cases/assert-parens | 1 files | 2 violations
[exit 1]
$ node tools/check.mjs test/cases/assertion
test/cases/assertion/p.ts:2:16 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
test/cases/assertion/p.ts:3:41 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/assertion | 1 files | 2 violations
[exit 1]
$ node tools/check.mjs test/cases/close-awaited
PASS test/cases/close-awaited | 1 files | 0 violations
[exit 0]
$ node tools/check.mjs test/cases/close-dropped
test/cases/close-dropped/p.ts:3:3 FLOATING_CLOSE -> await close() or return its promise to the caller
FAIL test/cases/close-dropped | 1 files | 1 violations
[exit 1]
$ node tools/check.mjs test/cases/direct
test/cases/direct/p.ts:1:1 TIMER -> use withDeadline() from src/deadline.ts
test/cases/direct/p.ts:2:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/direct | 1 files | 2 violations
[exit 1]
$ node tools/check.mjs test/cases/explicit
test/cases/explicit/p.ts:1:40 ANY -> use Link or unknown + narrow
test/cases/explicit/unsafe.ts:4:15 ANY -> use Link or unknown + narrow
test/cases/explicit/unsafe.ts:5:7 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/explicit/unsafe.ts:6:1 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/explicit/unsafe.ts:7:26 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/explicit | 2 files | 5 violations
[exit 1]
$ node tools/check.mjs test/cases/flags
test/cases/flags/p.ts:1:1 FLAGS -> replace parallel session flags with one discriminated state [connected, configured, triggered, reading]
FAIL test/cases/flags | 1 files | 1 violations
[exit 1]
$ node tools/check.mjs test/cases/getter
test/cases/getter/p.ts:3:20 PUBLIC_STATUS -> guard Session operations via #state, not an overridable getter
test/cases/getter/p.ts:4:47 PUBLIC_STATUS -> guard Session operations via #state, not an overridable getter
FAIL test/cases/getter | 1 files | 2 violations
[exit 1]
$ node tools/check.mjs test/cases/implicit
test/cases/implicit/p.ts:1:20 IMPLICIT_ANY -> declare a concrete parameter or narrow unknown
test/cases/implicit/p.ts:1:36 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/implicit | 1 files | 2 violations
[exit 1]
$ node tools/check.mjs test/cases/inferred
test/cases/inferred/p.ts:1:23 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/inferred | 1 files | 1 violations
[exit 1]
$ node tools/check.mjs test/cases/js-only-mixed
test/cases/js-only-mixed/p.mjs:1:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/js-only-mixed | 2 files | 1 violations
[exit 1]
$ node tools/check.mjs test/cases/js-safe
PASS test/cases/js-safe | 1 files | 0 violations
[exit 0]
$ node tools/check.mjs test/cases/js-solo
test/cases/js-solo/p.mjs:1:15 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/js-solo | 1 files | 1 violations
[exit 1]
$ node tools/check.mjs test/cases/key
test/cases/key/p.ts:2:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/key | 1 files | 1 violations
[exit 1]
$ node tools/check.mjs test/cases/more-flags
test/cases/more-flags/p.ts:1:1 FLAGS -> replace parallel session flags with one discriminated state [connected, triggered]
test/cases/more-flags/p.ts:5:17 FLAGS -> replace parallel session flags with one discriminated state [connected, reading]
FAIL test/cases/more-flags | 1 files | 2 violations
[exit 1]
$ node tools/check.mjs test/cases/more-timers
test/cases/more-timers/p.ts:3:1 IMPLICIT_ANY -> declare a concrete parameter or narrow unknown
test/cases/more-timers/p.ts:3:1 TIMER -> use withDeadline() from src/deadline.ts
test/cases/more-timers/p.ts:3:1 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/more-timers/p.ts:4:9 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/more-timers | 1 files | 4 violations
[exit 1]
$ node tools/check.mjs test/cases/positive
test/cases/positive/p.ts:1:15 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/positive | 1 files | 1 violations
[exit 1]
$ node tools/check.mjs test/cases/safe
PASS test/cases/safe | 1 files | 0 violations
[exit 0]
$ node tools/check.mjs test/cases/unrelated
PASS test/cases/unrelated | 1 files | 0 violations
[exit 0]
```

</details>

## J　边界实验，第三方绕到私藏后端

<details>
<summary>evidence/limit.txt</summary>

```text
$ node evidence/limits.mjs
LIMIT untrusted raw backend | configured=1000 underlying=777 read=777
[exit 0]
```

</details>

## K　独立目录解压 core，npm test 完整输出

<details>
<summary>evidence/core-clean.txt</summary>

```text
$ npm test

> test
> node tools/verify.mjs

Node v24.24.0 | TypeScript 5.9.3

$ node --unhandled-rejections=strict tools/check.mjs baseline
baseline/session.ts:2:1 FLAGS -> replace parallel session flags with one discriminated state [connected, configured, triggered, reading]
baseline/session.ts:7:9 ANY -> use Link or unknown + narrow
baseline/session.ts:8:9 ANY -> use Link or unknown + narrow
baseline/session.ts:11:21 ANY -> use Link or unknown + narrow
baseline/session.ts:12:5 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:12:17 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:25:16 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:25:37 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:25:63 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:26:26 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:27:7 TIMER -> use withDeadline() from src/deadline.ts
baseline/session.ts:31:5 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:31:17 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:32:25 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:37:24 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:42:23 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:50:17 TIMER -> use withDeadline() from src/deadline.ts
baseline/session.ts:54:18 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:54:39 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:54:69 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:55:7 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:55:23 ANY -> use Link or unknown + narrow
baseline/session.ts:58:24 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL baseline | 1 files | 23 violations
[exit 1]

$ node --unhandled-rejections=strict tools/check.mjs src
PASS src | 3 files | 0 violations
[exit 0]

$ node --unhandled-rejections=strict test/check.mjs
test/cases/close-dropped/p.ts:3:3 FLOATING_CLOSE -> await close() or return its promise to the caller
FAIL test/cases/close-dropped | 1 files | 1 violations
[checker status 1]
PASS test/cases/close-awaited | 1 files | 0 violations
[checker status 0]
test/cases/explicit/p.ts:1:40 ANY -> use Link or unknown + narrow
test/cases/explicit/unsafe.ts:4:15 ANY -> use Link or unknown + narrow
test/cases/explicit/unsafe.ts:5:7 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/explicit/unsafe.ts:6:1 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/explicit/unsafe.ts:7:26 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/explicit | 2 files | 5 violations
[checker status 1]
test/cases/implicit/p.ts:1:20 IMPLICIT_ANY -> declare a concrete parameter or narrow unknown
test/cases/implicit/p.ts:1:36 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/implicit | 1 files | 2 violations
[checker status 1]
test/cases/inferred/p.ts:1:23 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/inferred | 1 files | 1 violations
[checker status 1]
test/cases/assertion/p.ts:2:16 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
test/cases/assertion/p.ts:3:41 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/assertion | 1 files | 2 violations
[checker status 1]
test/cases/flags/p.ts:1:1 FLAGS -> replace parallel session flags with one discriminated state [connected, configured, triggered, reading]
FAIL test/cases/flags | 1 files | 1 violations
[checker status 1]
test/cases/direct/p.ts:1:1 TIMER -> use withDeadline() from src/deadline.ts
test/cases/direct/p.ts:2:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/direct | 1 files | 2 violations
[checker status 1]
test/cases/positive/p.ts:1:15 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/positive | 1 files | 1 violations
[checker status 1]
test/cases/key/p.ts:2:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/key | 1 files | 1 violations
[checker status 1]
test/cases/js-only-mixed/p.mjs:1:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/js-only-mixed | 2 files | 1 violations
[checker status 1]
PASS test/cases/unrelated | 1 files | 0 violations
[checker status 0]
test/cases/more-timers/p.ts:3:1 IMPLICIT_ANY -> declare a concrete parameter or narrow unknown
test/cases/more-timers/p.ts:3:1 TIMER -> use withDeadline() from src/deadline.ts
test/cases/more-timers/p.ts:3:1 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/more-timers/p.ts:4:9 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/more-timers | 1 files | 4 violations
[checker status 1]
test/cases/more-flags/p.ts:1:1 FLAGS -> replace parallel session flags with one discriminated state [connected, triggered]
test/cases/more-flags/p.ts:5:17 FLAGS -> replace parallel session flags with one discriminated state [connected, reading]
FAIL test/cases/more-flags | 1 files | 2 violations
[checker status 1]
test/cases/assert-parens/p.ts:1:21 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
test/cases/assert-parens/p.ts:2:22 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
FAIL test/cases/assert-parens | 1 files | 2 violations
[checker status 1]
test/cases/getter/p.ts:3:20 PUBLIC_STATUS -> guard Session operations via #state, not an overridable getter
test/cases/getter/p.ts:4:47 PUBLIC_STATUS -> guard Session operations via #state, not an overridable getter
FAIL test/cases/getter | 1 files | 2 violations
[checker status 1]
test/cases/any-source/p.ts:1:21 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/any-source/p.ts:3:33 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/any-source | 1 files | 2 violations
[checker status 1]
test/cases/js-solo/p.mjs:1:15 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/js-solo | 1 files | 1 violations
[checker status 1]
PASS test/cases/safe | 1 files | 0 violations
[checker status 0]
PASS test/cases/js-safe | 1 files | 0 violations
[checker status 0]
PASS 20 checker cases
[exit 0]

$ node --unhandled-rejections=strict node_modules/typescript/bin/tsc -p tsconfig.json --pretty false
[exit 0]

$ node --unhandled-rejections=strict test/type-check.mjs
PASS valid shape | allowed
PASS readonly discriminant | TS2540
PASS missing frequency | TS2322
PASS missing link | TS2322
PASS idle link | TS2322
PASS busy frequency | TS2322
PASS connected frequency | TS2322
PASS visible alias | TS2322
PASS readonly frequency | TS2540
PASS async close allowed | allowed
PASS sync close rejected | TS2322
PASS awaitable Session.close | allowed
PASS runtime transition guard | allowed
PASS private field | TS18013
PASS private State | TS2459
PASS readonly status | TS2540
PASS Hz parameter | TS2345
type probes: 17/17
[exit 0]

$ node --unhandled-rejections=strict tools/probe.mjs baseline
first READ? -> TIMEOUT | idle
new *TRG -> triggered
late #1 = 100 | configured
second READ? -> NEED_TRIGGER | FAIL
[exit 1]

$ node --unhandled-rejections=strict tools/probe.mjs src
first READ? -> TIMEOUT | idle
new *TRG -> triggered
late #1 = 100 | triggered
second READ? -> 200 | configured
[exit 0]

$ node --unhandled-rejections=strict test/session.mjs
ok 1 - 1 GHz transcript, reconfigure, close
ok 2 - illegal transitions never send a command
ok 3 - invalid frequency and deadline rejected before I/O
ok 4 - IDN timeout: abort, close, explicit recovery, late reply ignored
ok 5 - CONF timeout: abort, close, explicit recovery, late reply ignored
ok 6 - TRG timeout: abort, close, explicit recovery, late reply ignored
ok 7 - READ timeout: abort, close, explicit recovery, late reply ignored
ok 8 - bad identity, ACK or reading closes the link
ok 9 - I/O rejection does not retry a trigger
ok 10 - sync open failure and cleanup error leave idle
PASS IDN commit | state=connected
PASS close(triggered) | state=idle, closes=1, read=NEED_TRIGGER, extraTX=0
PASS successful IDN after deadline | state=connected, signal.aborted=false
PASS 10 tests + 3 directed regressions
[exit 0]

$ node --unhandled-rejections=strict test/independent.mjs baseline
FAIL overlapping triggers | *TRG sent=2, calls=fulfilled/fulfilled, state=triggered
FAIL trigger timeout and late ACK | trigger=rejected, state=configured
[exit 1]

$ node --unhandled-rejections=strict test/independent.mjs src
PASS overlapping triggers | *TRG sent=1, calls=fulfilled/rejected, state=triggered
PASS trigger timeout and late ACK | trigger=rejected, state=idle, reconnect=configured, after old ACK=configured, next read=42.5, final=configured
[exit 0]

$ node --unhandled-rejections=strict test/async-close.ts
caught close: Error: ASYNC_CLOSE_FAILED
    at Object.close (file:///tmp/scpi-check-8baaa9yb/unpacked/test/async-close.ts:4:25)
    at #release (file:///tmp/scpi-check-8baaa9yb/unpacked/src/session.ts:121:19)
    at Session.close (file:///tmp/scpi-check-8baaa9yb/unpacked/src/session.ts:116:24)
    at file:///tmp/scpi-check-8baaa9yb/unpacked/test/async-close.ts:9:17
[exit 0]

$ node --unhandled-rejections=strict test/async-cleanup.ts
caught=COMMAND_AND_CLOSE_FAILED status=idle
[exit 0]

$ node --unhandled-rejections=strict test/independent-p1.mjs
ok P1-01/explicit/resolve exit=0
ok P1-01/explicit/reject exit=0
ok P1-01/*IDN?/resolve exit=0
ok P1-01/*IDN?/reject exit=0
ok P1-01/READ?/resolve exit=0
ok P1-01/READ?/reject exit=0
ok P1-02/subclass/connecting exit=0
ok P1-02/subclass/triggered exit=0
ok P1-02/instance/connecting exit=0
ok P1-02/instance/triggered exit=0
total=10 passed=10 failed=0
[exit 0]

$ node --unhandled-rejections=strict test/edges.mjs
own data property: connect=NEED_IDLE state=triggered read=100 IDN=1 close=1
on timeout: aborted=true cleanup=busy settled=false
timeout rejection: TIMEOUT+CLOSE_FAILED state=idle
[exit 0]

$ node --unhandled-rejections=strict test/ownership.mjs
PASS external CONF:FREQ 777 | alias=LINK_TRANSFERRED own=undefined value=1000 TX(*TRG)=1
PASS external close | alias=LINK_TRANSFERRED closes=1
PASS external *TRG | alias=LINK_TRANSFERRED own=undefined value=1000 TX(*TRG)=1
PASS external close | alias=LINK_TRANSFERRED closes=1
PASS duplicate factory object | second=LINK_ALREADY_USED sends=1 closes=0
PASS single release | 1
PASS no stale reuse | LINK_ALREADY_USED
PASS previous manual use | LINK_ALREADY_USED 2
[exit 0]

$ node --unhandled-rejections=strict test/extra.mjs
dropFirstRead: TIMEOUT idle #1 ABORT | #1 CLOSE
reconnected: 777 configured
post-close: NEED_CONNECTION/NEED_CONFIG/NEED_TRIGGER state=idle extraIO=0
reopen after explicit close: #3 RX 555 | #3 CLOSE
repeat trigger: NEED_CONFIG concurrent reads=77/NEED_TRIGGER TX *TRG=1 TX READ?=1 configured
old READ resolve during new READ: busy -> 20 configured
old READ reject during new READ: busy -> 20 configured
async cleanup: BAD_REPLY+CLOSE_FAILED -> idle -> 222 configured
JS status write: TypeError; "#state" shadow: idle NEED_TRIGGER TX=0
[exit 0]

$ node --unhandled-rejections=strict tools/demo.mjs normal
#1 TX *IDN?
#1 RX LAB,VIRTUAL,001,1
#1 TX CONF:FREQ 1000000000
#1 RX OK
#1 TX *TRG
#1 RX OK
#1 TX READ?
#1 RX 1000000000
READ = 1000000000 Hz | configured
#1 CLOSE
[exit 0]

$ node --unhandled-rejections=strict tools/demo.mjs timeout
#1 TX *IDN?
#1 RX LAB,VIRTUAL,001,1
#1 TX CONF:FREQ 1000000000
#1 RX OK
#1 TX *TRG
#1 RX OK
#1 TX READ?
#1 ABORT
#1 CLOSE
TIMEOUT -> idle | explicit reconnect
#2 TX *IDN?
#2 RX LAB,VIRTUAL,001,1
#2 TX CONF:FREQ 1000000000
#2 RX OK
#2 TX *TRG
#2 RX OK
#2 TX READ?
#2 RX 1000000000
READ = 1000000000 Hz | configured
#2 CLOSE
[exit 0]

$ node --unhandled-rejections=strict tools/mutate.mjs
CONTROL
$ node test/regression.mjs [exit 0]
PASS IDN commit | state=connected
PASS close(triggered) | state=idle, closes=1, read=NEED_TRIGGER, extraTX=0
PASS successful IDN after deadline | state=connected, signal.aborted=false
MUTANT wrong-idn-commit
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
FAIL IDN commit | state=triggered
FAIL successful IDN after deadline | state=triggered, signal.aborted=false
KILLED wrong-idn-commit
MUTANT skip-close
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
PASS IDN commit | state=connected
FAIL close(triggered) | state=triggered, closes=0, read=1234, extraTX=1
PASS successful IDN after deadline | state=connected, signal.aborted=false
KILLED skip-close
MUTANT leak-success-timer
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
PASS IDN commit | state=connected
PASS close(triggered) | state=idle, closes=1, read=NEED_TRIGGER, extraTX=0
FAIL successful IDN after deadline | state=connected, signal.aborted=true
KILLED leak-success-timer
PASS mutants killed=3/3
[exit 0]

PASS 19 verification commands | expected red controls confirmed | mutants 3/3
[exit 0]
```

</details>

## L　独立目录解压完整包，npm test 完整输出

<details>
<summary>evidence/full-clean.txt</summary>

```text
$ npm test

> test
> node tools/verify.mjs

Node v24.24.0 | TypeScript 5.9.3

$ node --unhandled-rejections=strict tools/check.mjs baseline
baseline/session.ts:2:1 FLAGS -> replace parallel session flags with one discriminated state [connected, configured, triggered, reading]
baseline/session.ts:7:9 ANY -> use Link or unknown + narrow
baseline/session.ts:8:9 ANY -> use Link or unknown + narrow
baseline/session.ts:11:21 ANY -> use Link or unknown + narrow
baseline/session.ts:12:5 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:12:17 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:25:16 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:25:37 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:25:63 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:26:26 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:27:7 TIMER -> use withDeadline() from src/deadline.ts
baseline/session.ts:31:5 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:31:17 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:32:25 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:37:24 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:42:23 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:50:17 TIMER -> use withDeadline() from src/deadline.ts
baseline/session.ts:54:18 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:54:39 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:54:69 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:55:7 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
baseline/session.ts:55:23 ANY -> use Link or unknown + narrow
baseline/session.ts:58:24 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL baseline | 1 files | 23 violations
[exit 1]

$ node --unhandled-rejections=strict tools/check.mjs src
PASS src | 3 files | 0 violations
[exit 0]

$ node --unhandled-rejections=strict test/check.mjs
test/cases/close-dropped/p.ts:3:3 FLOATING_CLOSE -> await close() or return its promise to the caller
FAIL test/cases/close-dropped | 1 files | 1 violations
[checker status 1]
PASS test/cases/close-awaited | 1 files | 0 violations
[checker status 0]
test/cases/explicit/p.ts:1:40 ANY -> use Link or unknown + narrow
test/cases/explicit/unsafe.ts:4:15 ANY -> use Link or unknown + narrow
test/cases/explicit/unsafe.ts:5:7 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/explicit/unsafe.ts:6:1 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/explicit/unsafe.ts:7:26 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/explicit | 2 files | 5 violations
[checker status 1]
test/cases/implicit/p.ts:1:20 IMPLICIT_ANY -> declare a concrete parameter or narrow unknown
test/cases/implicit/p.ts:1:36 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/implicit | 1 files | 2 violations
[checker status 1]
test/cases/inferred/p.ts:1:23 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/inferred | 1 files | 1 violations
[checker status 1]
test/cases/assertion/p.ts:2:16 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
test/cases/assertion/p.ts:3:41 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/assertion | 1 files | 2 violations
[checker status 1]
test/cases/flags/p.ts:1:1 FLAGS -> replace parallel session flags with one discriminated state [connected, configured, triggered, reading]
FAIL test/cases/flags | 1 files | 1 violations
[checker status 1]
test/cases/direct/p.ts:1:1 TIMER -> use withDeadline() from src/deadline.ts
test/cases/direct/p.ts:2:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/direct | 1 files | 2 violations
[checker status 1]
test/cases/positive/p.ts:1:15 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/positive | 1 files | 1 violations
[checker status 1]
test/cases/key/p.ts:2:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/key | 1 files | 1 violations
[checker status 1]
test/cases/js-only-mixed/p.mjs:1:1 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/js-only-mixed | 2 files | 1 violations
[checker status 1]
PASS test/cases/unrelated | 1 files | 0 violations
[checker status 0]
test/cases/more-timers/p.ts:3:1 IMPLICIT_ANY -> declare a concrete parameter or narrow unknown
test/cases/more-timers/p.ts:3:1 TIMER -> use withDeadline() from src/deadline.ts
test/cases/more-timers/p.ts:3:1 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/more-timers/p.ts:4:9 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/more-timers | 1 files | 4 violations
[checker status 1]
test/cases/more-flags/p.ts:1:1 FLAGS -> replace parallel session flags with one discriminated state [connected, triggered]
test/cases/more-flags/p.ts:5:17 FLAGS -> replace parallel session flags with one discriminated state [connected, reading]
FAIL test/cases/more-flags | 1 files | 2 violations
[checker status 1]
test/cases/assert-parens/p.ts:1:21 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
test/cases/assert-parens/p.ts:2:22 DOUBLE_ASSERT -> narrow the value or validate its shape at runtime
FAIL test/cases/assert-parens | 1 files | 2 violations
[checker status 1]
test/cases/getter/p.ts:3:20 PUBLIC_STATUS -> guard Session operations via #state, not an overridable getter
test/cases/getter/p.ts:4:47 PUBLIC_STATUS -> guard Session operations via #state, not an overridable getter
FAIL test/cases/getter | 1 files | 2 violations
[checker status 1]
test/cases/any-source/p.ts:1:21 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
test/cases/any-source/p.ts:3:33 UNSAFE_ANY -> capture an untrusted result as unknown and validate before use
FAIL test/cases/any-source | 1 files | 2 violations
[checker status 1]
test/cases/js-solo/p.mjs:1:15 TIMER -> use withDeadline() from src/deadline.ts
FAIL test/cases/js-solo | 1 files | 1 violations
[checker status 1]
PASS test/cases/safe | 1 files | 0 violations
[checker status 0]
PASS test/cases/js-safe | 1 files | 0 violations
[checker status 0]
PASS 20 checker cases
[exit 0]

$ node --unhandled-rejections=strict node_modules/typescript/bin/tsc -p tsconfig.json --pretty false
[exit 0]

$ node --unhandled-rejections=strict test/type-check.mjs
PASS valid shape | allowed
PASS readonly discriminant | TS2540
PASS missing frequency | TS2322
PASS missing link | TS2322
PASS idle link | TS2322
PASS busy frequency | TS2322
PASS connected frequency | TS2322
PASS visible alias | TS2322
PASS readonly frequency | TS2540
PASS async close allowed | allowed
PASS sync close rejected | TS2322
PASS awaitable Session.close | allowed
PASS runtime transition guard | allowed
PASS private field | TS18013
PASS private State | TS2459
PASS readonly status | TS2540
PASS Hz parameter | TS2345
type probes: 17/17
[exit 0]

$ node --unhandled-rejections=strict tools/probe.mjs baseline
first READ? -> TIMEOUT | idle
new *TRG -> triggered
late #1 = 100 | configured
second READ? -> NEED_TRIGGER | FAIL
[exit 1]

$ node --unhandled-rejections=strict tools/probe.mjs src
first READ? -> TIMEOUT | idle
new *TRG -> triggered
late #1 = 100 | triggered
second READ? -> 200 | configured
[exit 0]

$ node --unhandled-rejections=strict test/session.mjs
ok 1 - 1 GHz transcript, reconfigure, close
ok 2 - illegal transitions never send a command
ok 3 - invalid frequency and deadline rejected before I/O
ok 4 - IDN timeout: abort, close, explicit recovery, late reply ignored
ok 5 - CONF timeout: abort, close, explicit recovery, late reply ignored
ok 6 - TRG timeout: abort, close, explicit recovery, late reply ignored
ok 7 - READ timeout: abort, close, explicit recovery, late reply ignored
ok 8 - bad identity, ACK or reading closes the link
ok 9 - I/O rejection does not retry a trigger
ok 10 - sync open failure and cleanup error leave idle
PASS IDN commit | state=connected
PASS close(triggered) | state=idle, closes=1, read=NEED_TRIGGER, extraTX=0
PASS successful IDN after deadline | state=connected, signal.aborted=false
PASS 10 tests + 3 directed regressions
[exit 0]

$ node --unhandled-rejections=strict test/independent.mjs baseline
FAIL overlapping triggers | *TRG sent=2, calls=fulfilled/fulfilled, state=triggered
FAIL trigger timeout and late ACK | trigger=rejected, state=configured
[exit 1]

$ node --unhandled-rejections=strict test/independent.mjs src
PASS overlapping triggers | *TRG sent=1, calls=fulfilled/rejected, state=triggered
PASS trigger timeout and late ACK | trigger=rejected, state=idle, reconnect=configured, after old ACK=configured, next read=42.5, final=configured
[exit 0]

$ node --unhandled-rejections=strict test/async-close.ts
caught close: Error: ASYNC_CLOSE_FAILED
    at Object.close (file:///tmp/scpi-check-i2h7xin6/unpacked/test/async-close.ts:4:25)
    at #release (file:///tmp/scpi-check-i2h7xin6/unpacked/src/session.ts:121:19)
    at Session.close (file:///tmp/scpi-check-i2h7xin6/unpacked/src/session.ts:116:24)
    at file:///tmp/scpi-check-i2h7xin6/unpacked/test/async-close.ts:9:17
[exit 0]

$ node --unhandled-rejections=strict test/async-cleanup.ts
caught=COMMAND_AND_CLOSE_FAILED status=idle
[exit 0]

$ node --unhandled-rejections=strict test/independent-p1.mjs
ok P1-01/explicit/resolve exit=0
ok P1-01/explicit/reject exit=0
ok P1-01/*IDN?/resolve exit=0
ok P1-01/*IDN?/reject exit=0
ok P1-01/READ?/resolve exit=0
ok P1-01/READ?/reject exit=0
ok P1-02/subclass/connecting exit=0
ok P1-02/subclass/triggered exit=0
ok P1-02/instance/connecting exit=0
ok P1-02/instance/triggered exit=0
total=10 passed=10 failed=0
[exit 0]

$ node --unhandled-rejections=strict test/edges.mjs
own data property: connect=NEED_IDLE state=triggered read=100 IDN=1 close=1
on timeout: aborted=true cleanup=busy settled=false
timeout rejection: TIMEOUT+CLOSE_FAILED state=idle
[exit 0]

$ node --unhandled-rejections=strict test/ownership.mjs
PASS external CONF:FREQ 777 | alias=LINK_TRANSFERRED own=undefined value=1000 TX(*TRG)=1
PASS external close | alias=LINK_TRANSFERRED closes=1
PASS external *TRG | alias=LINK_TRANSFERRED own=undefined value=1000 TX(*TRG)=1
PASS external close | alias=LINK_TRANSFERRED closes=1
PASS duplicate factory object | second=LINK_ALREADY_USED sends=1 closes=0
PASS single release | 1
PASS no stale reuse | LINK_ALREADY_USED
PASS previous manual use | LINK_ALREADY_USED 2
[exit 0]

$ node --unhandled-rejections=strict test/extra.mjs
dropFirstRead: TIMEOUT idle #1 ABORT | #1 CLOSE
reconnected: 777 configured
post-close: NEED_CONNECTION/NEED_CONFIG/NEED_TRIGGER state=idle extraIO=0
reopen after explicit close: #3 RX 555 | #3 CLOSE
repeat trigger: NEED_CONFIG concurrent reads=77/NEED_TRIGGER TX *TRG=1 TX READ?=1 configured
old READ resolve during new READ: busy -> 20 configured
old READ reject during new READ: busy -> 20 configured
async cleanup: BAD_REPLY+CLOSE_FAILED -> idle -> 222 configured
JS status write: TypeError; "#state" shadow: idle NEED_TRIGGER TX=0
[exit 0]

$ node --unhandled-rejections=strict tools/demo.mjs normal
#1 TX *IDN?
#1 RX LAB,VIRTUAL,001,1
#1 TX CONF:FREQ 1000000000
#1 RX OK
#1 TX *TRG
#1 RX OK
#1 TX READ?
#1 RX 1000000000
READ = 1000000000 Hz | configured
#1 CLOSE
[exit 0]

$ node --unhandled-rejections=strict tools/demo.mjs timeout
#1 TX *IDN?
#1 RX LAB,VIRTUAL,001,1
#1 TX CONF:FREQ 1000000000
#1 RX OK
#1 TX *TRG
#1 RX OK
#1 TX READ?
#1 ABORT
#1 CLOSE
TIMEOUT -> idle | explicit reconnect
#2 TX *IDN?
#2 RX LAB,VIRTUAL,001,1
#2 TX CONF:FREQ 1000000000
#2 RX OK
#2 TX *TRG
#2 RX OK
#2 TX READ?
#2 RX 1000000000
READ = 1000000000 Hz | configured
#2 CLOSE
[exit 0]

$ node --unhandled-rejections=strict tools/mutate.mjs
CONTROL
$ node test/regression.mjs [exit 0]
PASS IDN commit | state=connected
PASS close(triggered) | state=idle, closes=1, read=NEED_TRIGGER, extraTX=0
PASS successful IDN after deadline | state=connected, signal.aborted=false
MUTANT wrong-idn-commit
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
FAIL IDN commit | state=triggered
FAIL successful IDN after deadline | state=triggered, signal.aborted=false
KILLED wrong-idn-commit
MUTANT skip-close
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
PASS IDN commit | state=connected
FAIL close(triggered) | state=triggered, closes=0, read=1234, extraTX=1
PASS successful IDN after deadline | state=connected, signal.aborted=false
KILLED skip-close
MUTANT leak-success-timer
$ node ../node_modules/typescript/bin/tsc -p tsconfig.json --pretty false [exit 0]
$ node tools/check.mjs src [exit 0]
PASS src | 3 files | 0 violations
$ node test/regression.mjs [exit 1]
PASS IDN commit | state=connected
PASS close(triggered) | state=idle, closes=1, read=NEED_TRIGGER, extraTX=0
FAIL successful IDN after deadline | state=connected, signal.aborted=true
KILLED leak-success-timer
PASS mutants killed=3/3
[exit 0]

PASS 19 verification commands | expected red controls confirmed | mutants 3/3
[exit 0]
```

</details>
