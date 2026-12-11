# 主流前端技术对比教程

**用五种框架实现同一个仪器借用台，学会看懂一次更新、排查一个错误、做出一次选型。**

面向能读懂函数、对象、数组和异步代码的开发者。资料核对日：**2026-12-11（北京时间）**。示例使用 TypeScript、现代浏览器和 npm。可以只装一套，也可以开两个编辑窗口并排对照。

> **先动手**　挑一个框架，先执行其第一小节，看到计数器。再复制[公共实验](#lab)的两个文件，接着做该章的整合页。每一套都能独立练习六个功能，不必先读完其他框架。
>
> **先选型**　先看第 1 章的更新模型和岗位证据，再跳到[第 11 章](#choose)。用同一道题验证排到前两位的候选。如果性能是决定性条件，先约定如何测量。
>
> **验证边界**　从本文代码块提取公共 `lab.ts` 与 JSON，在 Node 24.24.0 中擦除 TS 类型后运行，用模拟 fetch 和真实 Response 检查了筛选、姓名边界、正常响应、503、错误字段、重复 ID、迟到响应及取消，均通过。没有做静态类型检查或真实 HTTP 联调。**除这部分外，本文所有命令、框架页面、模式片段、配置和自动化测试示例均为未验证**：未安装五套项目，未构建，未做浏览器实跑。文中“预期”是供读者复现的判据。

### 阅读导航

| 路线 | 章节 | 读完能回答什么 |
|---|---|---|
| 建立坐标 | [1 版本、原理与证据](#map) · [2 公共实验与验收卡](#lab) | 谁触发更新？哪些数据真的需要保存？ |
| 并排动手 | [3 React](#react) · [4 Vue](#vue) · [5 Angular](#angular) · [6 Svelte](#svelte) · [7 Solid](#solid) | 同一个输入、请求或子组件事件，在五种模型里怎么写？ |
| 项目落地 | [8 路由、渲染、样式与微前端](#delivery) · [9 设计模式](#patterns) | 哪些内容应该在服务端生成？如何复用且不串状态？ |
| 检验与决策 | [10 测试与性能实验](#test) · [11 场景、决策树、练习与延伸阅读](#choose) | 怎样验证用户能完成操作？哪些证据足以改变选型？ |

<a id="map"></a>

## 1. 在比较框架前，先看一次用户操作

设想一个设备清单。屏幕上有三台仪器，用户在筛选框输入“仪”，两台符合条件。然后他点击一次无关的计数按钮。可以问三个不同的问题：

1. **哪些值变化了？** 第一次只改变筛选词，第二次只改变次数。过滤列表可以从原始数据和筛选词算出。
2. **哪些代码需要重新执行？** React 可能再次调用包含这两个状态的组件；Vue 的计算属性可以复用上次结果；Angular、Svelte 和 Solid 也各有派生值与追踪机制。
3. **哪些 DOM 必须修改？** 第一次需要移除一行；第二次只需更新次数文本。即使组件函数执行了，也不代表列表 DOM 被全部重建。反过来，即使只改了一个节点，也可能因布局变化引起昂贵的重排。

这三个问题分别对应**状态建模、更新调度、浏览器渲染**。搞清楚差别之后，选型才不容易被“有没有虚拟 DOM”这一项带跑。

### 1.1 技术栈各管哪一层

| 层次 | 典型工具 | 到了哪一步才需要它 |
|---|---|---|
| 语言与类型 | JavaScript、TypeScript | 定义事件参数、接口结构和状态分支。TS 不在浏览器里自动校验 JSON |
| 组件与更新 | React、Vue、Angular、Svelte、Solid | 组织 UI，决定读状态、写状态与提交更新的方式 |
| 开发与构建 | Vite、Angular CLI、框架内建工具；另有 webpack、Rsbuild、Parcel | 开发服务器、热更新、转译、资源处理、产物划分。框架 CLI 已管理时，别另启动一套打包管线 |
| 路由与应用 | React Router、Vue Router、Angular Router；Next.js、Nuxt、Angular SSR、SvelteKit、Solid 的应用模式 | 需要可分享 URL、导航加载、服务端逻辑或静态生成时 |
| 数据、外观与质量 | Pinia、Redux Toolkit、Query、CSS Modules、Tailwind、Vitest、Playwright 等 | 先找到共享范围、缓存边界和需要保护的用户操作，再加工具 |

Vite 把开发时快速反馈和生产构建放在同一工具链；当前 8 系列使用 Rolldown。开发服务器能显示页面并不意味着通过了类型检查。优先运行模板自带的 `check`、`type-check` 或 `build` 脚本并查清脚本实际做了什么。纯 TS 可用 `tsc --noEmit`；Vue SFC 用 `vue-tsc`，Svelte 用 `svelte-check`，Angular 的模板检查交给 Angular 编译器。不要把 React 的 JSX 配置拷到 Solid。对于老项目，若自定义 loader、插件或模块联邦集成已经稳定，保留 webpack 可能比更换工具更划算；Rsbuild 和 Parcel 可作为另两条起步路径。

官方：[Vite 8](https://vite.dev/blog/announcing-vite8) · [Vite 转译与类型检查](https://vite.dev/guide/features.html#typescript) · [Vue 与 TS](https://vuejs.org/guide/typescript/overview.html) · [Svelte CLI check](https://svelte.dev/docs/cli/sv-check) · [Angular 模板检查](https://angular.dev/tools/cli/template-typecheck) · [webpack](https://webpack.js.org/concepts/) · [React 的构建工具选择](https://react.dev/learn/build-a-react-app-from-scratch)。

### 1.2 版本快照与复现

下表列出核对日能在官方发布记录中确认的**正式版参照点**，用于理解本文 API。它不是从一次实际安装得到的依赖树，也不保证所有包彼此兼容。点击各版本可查更新记录。发布计划、预览版、RC 不当成稳定版；未核实处标「待核」。

| 方向 | 版本证据 | 教程使用的边界 |
|---|---|---|
| React / Next.js | [React 19.3.1](https://github.com/react/react/releases/tag/v19.3.1) · [文档 19.3](https://react.dev/versions) · [Next 16.5.1](https://github.com/vercel/next.js/releases/tag/v16.5.1) | 实验是浏览器端 React；服务器组件、缓存和再生成在 Next 语境讨论 |
| Vue / Nuxt | [Vue 3.5.47](https://github.com/vuejs/core/releases) · [Nuxt 4.7.1](https://github.com/nuxt/nuxt/releases) | 按 Vue 3.5 SFC，3.6 预发布特性不作为前提 |
| Angular | [Angular 22.3.3](https://github.com/angular/angular/releases) · [支持政策](https://angular.dev/reference/releases) | CLI 与 core 主版本对齐；standalone、模板控制流、Signals |
| Svelte / SvelteKit | [Svelte 5.60.2](https://github.com/sveltejs/svelte/releases) · [Kit 3.5.2](https://github.com/sveltejs/kit/releases) | 写 Runes 新语法；整合示例的 `createContext` 要求 5.40+ |
| Solid | [solid-js 与 @solidjs/web 2.0.5](https://github.com/solidjs/solid/releases) · [2.0 公告](https://www.solidjs.com/blog/solid-2-0-the-long-hold/) | **已发布的 SolidStart 2 使用 Solid 1**。新应用采用 Solid 2 的 Vite start 模式；见[迁移说明](https://docs.solidjs.com/migration/from-solid-start/) |
| 工具 | [TypeScript 7.0.2](https://github.com/microsoft/TypeScript/releases) · [Vite 8.4.2](https://github.com/vitejs/vite/releases) · [Tailwind 4](https://tailwindcss.com/docs/upgrade-guide) | 新版可用不等于现有工程可直接升级；工具遵守框架的兼容范围 |
| 其他路线 | [Preact 11.3.0](https://github.com/preactjs/preact/releases) · [Lit 3.3.3](https://github.com/lit/lit/releases) · [Qwik 2.0.0-rc.6](https://github.com/QwikDev/qwik/releases) | Qwik 此处是预发布记录，2.0 正式版状态待核 |

**实验环境建议。** 在这些版本的交集内，可从 Node **24.15.0 起的 24.x** 与自带 npm 开始。Angular 22 的[官方兼容矩阵](https://angular.dev/reference/versions)限定 TypeScript 为 `>=6.0.0 <6.1.0`；即便 [TypeScript 官方](https://www.typescriptlang.org/download/)已有 7.0，也不要在五套项目统一升级。保留各模板生成的本地版本。若未来执行时 `@latest` 已跨大版本，先核对该版本迁移指南；要复现已有仓库，应使用仓库的锁文件。

**版本检查命令（未验证）**，进入各项目后使用：

```bash
node --version
npm --version
npm ls --depth=0
npm run
```

`npm run` 不带脚本名可列出可用脚本。第一次安装后提交 `package.json`、`package-lock.json` 和运行时版本约定。换机器或 CI 在已有锁文件的干净工作区使用 [`npm ci`](https://docs.npmjs.com/cli/commands/npm-ci/)。`@latest` 选择的是执行当天的生成器，不能替代锁文件。

### 1.3 更新机制、组件模型与共享状态

**虚拟 DOM** 是描述目标 UI 的数据结构；**细粒度响应式**描述一个值变化后能定位到多小的依赖范围；**Signals** 通常把读取、写入和依赖通知组织成一个可观察值；**编译优化**指在构建时就找出静态结构和可能变化的绑定。这些概念可以共存，例如 Vue 既追踪响应式依赖，也会生成带优化提示的虚拟节点。

| 栈 | 组件与更新路径 | 只改次数时，筛选计算会怎样 | 共享与复用的典型落点 |
|---|---|---|---|
| [React](https://react.dev/learn/render-and-commit) | 函数组件返回 JSX；状态快照 → 安排 render → 协调元素树 → commit 必要修改 | 本例在同一组件直接调用过滤函数，未被优化时会重算；可拆组件或测量后缓存 | Context、reducer、Redux Toolkit；自定义 Hook、children |
| [Vue](https://vuejs.org/guide/extras/rendering-mechanism.html) | SFC 模板编译成渲染函数；代理和 ref 追踪依赖；常规渲染器用 VDOM、静态提升和动态标记 | 使用 `computed` 时输入未变可复用；组件渲染和计算属性执行是两件事 | provide/inject、Pinia；组合式函数、插槽 |
| [Angular](https://angular.dev/guide/signals) | 类与模板编译，视图检查与依赖注入协作；模板读 signal 可登记依赖；按需配合 RxJS | 模板可能再次受检，但 `computed` 在依赖不变时复用结果；不能把 signal 简化成每次只改一个 DOM 节点 | 根/局部 Service、Signals、RxJS、NgRx；投影、指令 |
| [Svelte](https://svelte.dev/docs/svelte/what-are-runes) | 编译器识别 `$state` 等语法，运行期追踪读取和更新绑定；常规路径不做通用 VDOM 树比对 | `$derived` 只因读过的依赖而失效，使用时重新求值 | Context、stores、`.svelte.ts`；snippets |
| [Solid](https://docs.solidjs.com/concepts/reactivity/) | JSX 编译到细粒度绑定；组件通常按实例初始化一次，后续由响应式计算更新读取位置 | 计数不是 `createMemo` 的依赖，变化不触发筛选；组件重新挂载是另一回事 | Context、signals、stores；组合函数和 JSX 回调 |

**三个旁支，分别解决不同问题。**

- [Qwik 的 resumability](https://qwik.dev/docs/concepts/resumable/)：把恢复页面需要的状态和事件引用序列化，推迟下载和执行部分逻辑。适合首屏几乎都是内容而交互分散的候选场景。实测第一次交互延迟、序列化数据量和第三方组件能否延后执行；“可恢复”不表示没有 JS。
- [Preact 11](https://preactjs.com/blog/preact-11/)：轻量 VDOM 与 JSX 路线，可通过 [compat](https://preactjs.com/guide/v11/differences-to-react/) 尝试复用 React 生态，另有可选 Signals。适合嵌入式小部件。要用实际组件库检查兼容性，不能把 React 私有行为、服务端生态或所有插件视为等价。
- [Lit](https://lit.dev/docs/components/overview/)：把组件做成浏览器可注册的自定义元素，响应式属性改变后更新模板。适合多个宿主框架共享仪表、图标、设计系统。先约定属性与特性映射、CustomEvent、Shadow DOM 样式边界和表单接入；页面路由与数据访问仍需另选。

### 1.4 学习成本、生态与招聘：把证据和判断分开

下表的学习成本是对已有编程基础、尚未深入某一框架的读者的**教学判断**。岗位一列是一个有地理边界的外部观测，不推断中国或全球市场。

| 栈 | 入门容易在哪，进阶卡在哪 | 生态选型应核对什么 | 英国长期岗位中提及该技能的样本 |
|---|---|---|---|
| React | 函数和 JSX 上手直接；快照、闭包、Effect 与服务端边界需要练习 | 组件库和应用框架可选项多，需统一路由、缓存与表单约定 | [1,484 条，至 2026-12-09](https://www.itjobswatch.co.uk/jobs/uk/react.do) |
| Vue | 熟悉 HTML 可很快进入模板；要掌握 ref 解包和响应性边界 | Vue Router、Pinia 能减少起步决策，核对所需图表与表格的 Vue 支持 | [383 条，至 2026-12-08](https://www.itjobswatch.co.uk/jobs/uk/vue.js.do) |
| Angular | 起步需要模板、注入器和 CLI；有后端 DI 背景者可迁移经验 | 路由、表单、HTTP 边界统一，关注版本同步、RxJS 和已有团队约定 | 待核；[AngularJS](https://www.itjobswatch.co.uk/jobs/uk/angularjs.do) 与 [Angular 2 标签](https://www.itjobswatch.co.uk/jobs/uk/angular%202.do) 都不能代表全部现代 Angular 职位 |
| Svelte | 文件接近 HTML；要识别 Runes 与旧语法、Kit 服务端边界 | 先查关键第三方包是否支持 Svelte 5、Kit 和目标适配器 | [10 条，至 2026-12-08](https://www.itjobswatch.co.uk/jobs/uk/svelte.do) |
| Solid | JSX 熟悉，追踪上下文、批处理、异步边界要重新学 | 逐个核对关键库对 Solid 2 的支持，确认是否能自行维护适配 | 待核；未拿到同口径 SolidJS 序列，搜索普通英语单词 solid 会引入误报 |

**如何读这组数。** 来源是第三方 IT Jobs Watch 的英国 permanent jobs 统计，均为各截止日前滚动六个月，截止日相差一天。页面会滚动更新；表中是查阅快照。这是职位文本里的技能提及数，一个职位能同时提多种框架，也可能仅列作加分项。不能相加算份额，不能等同于独立公司数或已录用人数。[Stack Overflow 2026](https://survey.stackoverflow.co/2026/technology/) 和 [State of JS 2025](https://2025.stateofjs.com/en-US/libraries/front-end-frameworks/) 是开发者调查，回答的是受访者使用或偏好问题。

如果招聘是硬条件，按目标城市、职级、远程政策和同一时间窗重新取样；按公司、岗位与描述去重，分开记录“必须”“任选其一”“加分”。同时找一位现有同事限时做一次代码评审。岗位供给能提示招聘风险，评审更能暴露交接风险。

### 1.5 性能和包体积：先写出能被否证的假设

| 栈 | 生产首屏要拆开看的成本 | 高频更新容易漏看的成本 | 最有信息量的对照 |
|---|---|---|---|
| React | React DOM、路由、页面依赖，采用元框架时还有客户端边界和数据载荷 | 组件重算、Context 扩散、无效 memo | 计数器单独下沉，比较列表 render 和 commit |
| Vue | 运行时、SFC 产物、组件库；确认没带不必要的运行时模板编译器 | 大型深层代理、深度侦听、过宽的依赖 | 只读大快照试 `shallowRef` 并整体替换，核对语义再比较 |
| Angular | 应用中真正引入的路由、表单、共享依赖与首屏块 | 模板中直接运行昂贵函数、无效订阅 | 派生值改为 computed，再测懒路由前后 |
| Svelte | 编译生成的每页代码加共享运行时，组件多时也会增长 | 大循环、密集 effect 和布局读写 | 分开测单组件小页与多页面真实入口 |
| Solid | 运行时、编译后的绑定、路由和适配库 | 大范围订阅、列表身份变化、每行计算 | 对比整表替换与复用身份，记录挂载次数和交互延迟 |

五套页面的实际压缩字节、交互延迟及内存均为**待核**。无统一构建、压缩、功能和设备就不报排名。第 10 章给出可复现的测量方法；第 8 章单列 SSR、SSG、ISR 和水合。

<a id="lab"></a>

## 2. 实验准备：共用数据，独立实现界面

### 2.1 怎么复制，才能第一次就看到结果

1. 从第 3–7 章选一个框架，在空目录执行该章脚手架命令。命令依次执行；开发服务器占用终端时，另开一个终端编辑。最短计数页面**不依赖**本章文件。推荐先跑它，排除环境问题。
2. 做整合版时，在**该项目**增加下面两个文件。`public` 在项目根，`lab.ts` 与导入它的页面同目录。保留脚手架自带的 HTML、插件和编译设置。第 7 章若模板没建 `public`，手工创建即可。
3. 用该框架的整合版**覆盖**最短页面，补齐标明的子文件。不要把两个版本粘在同一文件里。五个项目互不依赖，也无须同时创建。
4. 打开终端给出的本地 HTTP 地址，先访问同源的 `/devices.json`，确认看到 JSON 数组，再打开首页。不要用 `file://` 双击源码。示例按部署在站点根路径编写；部署到子目录时给数据 URL 加正确的 base。
5. 页面不自动请求。按下「加载设备」再开始操作。所有“登记”仅在内存中回显，刷新即清空；它不是写入后端的借用记录。

| 动手前先猜 | 本实验选定的语义 | 为什么这样定 |
|---|---|---|
| 计数是谁的？ | 根页面局部状态，初始 0 | 观察 setter、属性赋值和 signal 写法 |
| 筛选后原数组要不要变？ | 不变，原数组和输入是唯一事实来源 | 筛选结果可随时重算，不能让两个副本漂移 |
| 点击一行由谁记住选择？ | 子行报告事件，父页面保存选择，筛掉该行也不清除 | 区分“选中”与“当前可见” |
| 名字什么时候校验？ | 提交时校验；再次编辑清除旧反馈 | 错误必须对应当前值 |
| 两个请求冲突听谁的？ | 只允许**最后发出**的请求提交；重载丢弃旧列表 | 可稳定复现慢响应覆盖问题 |
| 密度从哪来？ | 每个应用根一份，按钮和每行共享；本例只切换密度文字 | 不用逐层传 props，也不使用进程级可变单例 |

### 2.2 数据文件：三个固定样本

**文件：`public/devices.json`。** 本地静态数据，避免第三方接口限流、跨域或临时下线。测试数据和延时均为教学设定。

```json
[
  { "id": 1, "name": "示波器" },
  { "id": 2, "name": "矢量网络分析仪" },
  { "id": 3, "name": "误码仪" }
]
```

### 2.3 公用 TypeScript 模块：请求也要有所有者

**文件：`src/lab.ts`。** 五个框架使用同一文件。这里有意只共享不依赖 UI 的逻辑：校验、过滤、JSON 解析、请求竞态。何时启动、何时清理、如何把状态映射到 DOM，在五个页面各自实现。框架集成未验证；模块自检范围见开头。

```ts
export type Device = { id: number; name: string }
export type LoadState = {
  status: 'idle' | 'loading' | 'success' | 'error'
  rows: Device[]
  error: string
}

export function filterDevices(rows: readonly Device[], query: string): Device[] {
  const q = query.trim().toLowerCase()
  return rows.filter(row => row.name.toLowerCase().includes(q))
}

export function nameError(value: string): string {
  const length = Array.from(value.trim()).length
  return length >= 2 && length <= 20 ? '' : '请输入 2–20 个字符'
}

function isDevice(value: unknown): value is Device {
  return typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'number' && Number.isSafeInteger(value.id) &&
    'name' in value && typeof value.name === 'string' && value.name.trim() !== ''
}

function parseDevices(value: unknown): Device[] {
  if (!Array.isArray(value) || !value.every(isDevice)) {
    throw new Error('设备格式错误')
  }
  if (new Set(value.map(item => item.id)).size !== value.length) {
    throw new Error('设备 ID 重复')
  }
  return value
}

export function createLoader() {
  let generation = 0
  let active: AbortController | undefined

  function cancel() {
    generation += 1
    active?.abort()
    active = undefined
  }

  async function run(fail: boolean, publish: (next: LoadState) => void) {
    cancel() // 先撤销旧请求的提交资格，再启动新请求
    const mine = generation
    const controller = new AbortController()
    active = controller
    publish({ status: 'loading', rows: [], error: '' })

    let next: LoadState
    try {
      // 人为加一个不可取消的延时，故意让“模拟失败”更慢。
      await new Promise<void>(resolve => setTimeout(resolve, fail ? 1200 : 350))
      if (mine !== generation) return
      const response = fail
        ? new Response(null, { status: 503 }) // 本地合成，不需要故障服务器
        : await fetch('/devices.json', { signal: controller.signal, cache: 'no-store' })
      if (!response.ok) throw new Error('HTTP ' + response.status)
      const json: unknown = await response.json()
      next = { status: 'success', rows: parseDevices(json), error: '' }
    } catch (error) {
      if (mine !== generation || controller.signal.aborted) return
      next = {
        status: 'error', rows: [],
        error: error instanceof Error ? error.message : '请求失败'
      }
    } finally {
      if (mine === generation) active = undefined
    }
    // 也防成功路径：异步解析可能很晚才结束。
    if (mine === generation) publish(next)
  }

  return { run, cancel }
}
```

**读懂这段代码的三个细节。**

- `response.json()` 读到的是不可信输入。`as Device[]` 只能让类型检查器相信你；这里先判数组、字段和唯一 ID。重复 ID 会同时破坏列表身份和按 ID 选中这两份契约。`Array.from` 数的是 Unicode 码点；带组合符或多个码点的 emoji 可能不是用户眼中的一个字形。
- `fetch` 收到 404/503 通常仍返回 Response，要自己检查 `ok`。本例用合成 503 走相同分支。真实网络失败、非 JSON 和校验错误也会进入错误状态。生产中应把内部错误转成适合用户阅读的消息，并把诊断信息留给日志。
- `abort` 节约网络资源，序号决定谁有资格提交。二者解决不同问题。这里的短定时器会自然到期，但旧任务过期后不能再发请求或更新页面。不要让旧请求在 `finally` 无条件清掉新请求的 loading。每个页面实例创建一次 loader，卸载时取消；若要并行加载互不相关的资源，应按资源分别持有 loader。

参考：[Fetch 标准](https://fetch.spec.whatwg.org/) · [DOM AbortController](https://dom.spec.whatwg.org/#interface-abortcontroller) · [TypeScript 类型收窄](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Vite public 目录](https://vite.dev/guide/assets.html#the-public-directory)。

### 2.4 五个版本共用的验收卡

| 题 | 操作 | 可观察结果 | 失败时先查 |
|---|---|---|---|
| ① 计数 | 连点两次 +1 | 次数：2；筛选、密度不变 | 是否拿了旧快照，是否反复创建状态 |
| ② 列表与过滤 | 加载 → 在筛选设备中输入「仪」→「频谱」→ 清空 | 依次 3 行、2 行、无匹配、3 行 | 原数组是否被覆盖，行身份是否稳定 |
| ③ 父子通信 | 选择示波器，再筛选「误码」 | 父区仍显示「已选：示波器」，列表仅 1 行 | 子组件是否直接改了传入对象，或把选择保存在了行内 |
| ④ 表单 | 提交一个空格，再改为「  小林  」并回车 | 显示明确错误，编辑时清除，再显示「已登记：小林」；不刷新 | submit 默认行为、受控值、错误关联 |
| ⑤ 异步 | 模拟失败 → 等到 HTTP 503 → 加载设备；再快速先失败后加载 | loading → error → 可重试；后一轮最终成功，等待慢任务结束也不反转 | 静态文件路径、`ok`、提交序号 |
| ⑥ 共享状态 | 切换密度；清空筛选；再次切换 | 父区和当前所有行同步切为紧凑/标准，新出现的行也一致 | 是否在每行分别创建状态；Provider 是否包住消费者 |

第二轮再做一个破坏性很小的实验：临时把 JSON 第二行的 `id` 改成 1。重新加载应显示「设备 ID 重复」，恢复为 2 后重试应成功。这样能区分“接口可达”和“数据满足页面契约”。

<a id="react"></a>

## 3. React 19：每次渲染看到一份快照

**验证状态：命令与两个页面均未验证。** 这里用 [React 官方从零搭建示例](https://react.dev/learn/build-a-react-app-from-scratch) 的 Vite 路线，目的是看清浏览器组件，不引入路由和服务端渲染。

### 3.1 第一个页面

```bash
npm create vite@latest lab-react -- --template react-ts
cd lab-react
npm install
npm ls react react-dom
npm run dev
```

若脚手架询问是否代为安装并立即启动，选稍后手动执行。核对 `react` 和 `react-dom` 为匹配的 19.x。`index.html` 提供挂载点，`src/main.tsx` 创建 React 根并渲染 `App`，`vite.config.ts` 装配插件。保留入口，整体替换 **`src/App.tsx`**：

```tsx
import { useState } from 'react'

export default function App() {
  const [count, setCount] = useState(0)
  return (
    <main>
      <p>次数：{count}</p>
      <button type="button" onClick={() => setCount(n => n + 1)}>+1</button>
    </main>
  )
}
```

试把点击处理器换成 `() => { setCount(count + 1); setCount(count + 1) }`。从 0 开始，一次点击预期到 1：两次都要求替换为当前快照的 0 加 1。改为两次 `setCount(n => n + 1)` 才会到 2，因为更新队列把第一步的输出交给第二步。参见[更新队列](https://react.dev/learn/queueing-a-series-of-state-updates)。

### 3.2 整合版：一个 Context、一个 Hook、两个业务组件

加入第 2 章两个文件，然后**完整替换 `src/App.tsx`**。既有脚手架若有居中演示样式影响阅读，可清空 `src/index.css` 的演示规则。

```tsx
import {
  createContext, useContext, useEffect, useState, type FormEvent
} from 'react'
import {
  createLoader, filterDevices, nameError, type Device, type LoadState
} from './lab'

const Density = createContext<boolean | null>(null)

function useCompact() {
  const value = useContext(Density)
  if (value === null) throw new Error('缺少密度提供者')
  return value
}

function useDevices() {
  const [state, setState] = useState<LoadState>({
    status: 'idle', rows: [], error: ''
  })
  // 传入工厂；重渲染时复用已保存的 loader，不在这里发请求。
  const [loader] = useState(createLoader)
  useEffect(() => () => loader.cancel(), [loader])

  function load(fail: boolean) {
    void loader.run(fail, setState)
  }
  return { state, load }
}

function DeviceRow({ device, onChoose }: {
  device: Device
  onChoose: (device: Device) => void
}) {
  const compact = useCompact()
  return (
    <li>
      <button type="button" onClick={() => onChoose(device)}>
        选择 {device.name}
      </button>
      <span>{compact ? '紧凑' : '标准'}</span>
    </li>
  )
}

function Desk({ toggle }: { toggle: () => void }) {
  const compact = useCompact()
  const [count, setCount] = useState(0)
  const [selected, setSelected] = useState<Device | null>(null)
  const [query, setQuery] = useState('')
  const { state, load } = useDevices()
  // 三行数据直接算；这不是需要第二次 setState 的状态。
  const visible = filterDevices(state.rows, query)
  const [borrower, setBorrower] = useState('')
  const [problem, setProblem] = useState('')
  const [registered, setRegistered] = useState('')

  function edit(value: string) {
    setBorrower(value)
    setProblem('')
    setRegistered('')
  }

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const error = nameError(borrower)
    setProblem(error)
    setRegistered(error ? '' : borrower.trim())
  }

  return (
    <main>
      <h1>仪器借用台</h1>
      <p>次数：{count}</p>
      <button type="button" onClick={() => setCount(n => n + 1)}>+1</button>
      <p>密度：{compact ? '紧凑' : '标准'}</p>
      <button type="button" onClick={toggle}>切换密度</button>
      <p>已选：{selected?.name ?? '无'}</p>

      <button type="button" onClick={() => load(false)}>加载设备</button>
      <button type="button" onClick={() => load(true)}>模拟失败</button>
      {state.status === 'loading' && <p role="status">加载中…</p>}
      {state.status === 'error' && <p role="alert">{state.error}</p>}
      {state.status === 'success' && (
        <>
          <label htmlFor="query">筛选设备</label>
          <input id="query" value={query}
            onChange={e => setQuery(e.currentTarget.value)} />
          <ul>
            {visible.map(row =>
              <DeviceRow key={row.id} device={row} onChoose={setSelected} />
            )}
            {visible.length === 0 && <li>无匹配设备</li>}
          </ul>
        </>
      )}

      <form onSubmit={register} noValidate>
        <label htmlFor="borrower">借用人</label>
        <input id="borrower" value={borrower}
          onChange={e => edit(e.currentTarget.value)}
          aria-invalid={!!problem}
          aria-describedby={problem ? 'name-error' : undefined} />
        <button type="submit">提交</button>
        {problem && <p role="alert" id="name-error">{problem}</p>}
        {registered && <p role="status">已登记：{registered}</p>}
      </form>
    </main>
  )
}

export default function App() {
  const [compact, setCompact] = useState(false)
  return (
    <Density value={compact}>
      <Desk toggle={() => setCompact(previous => !previous)} />
    </Density>
  )
}
```

### 3.3 先跟踪一次选择，再跟踪一次请求

点击一行，子组件调用 `onChoose(device)`。这里传下来的正是父组件的 setter。父组件下次运行时拿到新的 `selected`；行从筛选结果消失也不会删除父状态。`key` 供 React 区分兄弟元素，不会作为普通 prop 传给组件，业务身份仍从 `device.id` 读取。

`useDevices()` 封装请求状态和清理。用户点击是请求的直接原因，所以在事件中调用 `load`。Effect 负责结束外部资源寿命。`useState(createLoader)` 传入的是纯初始化函数；开发环境 Strict Mode 可能额外调用以检查纯度，不能在初始化函数里启动请求。一个组件若调用两次这个 Hook，会得到**两份**状态；共享一份要把调用提升到共同祖先，再下发结果。

注意 `Density` 给的是原始布尔值。React 19 可以直接使用 `<Density value={…}>`；较老项目可见 `<Density.Provider>`。读取者要在提供者下面。把 `useCompact()` 提到同一个返回 Provider 的 `App` 内，读到的将是上一级 Context。

**容易踩的坑：** 不要在 `if`、循环或点击回调里临时调用 `useState`。不要用 Effect 同步 `visible`，否则会多一次渲染且短暂显示过期值。别把同一对象原地改完再传回 setter。若要验证渲染成本，先在 `Desk` 里统计过滤次数，再只在有测量依据时用 `useMemo(() => filterDevices(state.rows, query), [state.rows, query])`；启用了编译器时还要对照它已有的优化。

官方：[useState](https://react.dev/reference/react/useState) · [useContext](https://react.dev/reference/react/useContext) · [useEffect](https://react.dev/reference/react/useEffect) · [何时不需要 Effect](https://react.dev/learn/you-might-not-need-an-effect) · [列表与 key](https://react.dev/learn/rendering-lists)。

<a id="vue"></a>

## 4. Vue 3：让读取操作建立依赖

**验证状态：命令与两个页面均未验证。** 本节使用 Vue 3.5、组合式 API、单文件组件（SFC）和 `<script setup>`。若只熟悉 HTML，可以先读模板，再顺着事件名找回脚本。

### 4.1 第一个页面

```bash
npm create vite@latest lab-vue -- --template vue-ts
cd lab-vue
npm install
npm ls vue
npm run dev
```

这里采用 [Vite 的 vue-ts 模板](https://vite.dev/guide/) 以对齐实验。也可以另选 [Vue 官方 create-vue](https://vuejs.org/guide/quick-start.html) 的 `npm create vue@latest`，勾选 TypeScript；后续需要 Router、Pinia 或测试时可在向导一并选择。两条初始化路径任选其一。

`src/main.ts` 用 `createApp(App)` 挂载到 `index.html` 的 `#app`，`vite.config.ts` 注册 Vue 插件。保留二者，整体替换 **`src/App.vue`**：

```vue
<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
function add() {
  count.value++
}
</script>

<template>
  <main>
    <p>次数：{{ count }}</p>
    <button type="button" @click="add">+1</button>
  </main>
</template>
```

连点两下应看到 2。脚本中 `count` 是一个有身份的容器，读写 `.value` 才能经过其访问器。模板对这种顶层 ref 自动解包。这个规则不能推广到所有嵌套对象、数组和解构：先看你拿到的是 ref、代理对象还是取出的原始数值。

### 4.2 整合版：单向事件和跨层注入各管一件事

加入第 2 章两个文件，另写下列三个文件。把注入键放在模块里，是为了让提供者和读取者使用**同一个** Symbol。若两边分别写 `Symbol('density')`，即使描述一样，身份也不同。

**新建 `src/density.ts`**

```ts
import type { ComputedRef, InjectionKey } from 'vue'

// 表达子树读取密度的约定。每个根组件各自创建实际值。
export const densityKey: InjectionKey<ComputedRef<string>> = Symbol('density')
```

**新建 `src/DeviceRow.vue`**

```vue
<script setup lang="ts">
import { inject } from 'vue'
import type { Device } from './lab'
import { densityKey } from './density'

const props = defineProps<{ device: Device }>()
const emit = defineEmits<{ choose: [device: Device] }>()
const density = inject(densityKey)
if (!density) throw new Error('缺少密度提供者')
</script>

<template>
  <li>
    <button type="button" @click="emit('choose', props.device)">
      选择 {{ props.device.name }}
    </button>
    <span>{{ density }}</span>
  </li>
</template>
```

**替换 `src/App.vue`**

```vue
<script setup lang="ts">
import { computed, onUnmounted, provide, ref } from 'vue'
import DeviceRow from './DeviceRow.vue'
import { densityKey } from './density'
import {
  createLoader, filterDevices, nameError, type Device, type LoadState
} from './lab'

const count = ref(0)
const compact = ref(false)
const density = computed(() => compact.value ? '紧凑' : '标准')
provide(densityKey, density) // 传计算属性本身，不能只传当前字符串

const state = ref<LoadState>({ status: 'idle', rows: [], error: '' })
const query = ref('')
const selected = ref<Device | null>(null)
const visible = computed(() => filterDevices(state.value.rows, query.value))
const loader = createLoader()
onUnmounted(() => loader.cancel())

function load(fail: boolean) {
  void loader.run(fail, next => { state.value = next })
}

function choose(device: Device) {
  selected.value = device
}

const borrower = ref('')
const problem = ref('')
const registered = ref('')

function clearFeedback() {
  problem.value = ''
  registered.value = ''
}

function register() {
  const error = nameError(borrower.value)
  problem.value = error
  registered.value = error ? '' : borrower.value.trim()
}
</script>

<template>
  <main>
    <h1>仪器借用台</h1>
    <p>次数：{{ count }}</p>
    <button type="button" @click="count++">+1</button>
    <p>密度：{{ density }}</p>
    <button type="button" @click="compact = !compact">切换密度</button>
    <p>已选：{{ selected?.name ?? '无' }}</p>

    <button type="button" @click="load(false)">加载设备</button>
    <button type="button" @click="load(true)">模拟失败</button>
    <p v-if="state.status === 'loading'" role="status">加载中…</p>
    <p v-else-if="state.status === 'error'" role="alert">{{ state.error }}</p>
    <template v-else-if="state.status === 'success'">
      <label for="query">筛选设备</label>
      <input id="query" v-model="query" />
      <ul>
        <DeviceRow v-for="row in visible" :key="row.id"
          :device="row" @choose="choose" />
        <li v-if="visible.length === 0">无匹配设备</li>
      </ul>
    </template>

    <form novalidate @submit.prevent="register">
      <label for="borrower">借用人</label>
      <input id="borrower" v-model="borrower" @input="clearFeedback"
        :aria-invalid="problem ? 'true' : 'false'"
        :aria-describedby="problem ? 'name-error' : undefined" />
      <button type="submit">提交</button>
      <p v-if="problem" id="name-error" role="alert">{{ problem }}</p>
      <p v-if="registered" role="status">已登记：{{ registered }}</p>
    </form>
  </main>
</template>
```

### 4.3 给计算属性加一个观测点

把 `visible` 的函数体暂时改成下方写法，打开控制台。加载后点计数按钮，筛选计算不应因为这个独立计数而重复。输入一个新筛选词，下一次模板读取时会看到新的计数。中文输入法组合期间，原生文本输入的 `v-model` 通常等组合结束才同步，做实时联想时要考虑这个差异。

```ts
const visible = computed(() => {
  console.count('执行筛选')
  return filterDevices(state.value.rows, query.value)
})
```

`:device` 传对象；`@choose` 监听子组件显式发出的事件。组件自定义事件不会自动沿祖先链冒泡。密度却是多个层次都需要的只读值，所以用 `provide/inject`，把修改集中在提供者。复杂业务需要跨页动作、调试记录或插件时再考虑 Pinia。

**常见坑：** 普通 `reactive({ n: 0 })` 若解构成局部原始值 `n`，再读这个局部变量不会重新经过代理。可用 `toRefs` 或保留 `obj.n`。Vue 3.5 的 `<script setup>` 对直接从 `defineProps` 解构的变量有特定编译转换，不能把这条例外套给任意对象。`computed` 中不要发请求；要跟随某个变化同步外部资源才用 `watch`，并在新一轮开始前清理旧工作。

官方：[响应性原理](https://vuejs.org/guide/extras/reactivity-in-depth.html) · [计算属性](https://vuejs.org/guide/essentials/computed.html) · [表单绑定](https://vuejs.org/guide/essentials/forms.html) · [组件事件](https://vuejs.org/guide/components/events.html) · [依赖注入](https://vuejs.org/guide/components/provide-inject.html) · [Vue 3.5 例外](https://blog.vuejs.org/posts/vue-3-5)。

<a id="angular"></a>

## 5. Angular 22：用依赖注入决定共享范围

**验证状态 · 未验证。** 本节命令、最小页面和整合页均未实际安装、编译或运行。示例采用 Angular 22 的 standalone 组件，使用 [CLI 的 `ng new` 选项](https://angular.dev/cli/new)。按[官方兼容矩阵](https://angular.dev/reference/versions)，可以用 Node 24.15.0 或更高的 24.x，保留脚手架选择的 TypeScript 6.0.x。

### 5.1 先让一个按钮工作

```bash
npx --yes @angular/cli@22 new lab-angular --standalone --ssr=false --routing=false --skip-tests --style=css --package-manager=npm --defaults
cd lab-angular
npm start
```

打开终端打印的地址。保留 `src/index.html` 中的 `<app-root>`，它要与下方 `selector` 一致。`angular.json` 管构建目标，`src/main.ts` 是浏览器入口，`src/app/` 放脚手架生成的组件。本节直接替换入口，用 [`bootstrapApplication`](https://angular.dev/api/platform-browser/bootstrapApplication) 挂载新根组件，原生成组件不再参与渲染。此写法适用于刚创建的练习项目。向已有项目移植时，请保留原有的路由、HTTP 等启动配置。

将 `src/main.ts` 替换为以下内容。

```ts
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <p>次数：{{ count() }}</p>
    <button type="button" (click)="add()">+1</button>
  `,
})
class App {
  readonly count = signal(0);
  add() { this.count.update(n => n + 1); }
}

bootstrapApplication(App).catch(console.error);
```

连点两下，预期看到“次数：2”。模板中的 `count()` 读取值并建立依赖，`update` 接收上一次的值。字段上的 `readonly` 限制重新赋值给字段，仍允许通过 Signal 的 API 更新其中的数值。

### 5.2 仪器借用台

将公共文件放到 `src/lab.ts`，再用下方代码**整体替换** `src/main.ts`。阅读时先看根组件的 `<device-row>` 标签，找出父组件交给子组件的值，再找到子组件发回的事件。对比两处 `inject(Density)`，看密度值如何跨过这条父子通信链路。

```ts
import {
  Component, DestroyRef, Injectable, computed, inject, input, output, signal,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  createLoader, filterDevices, nameError, type Device, type LoadState,
} from './lab';

@Injectable({ providedIn: 'root' })
class Density {
  private readonly compact = signal(false);
  readonly label = computed(() => this.compact() ? '紧凑' : '标准');
  toggle() { this.compact.update(value => !value); }
}

@Component({
  selector: 'device-row',
  standalone: true,
  template: `
    <button type="button" (click)="choose.emit(device())">
      选择 {{ device().name }}
    </button>
    <span>{{ density.label() }}</span>
  `,
})
class DeviceRow {
  readonly device = input.required<Device>();
  readonly choose = output<Device>();
  readonly density = inject(Density);
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DeviceRow],
  template: `
    <main>
      <h1>仪器借用台</h1>
      <p>次数：{{ count() }}</p>
      <button type="button" (click)="add()">+1</button>

      <p>密度：{{ density.label() }}</p>
      <button type="button" (click)="density.toggle()">切换密度</button>
      <p>已选：{{ selected()?.name ?? '无' }}</p>

      <button type="button" (click)="load(false)">加载设备</button>
      <button type="button" (click)="load(true)">模拟失败</button>
      @switch (state().status) {
        @case ('loading') { <p role="status">加载中…</p> }
        @case ('error') { <p role="alert">{{ state().error }}</p> }
        @case ('success') {
          <label for="query">筛选设备</label>
          <input id="query" #search [value]="query()"
                 (input)="query.set(search.value)">
          <ul>
            @for (row of visible(); track row.id) {
              <li>
                <device-row [device]="row" (choose)="selected.set($event)" />
              </li>
            } @empty {
              <li>无匹配设备</li>
            }
          </ul>
        }
      }

      <form novalidate (submit)="register($event)">
        <label for="borrower">借用人</label>
        <input id="borrower" #field [value]="borrower()"
               (input)="edit(field.value)"
               [attr.aria-invalid]="problem() ? 'true' : null"
               [attr.aria-describedby]="problem() ? 'name-error' : null">
        <button type="submit">提交</button>
        @if (problem()) {
          <p id="name-error" role="alert">{{ problem() }}</p>
        }
        @if (registered()) {
          <p role="status">已登记：{{ registered() }}</p>
        }
      </form>
    </main>
  `,
})
class App {
  readonly count = signal(0);
  readonly density = inject(Density);
  readonly selected = signal<Device | null>(null);
  readonly state = signal<LoadState>({ status: 'idle', rows: [], error: '' });
  readonly query = signal('');
  // 保留原始数据，筛选结果只由这两个输入决定。
  readonly visible = computed(() => filterDevices(this.state().rows, this.query()));
  readonly borrower = signal('');
  readonly problem = signal('');
  readonly registered = signal('');
  private readonly loader = createLoader();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.loader.cancel());
  }

  add() { this.count.update(n => n + 1); }

  load(fail: boolean) {
    // 两个按钮共用一个加载器，它才能识别先后请求。
    void this.loader.run(fail, next => this.state.set(next));
  }

  edit(value: string) {
    this.borrower.set(value);
    this.problem.set('');
    this.registered.set('');
  }

  register(event: Event) {
    event.preventDefault();
    const value = this.borrower();
    const error = nameError(value);
    this.problem.set(error);
    this.registered.set(error ? '' : value.trim());
  }
}

bootstrapApplication(App).catch(console.error);
```

### 5.3 沿着一次点击读懂模板

1. 点击“加载设备”，`state.set(next)` 把异步回调写进 Signal。`@switch` 切换页面分支。在成功分支里打字时，[`computed`](https://angular.dev/guide/signals) 会在下次读取时按需重算筛选结果。[`@for` 的 `track row.id`](https://angular.dev/guide/templates/control-flow) 帮 Angular 把仍在列表里的同一台仪器与原视图对应起来。
2. 点击“选择 示波器”。方括号把对象传给 [`input.required<Device>()`](https://angular.dev/guide/components/inputs)，圆括号监听 [`output<Device>()`](https://angular.dev/guide/components/outputs) 发出的对象。这里的 `$event` 是一条设备记录。表单的 `(submit)` 则来自原生 DOM，收到的是浏览器事件。
3. 点击“切换密度”。预期父区和所有设备行一起显示“紧凑”。试着只在 `DeviceRow` 装饰器中加入 `providers: [Density]`，每一行就会获得自己的实例，父区按钮再也改不到它们。撤销这行即可恢复。这个实验能直接观察[服务的提供范围](https://angular.dev/guide/di/defining-dependency-providers)。
4. 用一个字提交，预期读到错误。再输入第二个字，旧反馈立即清空，重新提交才显示登记结果。这里用 `#field` 拿到类型明确的输入元素，避免直接读取类型较宽的 `$event.target.value`。

常见问题有三个。漏写根组件的 `imports: [DeviceRow]` 会让模板找不到子组件。在每次点击时重建加载器会割裂请求顺序。在普通点击处理器中临时调用 `inject` 也会出错，应在字段初始化或构造时注入，像这里用 [`DestroyRef`](https://angular.dev/api/core/DestroyRef) 在组件销毁时统一取消请求。

<a id="svelte"></a>

## 6. Svelte 5：从一条赋值追到页面更新

**验证状态 · 未验证。** 本节命令、最小页面和整合页均未实际安装、编译或运行。这里用 [Vite 的 `svelte-ts` 模板](https://vite.dev/guide/)，不需要 SvelteKit。整合页使用 [`createContext`](https://svelte.dev/docs/svelte/context)，因此请确认安装的是 Svelte 5.40 或以上的 5.x。

### 6.1 先让一个按钮工作

```bash
npm create vite@latest lab-svelte -- --template svelte-ts
cd lab-svelte
npm install
npm ls svelte
npm run dev
```

如果向导询问是否立即安装并运行，可以选择稍后自行执行上述命令。`index.html` 提供挂载点，`src/main.ts` 负责挂载，`src/App.svelte` 是根组件，`vite.config.ts` 启用 Svelte 编译插件。保留入口，替换 `src/App.svelte`。

```svelte
<script lang="ts">
  let count = $state(0);
</script>

<p>次数：{count}</p>
<button type="button" onclick={() => count++}>+1</button>
```

连点两下，预期看到“次数：2”。[`$state`](https://svelte.dev/docs/svelte/$state) 是编译器识别的 rune，代码里可以像普通数字那样读写 `count`，不用导入 `$state`。试在声明下添加 `let doubled = $derived(count * 2);`，再给按钮后面加上 `<p>两倍：{doubled}</p>`，观察一次点击如何同时更新两个值。

### 6.2 仪器借用台

准备公共的 `src/lab.ts`，再写下方三个文件。先分清“大家如何找到密度设置”和“密度值由谁创建”。普通的 `.ts` 文件只保存一对查找和设置 Context 的函数，真正可变的对象由每个根组件自己创建。

**新建 `src/density.ts`**

```ts
import { createContext } from 'svelte';

// 子组件只需要读取。根组件仍持有自己创建的可写对象。
type Density = { readonly compact: boolean };
export const [getDensity, setDensity] = createContext<Density>();
```

**新建 `src/DeviceRow.svelte`**

```svelte
<script lang="ts">
  import type { Device } from './lab';
  import { getDensity } from './density';

  type Props = {
    device: Device;
    onChoose: (device: Device) => void;
  };

  let { device, onChoose }: Props = $props();
  const density = getDensity();
</script>

<button type="button" onclick={() => onChoose(device)}>
  选择 {device.name}
</button>
<span>{density.compact ? '紧凑' : '标准'}</span>
```

**整体替换 `src/App.svelte`**

```svelte
<script lang="ts">
  import { onDestroy } from 'svelte';
  import DeviceRow from './DeviceRow.svelte';
  import { setDensity } from './density';
  import {
    createLoader, filterDevices, nameError, type Device, type LoadState,
  } from './lab';

  let count = $state(0);
  const density = $state({ compact: false });
  setDensity(density); // 传递对象本身，子组件将持续读取同一个代理。

  let selected = $state<Device | null>(null);
  let requestState = $state<LoadState>({ status: 'idle', rows: [], error: '' });
  let query = $state('');
  let visible = $derived(filterDevices(requestState.rows, query));
  const loader = createLoader();
  onDestroy(() => loader.cancel());

  function load(fail: boolean) {
    void loader.run(fail, next => { requestState = next; });
  }

  let borrower = $state('');
  let problem = $state('');
  let registered = $state('');

  function clearFeedback() {
    problem = '';
    registered = '';
  }

  function register(event: Event) {
    event.preventDefault();
    problem = nameError(borrower);
    registered = problem ? '' : borrower.trim();
  }
</script>

<main>
  <h1>仪器借用台</h1>
  <p>次数：{count}</p>
  <button type="button" onclick={() => count++}>+1</button>

  <p>密度：{density.compact ? '紧凑' : '标准'}</p>
  <button type="button" onclick={() => density.compact = !density.compact}>
    切换密度
  </button>
  <p>已选：{selected?.name ?? '无'}</p>

  <button type="button" onclick={() => load(false)}>加载设备</button>
  <button type="button" onclick={() => load(true)}>模拟失败</button>
  {#if requestState.status === 'loading'}
    <p role="status">加载中…</p>
  {:else if requestState.status === 'error'}
    <p role="alert">{requestState.error}</p>
  {:else if requestState.status === 'success'}
    <label for="query">筛选设备</label>
    <input id="query" bind:value={query} />
    <ul>
      {#each visible as row (row.id)}
        <li>
          <DeviceRow device={row} onChoose={device => selected = device} />
        </li>
      {:else}
        <li>无匹配设备</li>
      {/each}
    </ul>
  {/if}

  <form novalidate onsubmit={register}>
    <label for="borrower">借用人</label>
    <input
      id="borrower"
      bind:value={borrower}
      oninput={clearFeedback}
      aria-invalid={problem ? 'true' : undefined}
      aria-describedby={problem ? 'name-error' : undefined}
    />
    <button type="submit">提交</button>
    {#if problem}
      <p id="name-error" role="alert">{problem}</p>
    {/if}
    {#if registered}
      <p role="status">已登记：{registered}</p>
    {/if}
  </form>
</main>
```

### 6.3 看清哪些读取会跟着变

1. 加载成功后，输入“矢量”，列表应只保留“矢量网络分析仪”。[`bind:value`](https://svelte.dev/docs/svelte/bind) 同步输入框和变量，[`$derived`](https://svelte.dev/docs/svelte/$derived) 追踪计算过程中同步读取的状态。清空关键字即可恢复列表，无须备份上一次筛选结果。[`(row.id)`](https://svelte.dev/docs/svelte/each) 让 Svelte 按设备身份复用仍存在的行。
2. 选择示波器后改筛选词，预期“已选：示波器”仍然保留。子组件通过 [`$props()`](https://svelte.dev/docs/svelte/$props) 取得设备对象和回调，点击后父组件保存结果。即使该行被移除，父组件里的 `selected` 仍在。
3. 切换密度后，过滤掉一行再让它出现。新行会从同一个祖先读取当前设置。可尝试把子组件中的 `const density = getDensity()` 改成 `const { compact } = getDensity()`，模板也改为读 `compact`。这里取到的是一次性的布尔值，已存在的行将不再跟随变化。恢复对 `density.compact` 的读取，或使用 `$derived(density.compact)` 即可。
4. 提交一个空白名字，再输入有效姓名。输入处理器只清反馈，提交处理器才读取并校验姓名。这样即使同一事件的 `oninput` 先于绑定更新执行，也不会读到旧值。最后试着连续点击“模拟失败”和“加载设备”，预期最终只看到后者的结果。[组件销毁](https://svelte.dev/docs/svelte/lifecycle-hooks)时会取消尚未完成的请求。

请求变量特意命名为 `requestState`，避免局部变量 `state` 与 `$state` 形成 [store 和 rune 的同名歧义](https://svelte.dev/docs/svelte/compiler-warnings#store_rune_conflict)。迁移旧代码时留意 [Svelte 5 事件与组件回调的变化](https://svelte.dev/docs/svelte/v5-migration-guide)。本例里小写 `onclick` 是 DOM 事件属性，`onChoose` 是自定义组件参数，名字由组件接口约定。要抽出含有 runes 的逻辑时使用 `.svelte.ts` 或 `.svelte.js`，上面的 `density.ts` 可以用普通后缀，因为它只调用了常规函数。

<a id="solid"></a>

## 7. Solid 2：沿着读取位置理解更新

> **未验证**　以下命令、计数器和六题页面按 Solid 2 官方 API 编写，未实际安装、编译或在浏览器运行。观察项均为预期结果。

### 7.1 从空目录到第一个按钮

在准备放项目的目录执行第一条命令，交互时填 `lab-solid`，选 Solid 2 的 **bare**、TypeScript 和 npm。若脚手架已安装依赖，可跳过 `npm install`。下面直接用项目内的 Vite 启动，打开终端打印的本地网址。

```bash
npm init solid@latest
cd lab-solid
npm install
npm ls solid-js @solidjs/web @solidjs/vite-plugin
npx vite
```

核对 `solid-js` 的主版本为 2。`bare` 适合这个单页实验。`vite.config.ts` 启用插件的 start 模式，插件生成挂载入口。`src/Document.tsx` 管文档外壳，`src/App.tsx` 容纳应用。保留模板其余文件，先只替换 `src/App.tsx`。

官方资料见 [快速开始](https://docs.solidjs.com/getting-started/quick-start/)、[模板区别](https://docs.solidjs.com/getting-started/project-shapes/) 与 [手动搭建时的入口差异](https://docs.solidjs.com/getting-started/manual-setup/)。

```tsx
import { createSignal } from "solid-js";

export default function App() {
  const [count, setCount] = createSignal(0);
  return (
    <main>
      <p>次数：{count()}</p>
      <button type="button" onClick={() => setCount(n => n + 1)}>+1</button>
    </main>
  );
}
```

点击两次后应显示“次数：2”。试着在 `App` 开头加一句 `console.count("App 初始化")`，再连续点击按钮。忽略热更新或重新挂载，点击只会更新读过 `count()` 的动态文本，组件函数无需随每次点击重新执行。`count` 是访问器，`count()` 才读取值。函数式 setter 用上一次待提交的结果计算下一次值。

### 7.2 仪器借用台 · 六题整合

把公共模块放到 `src/lab.ts`，按公共实验说明放好设备数据，再用下列内容**整体替换** `src/App.tsx`。`App` 持有每个应用实例各自的共享信号和请求控制器。`Desk` 是列表的父组件，它和 `DeviceRow` 都在密度提供者下方。

```tsx
import {
  createContext, createMemo, createSignal, For,
  onSettled, Show, useContext
} from "solid-js";
import {
  createLoader, filterDevices, nameError,
  type Device, type LoadState
} from "./lab";

type DensityState = {
  compact: () => boolean;
  toggle: () => void;
};

// 模块只保留上下文标识。真正的可变值在每个 App 内创建。
const Density = createContext<DensityState>();

export default function App() {
  const [compact, setCompact] = createSignal(false);
  const density: DensityState = {
    compact,
    toggle: () => { setCompact(previous => !previous); }
  };

  const loader = createLoader();
  // 在组件初始化时登记一次，销毁时取消仍在运行的请求。
  onSettled(() => () => loader.cancel());

  return (
    <Density value={density}>
      <Desk loader={loader} />
    </Density>
  );
}

function DeviceRow(props: {
  device: Device;
  onChoose: (device: Device) => void;
}) {
  const density = useContext(Density);
  return (
    <li>
      <button type="button" onClick={() => props.onChoose(props.device)}>
        选择 {props.device.name}
      </button>
      <span>{density.compact() ? "紧凑" : "标准"}</span>
    </li>
  );
}

function Desk(props: { loader: ReturnType<typeof createLoader> }) {
  const density = useContext(Density);
  const [count, setCount] = createSignal(0);
  const [selected, setSelected] = createSignal<Device | null>(null);
  const [load, setLoad] = createSignal<LoadState>({
    status: "idle", rows: [], error: ""
  });
  const [query, setQuery] = createSignal("");

  // 只读取源数据和查询词，点击计数器不会使过滤结果失效。
  const visible = createMemo(() => filterDevices(load().rows, query()));

  function request(fail: boolean) {
    // 请求只由按钮发起。公共模块负责取消旧请求、处理失败和发布状态。
    void props.loader.run(fail, next => setLoad(next));
  }

  const [borrower, setBorrower] = createSignal("");
  const [problem, setProblem] = createSignal("");
  const [registered, setRegistered] = createSignal("");

  function edit(value: string) {
    setBorrower(value);
    setProblem("");
    setRegistered("");
  }

  function submit(event: Event) {
    event.preventDefault();
    const value = borrower();
    const error = nameError(value);
    setProblem(error);
    // 本次分支直接用局部变量，避免刚写完 signal 就同步读回旧值。
    setRegistered(error ? "" : value.trim());
  }

  return (
    <main>
      <h1>仪器借用台</h1>
      <p>次数：{count()}</p>
      <button type="button" onClick={() => setCount(n => n + 1)}>+1</button>

      <p>密度：{density.compact() ? "紧凑" : "标准"}</p>
      <button type="button" onClick={() => density.toggle()}>切换密度</button>

      <h2>设备</h2>
      <button type="button" onClick={() => request(false)}>加载设备</button>
      <button type="button" onClick={() => request(true)}>模拟失败</button>
      <p>已选：{selected()?.name ?? "无"}</p>

      <Show when={load().status === "loading"}>
        <p role="status">加载中…</p>
      </Show>
      <Show when={load().status === "error"}>
        <p role="alert">{load().error}</p>
      </Show>
      <Show when={load().status === "success"}>
        <label>
          筛选设备
          <input value={query()} onInput={e => setQuery(e.currentTarget.value)} />
        </label>
        <ul>
          <For each={visible()} keyed={d => d.id} fallback={<li>无匹配设备</li>}>
            {row => (
              <DeviceRow device={row()} onChoose={device => setSelected(device)} />
            )}
          </For>
        </ul>
      </Show>

      <h2>登记</h2>
      <form onSubmit={submit}>
        <label>
          借用人
          <input
            name="borrower"
            value={borrower()}
            onInput={e => edit(e.currentTarget.value)}
            aria-invalid={problem() ? "true" : "false"}
            aria-describedby={problem() ? "borrower-error" : undefined}
          />
        </label>
        <button type="submit">提交</button>
        <Show when={problem()}>
          <p id="borrower-error" role="alert">{problem()}</p>
        </Show>
        <Show when={registered()}>
          <p role="status">已登记：{registered()}</p>
        </Show>
      </form>
    </main>
  );
}
```

### 7.3 跟着三次操作读代码

1. **加载后输入“示波”。** 初次进入不请求。点击“加载设备”后应出现示波器、矢量网络分析仪、误码仪。输入“示波”只剩一行。`onInput` 写入查询词，`createMemo` 据此筛选，`<For>` 按设备 ID 复用仍保留的行。选中示波器再筛掉它，父区仍应显示“已选：示波器”，因为父组件保存了选择。筛选没有改写选择。
2. **清空筛选，切换密度。** 父区和各行应一起从“标准”变为“紧凑”。这里用文本演示共享状态。`useContext` 取到同一个对象，真正订阅变化的是各处 JSX 中的 `density.compact()`。子组件的普通参数只有设备和回调。
3. **测试错误恢复。** 先点“模拟失败”观察告警，再点“加载设备”恢复。也可以在请求尚未结束时连点两种按钮，最终界面应服从最后一次点击。借用人输入一个字提交应报错，编辑时旧反馈消失，输入“  陆余年  ”提交应显示“已登记：陆余年”。这里仅演示本地校验，提交不写服务器。

### 7.4 容易把旧写法带进来的地方

- **列表参数。** 本例 `keyed={d => d.id}` 让行回调拿到访问器，所以写 `row()`。删掉 `keyed` 后默认按对象身份匹配，回调改用 `row`。在子组件函数开头提前解构 `props.device` 可能只读到初始化值，直接在 JSX 或事件中通过 `props.device` 读取可得到当前对象。参见官方 [For](https://docs.solidjs.com/reference/solid-js/components-jsx/for/) 和 [Show](https://docs.solidjs.com/reference/solid-js/components-jsx/show/)。
- **写入时机。** Solid 2 对普通写入自动批处理，在下一个微任务提交。若把 `submit` 中的判断改成 `setProblem(error)` 后立即读 `problem()`，可能拿到上次校验结果。参见官方 [事件与输入](https://docs.solidjs.com/tutorial/events/) 和 [从 1.x 迁移](https://docs.solidjs.com/migration/from-solid-1/)。
- **生命周期与作用域。** `onSettled` 的回调在首次稳定后执行一次，返回的函数随组件释放。`createContext<T>()` 的返回值在 2.x 直接用作提供者。此处省略默认值，漏包提供者时会报错。参见官方 [onSettled](https://docs.solidjs.com/reference/solid-js/lifecycle-actions/on-settled/) 与 [createContext](https://docs.solidjs.com/reference/solid-js/components-context/create-context/)。
- **异步边界。** 公共请求模块把失败转换成 `LoadState`，所以用 `<Show>` 检查状态即可。若改用框架追踪的异步计算，再学习异步 `createMemo`、`<Loading>` 和 `<Errored>`。旧教程的 `createResource`、`<Suspense>`、`<ErrorBoundary>` 属于 1.x 用法。见官方 [迁移指南的异步与边界章节](https://docs.solidjs.com/migration/from-solid-1/)。

<a id="delivery"></a>

## 8. 从单页到交付：路由、服务端渲染与样式

设想把同一个前端交给两类人。访客从搜索结果打开公开产品页，值班同事从群消息打开某台仪器的告警列表。访客希望尽快看见产品参数，同事希望链接能还原筛选条件，而且绝不能看见别人的告警。这两个入口可以共用组件，渲染和缓存策略却应该分开设计。

本章的框架行为依照 2026-12-11 可查的官方文档；MDN 是独立平台参考资料。配置、命令和样式示例均**未验证**，未在对应脚手架或托管平台上运行。示例中的路径、缓存时间均为教学设定。

### 8.1 路由先约定可以分享的页面状态

拿 `/devices/42/alerts?level=high&page=2#history` 做一次设计。

- 路径里的 `42` 标识资源。路由解析出来的是外部输入，先核对格式，再由服务端按当前账号校验访问权。
- 查询串里的 `level` 和 `page` 决定当前视图。刷新或转发链接后仍应还原。改筛选条件时把页号重置为 1，避免旧页号落入新结果的空区间。
- [片段](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment) `#history` 用于浏览器定位，不会随 HTTP 请求发给服务器。编辑中的草稿、密钥和访问令牌都不适合写入分享链接。

路由承载筛选时，推荐把输入框草稿保留在组件里，提交后再更新 URL。点击“下一页”增加一条历史记录，连续输入并同步搜索词时替换当前记录，浏览器后退就不会逐个撤销字符。页面根据规范化后的路由参数查询数据，前进、后退与直接打开走同一个入口。

| 技术栈 | 路由落点 | 请求如何衔接 |
|---|---|---|
| React | [React Router](https://reactrouter.com/start/modes) 可选声明式、数据或框架模式。Next 的 App Router 按目录声明页面 | 数据模式用 `loader` 在导航时读，`action` 处理修改。Next 页面则可以在服务器组件读取数据 |
| Vue | [Vue Router](https://router.vuejs.org/guide/) 通过 `RouterView` 放置匹配组件，Nuxt 按页面文件生成路由 | 从路由读取具体的参数。复用同一组件时也要响应参数变化，不能只在首次挂载时读取 |
| Angular | [Routes 和 RouterOutlet](https://angular.dev/guide/routing) 声明匹配关系与视图位置 | 必须先拿到的数据可用 [resolver](https://angular.dev/guide/routing/data-resolvers)。慢且非关键的卡片可在进入页面后独立加载 |
| Svelte | [SvelteKit](https://svelte.dev/docs/kit/routing) 的 `src/routes/devices/[id]/+page.svelte` 对应设备详情 | [`+page.server.ts` 的 load](https://svelte.dev/docs/kit/load) 在服务端运行，普通 `+page.ts` 的 load 还可能在浏览器运行 |
| Solid | [Solid 2 的 basic 和 fullstack 模板](https://docs.solidjs.com/getting-started/project-shapes/) 提供文件路由。bare 模板可自行添加 | 由路由确定数据依赖，页面消费异步结果。是否需要服务端入口另行配置 |

**用两个动作检查路由。** 先复制详情页 URL 到新标签，直接刷新。使用 History API 的 SPA 若此时返回 404，检查服务器有没有把前端页面请求回退到入口 HTML，排除 API 和静态资源路径，保留真实的未找到处理。再用没有权限的测试账号直访该资源，确认服务端也拒绝访问。仅隐藏菜单或跳转登录页无法保护接口。见 [Vue Router 的服务器配置](https://router.vuejs.org/guide/essentials/history-mode.html) 和 [Angular 路由守卫](https://angular.dev/guide/routing/route-guards)。

### 8.2 首次请求、后续导航与水合

沿着一次首次访问，可以分别问三个问题。

1. **HTML 何时生成？** CSR 主要由浏览器运行 JavaScript 后创建页面。SSR 在请求到来后由服务器渲染，可流式返回已完成的部分。SSG 在构建期先把已知路径生成静态 HTML，动态路径通常需要枚举或通过链接发现。
2. **何时更新旧内容？** 静态文件可以靠重新部署更新。ISR 允许部署后按时间或事件触发再生成。过期后首位访客是否看见旧内容、失败后保留哪份结果、多个服务实例如何共享缓存，都要按框架和部署环境确认。配置 60 秒通常并不保证后台每分钟执行一次。
3. **谁让页面可交互？** 典型水合会复用已有 HTML 和首屏数据，建立客户端组件状态、事件处理与更新关系。SSG 与 SSR 都可以水合。纯静态说明页也可不发交互脚本。初次访问之后，客户端路由通常只取下一页所需的代码和数据。

| 栈及版本口径 | SSR 与 SSG | ISR 与缓存边界 | 水合与客户端 |
|---|---|---|---|
| [Next.js 16.5](https://nextjs.org/blog/next-16-5) · App Router | 支持请求时渲染和预渲染，动态路由可用 `generateStaticParams` 提供构建期参数 | [ISR](https://nextjs.org/docs/app/guides/incremental-static-regeneration) 需相应运行时支持，纯静态导出不能再生成。开启 Cache Components 后须按对应模型配置 | 首次访问可预渲染客户端组件的 HTML。浏览器结合 RSC 数据协调组件树，再水合客户端组件。服务器组件本身无需发送组件实现去水合 |
| [Nuxt 4.7](https://github.com/nuxt/nuxt/releases/tag/v4.7.0) | 默认通用渲染。`routeRules` 可逐路由指定预渲染或关闭 SSR | [`swr` 和 `isr`](https://nuxt.com/docs/4.x/guide/concepts/rendering) 可让过期内容后台更新。`isr` 的 CDN 行为依赖平台，如 Netlify、Vercel | Vue 接管已有 HTML，首屏数据可随 payload 传给浏览器 |
| [Angular 22 与 @angular/ssr](https://angular.dev/guide/ssr) | 按路由选 `RenderMode.Server`、`Prerender`、`Client`，可选择纯静态输出 | 上述枚举没有 ISR 模式。需要再生成时另查部署方案及失效机制，平台能力待核 | [`provideClientHydration()`](https://angular.dev/guide/hydration) 复用 DOM，CLI 添加 SSR 时通常已配置。HTTP 传输缓存减少水合期重复请求 |
| [SvelteKit 3](https://svelte.dev/blog/sveltekit-3-is-here) | [页面选项](https://svelte.dev/docs/kit/page-options) 允许按页混用 SSR、CSR 和预渲染。`prerender = 'auto'` 可保留未预生成路径的 SSR 能力 | [adapter-vercel](https://svelte.dev/docs/kit/adapter-vercel) 支持 `config.isr`。同一路由已设 `prerender = true` 时该 ISR 配置无效 | 默认水合。`csr = false` 适合无交互页，同时关闭客户端导航和表单渐进增强 |
| [Solid 2](https://www.solidjs.com/blog/solid-2-0-the-long-hold/) · Vite start | [start 模式](https://docs.solidjs.com/reference/vite-plugin-solid/start/) 可配流式 SSR。客户端模式生成的静态外壳不能证明每条路径已有完整内容 HTML | 逐路由 SSG、ISR 要核对具体构建与部署插件，通用开关待核 | SSR 生成的入口使用 `hydrate`，客户端模式使用 `render`，两者来自 `@solidjs/web` |

**读旧教程时先看依赖。** [已发布的 SolidStart 2](https://docs.solidjs.com/migration/from-solid-start/) 是基于 Solid 1.x 的应用框架，提供文件路由、服务端函数及 SSR。Solid 2 [发布公告](https://www.solidjs.com/blog/solid-2-0-the-long-hold/) 已宣布退役独立的 SolidStart。维护旧项目查 [1.x 文档](https://v1.solidjs.com/)，新项目查 Vite 插件的 start 模式。Next 的 `'use client'` 则划分[客户端模块边界](https://nextjs.org/docs/app/getting-started/server-and-client-components)，嵌套在其中的交互组件仍可能参与首屏预渲染。把按钮单独划入客户端，能让只负责读取并展示说明文字的部分留在服务器。

### 8.3 同一组页面的两种部署配置

**Nuxt 4.7，未验证。** 已有首页、公开目录和登录后工作台。把以下规则合并到项目根目录的 `nuxt.config.ts`。只有公开目录使用限时再生成。

```ts
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },
    '/catalog/**': { isr: 600 },
    '/workspace/**': { ssr: false },
  },
})
```

这里假设平台支持 Nuxt 的 ISR。选择纯静态托管时，缺少接收请求并重新生成内容的运行时。还要检查目录页的导航栏、价格、用户头像和数据载荷，任何个性化部分都可能污染共享快照。可把个性化区域改成登录后另取的客户端组件，或者对整页放弃共享缓存。[Nuxt 渲染与部署条件](https://nuxt.com/docs/4.x/guide/concepts/rendering)

**Angular 22，未验证。** 已启用 Angular SSR，客户端路由已存在。用下面的 `src/app/app.routes.server.ts` 对应相同业务。这里选择每次请求渲染目录页，公开内容更新能直接反映到下一次请求，前提是上游没有继续返回旧数据。

```ts
import { RenderMode, type ServerRoute } from '@angular/ssr'

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'catalog/**', renderMode: RenderMode.Server },
  { path: 'workspace/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
]
```

确认 `app.config.server.ts` 已导入该数组，并在服务端 providers 中使用 `provideServerRendering(withRoutes(serverRoutes))`。两个函数都从 `@angular/ssr` 导入。服务端路由决定何时生成 HTML，客户端路由仍要指定匹配的页面组件。[Angular 混合渲染](https://angular.dev/guide/ssr)

**怎样判断配置生效？** 用生产预览环境直接请求各页，查看 Network 中 Document 的原始响应。首页应该包含可阅读正文，工作台可能只含外壳。区分 SSR 和 SSG 还需要对照构建产物、服务器渲染日志和缓存命中记录。修改一条公开数据，在缓存期内、过期后的第一次和下一次访问分别记录新旧值。只看 Elements 面板会把客户端后来补上的内容误当成初始响应。

### 8.4 数据跨越哪些边界

假设详情页先在服务端读一次设备型号，浏览器接管后又读一次，后来改名却仍显示旧值。排查时把三种复用分开。

| 在哪里复用 | 想解决的问题 | 首先检查什么 |
|---|---|---|
| 同一次访问的服务器与浏览器之间 | 水合时避免重复请求 | [Nuxt](https://nuxt.com/docs/4.x/getting-started/data-fetching) 在页面初始化时优先用 `useFetch` 或 `useAsyncData` 传递结果。直接在通用 setup 调用 `$fetch` 可能执行两次。Angular 检查传输缓存的凭据、请求头和响应头限制 |
| 不同访客或同一访客的多次访问之间 | 共享公开 HTML 或数据 | 原站、CDN 和框架分别缓存了什么，缓存键是否包含语言、地区等必要维度。私人响应应避开公共缓存，敏感内容可设 `Cache-Control: no-store` |
| 当前浏览器内的多个视图之间 | 列表、详情与返回导航快速复用 | 改名后更新或失效对应的详情和列表。账号切换时检查缓存隔离。仅在浏览器里刷新查询无法保证 CDN 同步更新 |

在 Next 中先确认是否启用了 Cache Components。开启后可在 `'use cache'` 作用域中用 `cacheLife` 管理生命周期，按需用 `revalidateTag` 或 `revalidatePath` 失效。旧模型另有 `fetch` 缓存选项和路由段配置。见 [新版再验证](https://nextjs.org/docs/app/getting-started/revalidating)、[旧版模型](https://nextjs.org/docs/app/guides/caching-without-cache-components) 和 [MDN 的 HTTP 缓存指令参考](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)。

**服务端执行的代码也可能把数据送给浏览器。** 只返回页面所需字段，数据库凭据和内部备注留在服务端。每次请求单独创建用户会话与可变数据容器。服务端渲染时若直接读 `window` 会失败，若按服务器本地时区输出时间、客户端却按用户时区首次渲染，也可能出现水合不一致。先用同一份序列化时间和格式生成首屏，再在挂载后本地化。还需检查非法 HTML 嵌套、随机 ID 和在水合前改写 DOM 的第三方脚本。[Angular 水合约束](https://angular.dev/guide/hydration)

### 8.5 同一个按钮的三种写法

先约定能否跨组件共享颜色与间距，再选如何表达样式。以下写法独立使用，示例均**未验证**。

**Tailwind 4** 适合大量复用统一设计尺度。对于可直接编辑 Vite 配置的 Vue 工程，安装 `npm install tailwindcss@4 @tailwindcss/vite@4`。保留现有插件和别名，把 Tailwind 插件加入数组。下面是没有其他定制的最小配置。

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [vue(), tailwindcss()] })
```

在入口已导入的全局 CSS 文件顶部写入 `@import "tailwindcss";`。然后在模板中使用完整类名。

```html
<button type="button"
  class="rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 focus-visible:outline-2">
  刷新告警
</button>
```

构建时扫描源码发现类名。用条件选择完整的 `bg-blue-700`、`bg-red-700`，不要拼成 `bg-${color}-700`。相同的长串类名在多处出现后适合抽成按钮组件。Angular CLI 或 Next 工程要按自身集成路径配置。[Vite 安装](https://tailwindcss.com/docs/installation/using-vite) · [类名检测](https://tailwindcss.com/docs/detecting-classes-in-source-files) · [v4 升级指南](https://tailwindcss.com/docs/upgrade-guide)

**CSS Modules** 适合希望保留普通 CSS、又担心组件类名冲突的团队。以 Vite 的 React 工程为例，把样式与组件放在同一目录。

```css
/* Refresh.module.css */
.action {
  border: 0;
  border-radius: .5rem;
  padding: .5rem 1rem;
  color: white;
  background: var(--accent, #1d4ed8);
}
.action:hover { background: #1e40af; }
.action:focus-visible { outline: 2px solid currentColor; box-shadow: 0 0 0 4px #172554; }
```

```tsx
// Refresh.tsx
import css from './Refresh.module.css'

export function Refresh({ run }: { run: () => void }) {
  return <button type="button" className={css.action} onClick={run}>刷新告警</button>
}
```

[Vite 会把局部类名映射到生成的类名](https://vite.dev/guide/features#css-modules)。因此另一个模块也可以写 `.action`。全局标签选择器、继承和 CSS 变量仍会影响按钮。代价是每个组件要维护样式文件和名字映射。

**组件作用域 CSS** 适合让模板与样式共同演进。Vue 单文件组件可以直接这样写。

```vue
<!-- Refresh.vue -->
<script setup lang="ts">
const emit = defineEmits<{ refresh: [] }>()
</script>

<template>
  <button type="button" class="action" @click="emit('refresh')">刷新告警</button>
</template>

<style scoped>
.action {
  border: 0;
  border-radius: .5rem;
  padding: .5rem 1rem;
  color: white;
  background: var(--accent, #1d4ed8);
}
.action:hover { background: #1e40af; }
.action:focus-visible { outline: 2px solid #172554; outline-offset: 2px; }
</style>
```

[Vue 的 scoped](https://vuejs.org/api/sfc-css-features.html) 通过改写选择器和附加属性限制匹配范围。父级样式仍可影响子组件根节点。`:deep()` 会触及内部结构，优先给子组件公开 CSS 变量或变体属性，降低换库时的维护成本。[Svelte 的组件样式](https://svelte.dev/docs/svelte/scoped-styles) 默认会被限制作用域。[Angular 的 Emulated 封装](https://angular.dev/guide/components/styling) 默认也改写选择器。这些机制仍受全局样式和继承影响。需要跨框架复用、依赖浏览器原生样式边界时，可评估带 Shadow DOM 的 Web Components。

### 8.6 哪些交付问题值得引入微前端

微前端把页面或业务区域交给能独立开发与发布的团队。假设设备管理和财务结算分别有发布窗口，且经常互相阻挡，可以先按 `/devices/*`、`/billing/*` 分流到独立应用。整页切换会失去部分客户端状态，但团队可以单独回滚。确实需要同屏协作时，再考虑由宿主管理挂载、卸载和故障界面，用 [single-spa](https://single-spa.js.org/docs/recommended-setup/) 编排应用，或用 [webpack Module Federation](https://webpack.js.org/concepts/module-federation/) 在运行时加载远端模块。

评估时请做一次故障演练。让结算模块暂时不可用，再从设备页进入结算并返回。设备页是否还能使用，焦点是否回到合理位置，旧应用的监听器和计时器是否清理，能否定位出错的模块版本并只回滚它？还要核算重复依赖、共享单例版本冲突、登录态同步、样式污染和跨应用端到端测试的代价。若同一团队总是同步发布，先用一个应用内的路由分区和独立业务包，通常更容易维护。

<a id="patterns"></a>

## 9. 模式专章：同一个需求，先找状态的主人

本章代码是**未验证的独立示例或标明作用域的替换片段**。第 2–7 章已构成闭合实验，不必为了这些模式再给实验安装一批库。

### 9.1 六题速查：看语法，也看谁负责通知

| 功能 | React | Vue | Angular | Svelte | Solid 2 |
|---|---|---|---|---|---|
| 计数 | `setCount(n => n + 1)` | 脚本 `count.value++` | `count.update(n => n + 1)` | `count++` 写入 `$state` | `setCount(n => n + 1)`，读 `count()` |
| 过滤和列表 | 渲染中计算，`map` 与 `key` | `computed`、`v-for` 和 `:key` | `computed`、`@for` 和 `track` | `$derived`、带键 `each` | `createMemo`、`For` 加键函数，行取 `row()` |
| 父子通信 | prop 向下，回调向上 | `defineProps`、`defineEmits` | `input.required`、`output` | `$props` 和回调参数 | `props.device` 和回调，保留响应式读取 |
| 表单 | `value`、`onChange`、`onSubmit` | `v-model`、`@submit.prevent` | 属性与事件绑定，复杂时接入 Forms | `bind:value`、`onsubmit` | `value`、`onInput`、`onSubmit` |
| 请求提交与释放 | setter，Effect 返回清理 | `ref.value`，`onUnmounted` | `signal.set`，`DestroyRef` | 赋值，`onDestroy` | signal setter，`onSettled` 返回清理 |
| 跨层密度 | 根 Context | 根提供计算属性 | 根注入器 Service | 根 Context 保存代理 | 根 Context 保存访问器 |

**一个可以直接做的身份实验。** 给每行临时加一个没有绑定到状态的输入框，输入不同备注，然后反转数组。若以位置作为身份，某些实现里会看到备注跟着位置走；按设备 ID 复用后，应跟着那台设备移动。再过滤掉它再恢复：行已经卸载，稳定的 key 也不能替你保存已销毁的 DOM 输入。要保留草稿，改成父层 `Map<设备 ID, 草稿>`，并按框架的响应式规则更新。

### 9.2 组合：传内容、传绘制函数，还是传一个组件

同一张设备卡片，在设备台要显示“选择”，在只读目录要显示“查看参数”。先让卡片只负责布局。若按钮完全由调用方决定，传一段内容；若按钮依赖卡片内部数据，传一个能接收参数的绘制函数。两者的差别在于**调用方何时拿到数据**。

| 目的 | React | Vue | Angular | Svelte 5 | Solid 2 |
|---|---|---|---|---|---|
| 在外壳内放内容 | `children` | 默认/具名 slots | `ng-content` 与 `select` | `children` snippet、`{@render …}` | JSX children；需要规范化读取时用官方 children 工具 |
| 由外层决定如何画一行 | render prop，如 `renderRow(row)` | 作用域插槽，把 row 交给外层 | `TemplateRef`、`ngTemplateOutlet` 携带上下文 | 带参数的 snippet | JSX 回调，在响应式位置调用 |
| 给已有组件包通用行为 | HOC、包装组件或 Hook | 包装组件、指令或 composable | 指令、服务、包装组件 | 外层组件、attachment 或 rune 工厂 | 包装组件或可组合的响应式函数 |
| 复用非视觉逻辑 | 自定义 Hook；每次调用独立 | 组合式函数返回 refs | Service 的实例数由 provider 位置决定 | `.svelte.ts` 内封装 Runes，按调用创建 | 函数创建 signals/memo，按 owner 管理生命周期 |

官方：[React 传递内容](https://react.dev/learn/passing-props-to-a-component) · [Vue 插槽](https://vuejs.org/guide/components/slots.html) · [Angular 内容投影](https://angular.dev/guide/components/content-projection) · [NgTemplateOutlet](https://angular.dev/api/common/NgTemplateOutlet) · [Svelte snippets](https://svelte.dev/docs/svelte/snippet) · [Solid 组件](https://docs.solidjs.com/concepts/components-and-jsx/)。

**React，独立替换 `src/App.tsx`，保留 `lab.ts`。** 用一个例子分辨 children、render prop 与 HOC。

```tsx
import type { ComponentType, ReactNode } from 'react'
import type { Device } from './lab'

type CardProps = {
  device: Device
  children: ReactNode
  actions: (device: Device) => ReactNode
}

function Card({ device, children, actions }: CardProps) {
  return (
    <article>
      <h2>{device.name}</h2>
      {children}
      <footer>{actions(device)}</footer>
    </article>
  )
}

function withFrame(Inner: ComponentType<CardProps>) {
  return function Framed(props: CardProps) {
    return <section className="frame"><Inner {...props} /></section>
  }
}

// 先得到一种新组件类型，不要在 App 的每次渲染里重新构造它。
const FramedCard = withFrame(Card)

export default function App() {
  return (
    <FramedCard device={{ id: 1, name: '示波器' }}
      actions={d => <a href={'#device-' + d.id}>查看 {d.name}</a>}>
      <p id="device-1">请在登记前检查探头是否归还。</p>
    </FramedCard>
  )
}
```

`children` 是已经给定的说明文字；`actions` 是卡片拿到设备后再调用的函数；`withFrame` 接收组件类型并返回另一种类型。这里只为辨认 HOC。若只需一层 `section`，直接包装可读性更好。若反复使用的是请求或统计逻辑，抽成 Hook 往往比增加组件层更容易看清数据流。

**Vue 的等价插槽**（独立示例，保留 `lab.ts`）。卡片不需要了解链接或权限。

```vue
<!-- src/Card.vue -->
<script setup lang="ts">
import type { Device } from './lab'
defineProps<{ device: Device }>()
</script>

<template>
  <article>
    <h2>{{ device.name }}</h2>
    <slot />
    <footer><slot name="actions" :device="device" /></footer>
  </article>
</template>
```

```vue
<!-- src/App.vue -->
<script setup lang="ts">
import Card from './Card.vue'
</script>

<template>
  <Card :device="{ id: 1, name: '示波器' }">
    <p id="device-1">请在登记前检查探头是否归还。</p>
    <template #actions="{ device }">
      <a :href="'#device-' + device.id">查看 {{ device.name }}</a>
    </template>
  </Card>
</template>
```

**复用逻辑和共用值是两种需求。** 以密度为例，下面两种工厂每调用一次就创建一个新的值。如果三个页面要各自选择密度，分别调用即可；全站要同步，根层调用一次，向下提供结果。先预测实例数，再决定代码放在模块、组件、路由还是注入器里。

```ts
// Vue 项目 src/useDensity.ts
import { computed, ref } from 'vue'

export function useDensity() {
  const compact = ref(false)
  const label = computed(() => compact.value ? '紧凑' : '标准')
  function toggle() { compact.value = !compact.value }
  return { label, toggle }
}
```

```ts
// Svelte 5 项目 src/density.svelte.ts
export function makeDensity() {
  let compact = $state(false)
  return {
    // 读取属性时再访问状态，否则只会返回创建那一刻的布尔值。
    get label() { return compact ? '紧凑' : '标准' },
    toggle() { compact = !compact }
  }
}
```

React 参看第 3 章 `useDevices`，Angular 参看第 5 章 `Density` 与 providers 实验，Solid 参看第 7 章把 `compact` 访问器保存在 Context 里。它们能解决类似业务需求，却有不同的调用约束：React Hook 遵守顶层与顺序规则；Angular `inject` 要有注入上下文；Vue 生命周期回调要在合适的 setup 阶段登记；Svelte 的 rune 要由编译器处理；Solid 的追踪和资源释放依赖响应式作用域。

### 9.3 表单：谁拥有当前值

**受控**指当前值由应用状态决定，输入事件通知应用写回。适合联动校验、预览、跨步骤草稿。第 3 章若保留 `value={borrower}` 却删掉 `onChange`，页面会一直把 DOM 恢复到旧值。React 文本受控值从空字符串开始，避免从 `undefined` 切到字符串。Vue 的 `v-model` 和 Svelte 的 `bind:value` 是框架建立双向同步的语法；它们与 React 的术语并非逐条等义。

**非受控**让 DOM 维护输入中的临时值，提交时再读。下面是替换借用人表单的独立 React 组件。保留 `src/lab.ts`，可单独放在 `src/App.tsx`。

```tsx
import { useState, type FormEvent } from 'react'
import { nameError } from './lab'

export default function App() {
  const [error, setError] = useState('')
  const [result, setResult] = useState('')

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const raw = new FormData(e.currentTarget).get('borrower')
    const value = typeof raw === 'string' ? raw : ''
    const message = nameError(value)
    setError(message)
    setResult(message ? '' : value.trim())
  }

  return (
    <form onSubmit={submit} onInput={() => { setError(''); setResult('') }}>
      <label>借用人 <input name="borrower" defaultValue=""
        aria-invalid={!!error} aria-describedby={error ? 'err' : undefined} /></label>
      <button type="submit">提交</button>
      {error && <p role="alert" id="err">{error}</p>}
      {result && <p role="status">已登记：{result}</p>}
    </form>
  )
}
```

删掉 `name="borrower"` 试一次：你仍能输入，但 FormData 找不到这个字段。更复杂的 Angular 多字段表单可用 `FormControl`、`FormGroup`、同步与异步校验器，把 touched、dirty 和服务端错误一起管理。无论前端用哪条路线，真实借用请求到达服务器时都必须复核借用权限、设备占用和输入合法性。

官方：[React input](https://react.dev/reference/react-dom/components/input) · [Angular Reactive Forms](https://angular.dev/guide/forms/reactive-forms) · [Svelte 可绑定属性](https://svelte.dev/docs/svelte/$bindable) · [HTML 表单数据](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-entry-list)。

### 9.4 从状态提升到状态机

先按寿命决定状态归属。输入框草稿属于表单；已选设备要在行消失后保留，放到列表父级；可分享的筛选条件放进 URL；全站密度由应用根提供；服务器上的“是否可借”交给带失效策略的查询层。缓存只是服务器状态的一份观察结果。实验里保存选中对象很方便，真实系统若会改名，最好只存 `selectedId`，从权威实体表派生当前设备，另定设备已删除时的行为。

| 当出现这个迹象 | 优先尝试 | 为何不急着上更重的方案 |
|---|---|---|
| 两个兄弟要读写同一个选择 | [提升到最近共同祖先](https://react.dev/learn/sharing-state-between-components)，传值和回调 | 所有读写者仍能从组件接口看清 |
| 深层组件只读主题、语言或密度 | Context、注入器、provide/inject，写动作留在提供者 | 可见范围和修改权限可以分开 |
| 多页面共享草稿、撤销、跨模块动作 | [Redux Toolkit](https://redux-toolkit.js.org/introduction/getting-started) 的 slice/action、[Pinia](https://pinia.vuejs.org/introduction.html) 的 store/actions、[NgRx SignalStore](https://ngrx.io/guide/signals/store) 等 | 先定领域边界；查询缓存、草稿和路由不必归同一 store 管 |
| 一个操作有互斥阶段、取消、超时与重试 | 显式状态机或 reducer；再复杂可看 [XState](https://stately.ai/docs/states) | 把非法组合和过期事件排除在转换规则外 |

**实战：把“正在加载”和“已经失败”做成不可能同时成立。** 第 2 章为了模板读取简单，给每个状态都留了 rows 和 error 字段。若团队要在编译时禁止非法组合，可采用下面这个独立模型。它与 `LoadState` 是两种设计，不能把它的类型单独替换进去而保留原 UI。

```ts
// src/machine.ts；依赖第 2 章的类型
import type { Device } from './lab'

export type View =
  | { tag: 'idle' }
  | { tag: 'loading'; token: number }
  | { tag: 'success'; rows: Device[] }
  | { tag: 'error'; message: string }

export type Action =
  | { type: 'start'; token: number }
  | { type: 'resolve'; token: number; rows: Device[] }
  | { type: 'reject'; token: number; message: string }
  | { type: 'cancel'; token: number }

export function transition(state: View, action: Action): View {
  // start 由唯一发号者按发起顺序同步派发，token 永不复用。
  if (action.type === 'start') return { tag: 'loading', token: action.token }
  if (state.tag !== 'loading' || state.token !== action.token) return state
  switch (action.type) {
    case 'resolve': return { tag: 'success', rows: action.rows }
    case 'reject': return { tag: 'error', message: action.message }
    case 'cancel': return { tag: 'idle' }
  }
}
```

在纸上走一遍：`start(41) → start(42) → reject(41) → resolve(42)`。第三步的 token 不等，仍然是 loading(42)；最后才进入 success。若第四步换成 cancel(42)，之后任何 resolve(42) 都不该再改变页面。纯函数不发请求，实际中止网络由外层执行。这把**合法转换**和**有副作用的动作**分开了。

### 9.5 读数据：请求、缓存和竞态分别处理

第 2 章选择完全不缓存，切换加载时清空旧行，所以请求规则容易观察。加入详情页后，用户往返列表与详情再每次白屏就不合适了。可以先找路由 loader、Nuxt 数据载荷或框架的数据层是否已经拥有那份数据；确需跨视图复用，再接查询缓存。不要让两个互不知情的缓存分别承担最终刷新责任。

**缓存键的构造题。** 同一次 `GET /devices`，租户、当前权限范围、服务端筛选条件、页码和排序都可能改变结果；只影响本地排版的密度不改变结果。键可表示为 `['devices', tenantId, viewerScope, { q, page, sort }]`。如果像实验那样一次取全、在浏览器过滤，就不要让每个本地输入都触发新远程查询。账号退出时还要清理或隔离旧会话数据。缓存键不是授权机制，别把访问令牌直接放入键。

**未验证示例：把共享模块接入 TanStack Query v5 的 React 适配器。** 这是独立的读缓存演示，另装 `npm install @tanstack/react-query@5`。在 `src/lab.ts` 将 `function parseDevices` 改为 `export function parseDevices`，使用同一 JSON，然后替换 `src/App.tsx`。这一版刻意把读取时机交给查询库，挂载即查，与六题页按钮启动模式不同。

```tsx
import { useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { parseDevices } from './lab'

function Inventory() {
  const devices = useQuery({
    queryKey: ['devices', 'local-demo'],
    queryFn: async ({ signal }) => {
      const result = await fetch('/devices.json', { signal, cache: 'no-store' })
      if (!result.ok) throw new Error('HTTP ' + result.status)
      return parseDevices(await result.json())
    },
    staleTime: 30_000, // 练习选值：30 秒内仍视为新鲜
    gcTime: 300_000,   // 无观察者后保留 5 分钟，再允许回收
    retry: false
  })

  return (
    <section>
      <button type="button" onClick={() => void devices.refetch()}>刷新</button>
      {devices.isPending && <p role="status">首次加载…</p>}
      {devices.isFetching && !devices.isPending && <p role="status">后台刷新…</p>}
      {devices.isError && <p role="alert">{devices.error.message}</p>}
      {devices.data && <ul>
        {devices.data.map(d => <li key={d.id}>{d.name}</li>)}
      </ul>}
    </section>
  )
}

export default function App() {
  const [client] = useState(() => new QueryClient())
  const [open, setOpen] = useState(true)
  return (
    <QueryClientProvider client={client}>
      <button type="button" onClick={() => setOpen(v => !v)}>显示或隐藏清单</button>
      {open && <Inventory />}
    </QueryClientProvider>
  )
}
```

**预测 Network 面板。** 等首次成功后隐藏，再在 30 秒内显示：同一 client、同一键、未失效时应可直接复用。过了新鲜期、还没被回收时再挂载，通常能先看到已有内容，再看到后台请求。`staleTime` 不是每隔 30 秒轮询，`gcTime` 也不是对服务器缓存的承诺。`cache: 'no-store'` 在这里用于排除浏览器 HTTP 缓存的干扰，并不关闭 Query 的内存缓存。试着去掉 `useState`，让渲染函数每次都执行 `const client = new QueryClient()`，然后观察为什么每次父级状态变化都可能丢缓存。

把 `signal` 交给 fetch，可让查询库取消已经不需要的读取；防抖只减少请求次数，不决定哪次响应有效。不同搜索词应有不同缓存键。旧词的响应可以留在它自己的条目，当前页面只订阅新词。自管单一结果槽时用第 2 章的取消与代次。两种方式的目标一致：**旧输入的结果不能覆盖新输入的视图**。

官方：[Query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) · [新鲜度和回收](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults) · [取消查询](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) · [Vue Query](https://tanstack.com/query/latest/docs/framework/vue/guides/queries)。

### 9.6 写数据：乐观更新为什么不能总是整表回滚

把“星标设备”看成可撤销的低风险交互。A 给示波器加星，B 给误码仪加星。两次都先更新本地。B 先保存成功，A 后失败。若 A 恢复提交前的整张旧表，B 的星也会消失。更安全的做法是保留最后确认的值，把未确认变更作为一层单独的显示覆盖。

**未验证的独立 TypeScript 模式。** 约定一次仅允许同一设备有一个在途写入，不同设备可并行。`save` 必须返回服务器确认的最终值；界面在 `changed` 中把快照交给框架状态。示例不连接真实后端。

```ts
type Snapshot = { starred: boolean; pending: boolean; error: string }

export function makeStars(
  initial: ReadonlyMap<number, boolean>,
  save: (id: number, desired: boolean) => Promise<boolean>,
  changed: (id: number, view: Snapshot) => void
) {
  const confirmed = new Map(initial)
  const pending = new Map<number, boolean>()

  function notify(id: number, error = '') {
    changed(id, {
      starred: pending.get(id) ?? confirmed.get(id) ?? false,
      pending: pending.has(id),
      error
    })
  }

  async function toggle(id: number) {
    if (pending.has(id)) return // UI 同时禁用这台设备的按钮
    const desired = !(confirmed.get(id) ?? false)
    pending.set(id, desired)
    notify(id)
    let error = ''
    try {
      confirmed.set(id, await save(id, desired))
    } catch {
      error = '星标未确认，请刷新核对'
    } finally {
      pending.delete(id) // 只撤掉本条覆盖，不还原其他行
      notify(id, error)
    }
  }

  return { toggle }
}
```

做推演：`toggle(1)`、`toggle(3)`，让 3 成功返回 true，1 拒绝。预期仅 1 恢复原值并报错，3 保持 true。若要允许同一条记录连续改，需为每条记录排队或维护带序号的未决操作，再根据确认结果重放。客户端“最后一次赢”不能阻止服务器乱序写入；支持版本条件时可使用 ETag 与 `If-Match`，冲突后重读。请求超时也不等于服务器未执行，业务需要幂等与对账。

用 Query 缓存实现同类逻辑时，写前取消可能覆盖乐观值的相关读、记录目标条目的旧值或补丁、失败时只撤销自己的修改、结束时失效受影响的列表和详情并重新核实。真正的“借用成功”涉及库存互斥，在服务器确认之前应显示“提交中”，不应宣布已经拿到设备。

官方：[TanStack Query 乐观更新](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) · [RFC 9110 第 13.1.1 节 条件请求](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)。

### 9.7 性能：先确认浪费发生在哪里

**首屏下载过多：按用户任务拆分。** 仪器页第一次打开只显示清单，用户点“查看波形”再加载图表模块。React 可用 `lazy` 和 `Suspense`，Vue 用 `defineAsyncComponent`，Angular 用路由 `loadComponent` 或模板 `@defer`，SvelteKit 可按路由拆分，Solid 2 按新版懒加载与 Loading 边界处理。无论用哪一种，先从 Network 确认首屏不再下载大模块，再测第一次点击：把所有开销推到点击后也可能使体验变差。

**React 两文件独立示例（未验证）**。把 lazy 声明放在组件之外，避免每次渲染重新创建组件类型。

```tsx
// src/Wave.tsx；实际项目可在此模块中引入较大的绘图库
export default function Wave() {
  return <p>波形面板已装载</p>
}
```

```tsx
// src/App.tsx
import { lazy, Suspense, useState } from 'react'
const Wave = lazy(() => import('./Wave'))

export default function App() {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <button type="button" onClick={() => setOpen(v => !v)}>查看波形</button>
      {open && <Suspense fallback={<p role="status">正在加载面板…</p>}>
        <Wave />
      </Suspense>}
    </main>
  )
}
```

这是边界演示，真实页面还要对分块下载失败提供错误 UI。`Suspense` 处理被支持的等待，不能自动识别任意 Effect 中的 fetch，也不负责捕获失败。

**节点太多：只渲染视口附近的行。** 假设行高固定为 h，容器高度 H，滚动偏移 y，两侧各多渲染 b 行。忽略负向弹性滚动，把第一个可能相交的行号取为 `floor(y/h)`，最后排除位置取为 `ceil((y+H)/h)`。从两边扩张 b，再把区间夹到数组内。以下函数要求 h > 0，H、b 非负，n 和 b 为整数。

```ts
export function windowRows(n: number, h: number, H: number, y: number, b = 3) {
  const offset = Math.max(0, Math.min(y, Math.max(0, n * h - H)))
  const start = Math.max(0, Math.floor(offset / h) - b)
  const end = Math.min(n, Math.ceil((offset + H) / h) + b)
  return { start, end, before: start * h, after: (n - end) * h }
}
```

只画 `rows.slice(start, end)`，上下留 `before` 与 `after` 像素占位。例如 n=1000、h=40、H=200、y=100、b=2，原区间是 [2, 8)，扩展为 [0, 10)，底部留 39,600 像素，总高度仍为 40,000。这是几何算例，不是性能跑分。过滤后处理过大的滚动偏移；动态行高需要测量和累计高度。虚拟化会使未挂载行无法直接被浏览器查找，必须额外考虑焦点、键盘导航、读屏和打印。三行数据完全不值得引入它。

**计算太贵：先缩小依赖，再考虑 memo。** React 的 `memo` 看 props，同一个组件自己的状态或它消费的 Context 仍可触发更新；给它传每次都新建的对象可能抵消收益。`useMemo` 缓存计算，不能承担正确性。启用 React Compiler 的代码可由编译器减少一部分手写记忆化。Vue 的 computed、Angular 的 computed、Svelte 的 derived、Solid 的 memo 都依赖具体读取；若每次都把整表替换成新对象，它们未必能省掉真正昂贵的计算。

**实时图表的额外成本。** 如果示波器数据按批到达，先按显示窗口聚合，采集与绘制分频。让框架管理量程、游标、连接状态与告警，把波形缓冲和绘制循环留给专用渲染器。用 `requestAnimationFrame` 合并绘制，在卸载时取消帧和监听器。若火焰图显示瓶颈是数据拷贝、GPU 上传或布局，换 UI 框架不一定有帮助。

官方：[React lazy](https://react.dev/reference/react/lazy) · [React Compiler](https://react.dev/learn/react-compiler/introduction) · [Vue 性能](https://vuejs.org/guide/best-practices/performance.html) · [Angular @defer](https://angular.dev/guide/templates/defer) · [TanStack Virtual](https://tanstack.com/virtual/latest/docs/introduction)。

### 9.8 错误边界：先决定哪一小块可以失败

| 现象 | 谁负责 | 用户应该还能做什么 |
|---|---|---|
| 姓名只有一个字 | 表单校验 | 保留输入、读到原因、就地修改 |
| 请求返回 503 | 加载状态或查询错误分支 | 重试；若保留旧数据，要说明它可能过期 |
| 波形组件渲染时抛错 | 围绕该面板的错误边界或显式降级状态 | 仍可筛选设备、保留已填表单 |
| 事件回调里异步写入失败 | 发起该动作的代码捕获并反馈 | 安全重试或确认服务器结果，避免未处理的拒绝 |

| 框架 | 可以用什么 | 容易错在哪里 |
|---|---|---|
| [React](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) | 类组件 `getDerivedStateFromError` 切换后备界面，`componentDidCatch` 记录 | 普通事件处理、定时器回调、SSR 和边界自身抛错不能指望这个边界接管 |
| [Vue](https://vuejs.org/api/composition-api-lifecycle.html#onerrorcaptured) | 祖先 `onErrorCaptured` 观察后代；更新状态后用替代内容，应用级可用 `app.config.errorHandler` | 一边报错一边继续渲染故障子树会循环；返回 false 会中止继续传播 |
| [Angular](https://angular.dev/best-practices/error-handling) | 在动作现场 try/catch、RxJS catchError、显式模板分支，ErrorHandler 做未处理错误上报 | 全局 ErrorHandler 本身不会自动把某块模板换成重试按钮 |
| [Svelte 5](https://svelte.dev/docs/svelte/svelte-boundary) | `<svelte:boundary>` 及 `failed(error, reset)` snippet | 渲染或 effect 错误与点击后普通异步回调错误不同；Kit 路由错误页另有边界 |
| [Solid 2](https://docs.solidjs.com/reference/solid-js/components-jsx/errored/) | `<Errored>` 的 fallback 与 reset，等待使用 `<Loading>` | 不要把 1.x 的 ErrorBoundary 与新版 API 混合；已转成 LoadState 的失败应直接显示 |

**未验证示例：给前面的 Wave 增加 React 面板边界。** 新建 `src/PanelBoundary.tsx`，把它导入 `App.tsx`，用 `<PanelBoundary>…</PanelBoundary>` 包住整段 Suspense。开发环境可能另外弹出错误浮层，检查后备界面时还要看生产预览。

```tsx
import { Component, type ErrorInfo, type ReactNode } from 'react'

export default class PanelBoundary extends Component<
  { children: ReactNode }, { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('波形面板错误', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <section>
        <p role="alert">波形面板暂时不可用</p>
        <button type="button" onClick={() => this.setState({ failed: false })}>
          重试面板
        </button>
      </section>
    )
  }
}
```

把 Wave 函数暂时改成在渲染时抛出异常，确认只有面板被替换。重置边界只会重试渲染，不会修好仍然存在的异常或保证重新下载已经被缓存为失败的模块。生产中根据原因另做资源重新获取、版本刷新或数据修复。

### 9.9 a11y：关掉鼠标完成一次登记

1. 用 Tab 找到“加载设备”，按 Enter 或空格执行。原生按钮自带键盘行为，`div` 加点击监听并不等价。每个按钮都要有可读名字，“选择 示波器”比三个同名“选择”容易定位。
2. 用可见 label 关联输入；不要把 placeholder 当唯一标签。提交无效值后，既显示文字，也通过 `aria-invalid` 与 `aria-describedby` 关联字段。单次失败使用告警，普通进度可用 `role="status"`，避免每次按键都播报整个列表。
3. 在加载完成或筛选移除行时检查焦点。若当前焦点所在节点被删，应有回到筛选框或列表入口的策略。多字段表单可聚焦首个错误并提供错误摘要。不要让用户只能靠颜色识别错误。
4. 如加入借用确认对话框，打开时把焦点移入，限制 Tab 在模态内容内，支持 Escape 关闭，结束后合理还原焦点。再用屏幕阅读器和放大模式试一次。自动规则能找出部分缺失标签，却不能判断路径是否好用。

官方：[W3C 表单通知](https://www.w3.org/WAI/tutorials/forms/notifications/) · [模态框键盘模式](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)。

<a id="test"></a>

## 10. 测试与测量：五个实现共用一张验收单

本章测试代码、安装命令和测量流程**未验证**。第 2 章的独立 Node 检查不代表本章测试已运行。先做下面的分层选择，再按需要复制示例。不必给同一项目同时装四个测试运行器。

| 层次 | 工具与口径 | 适合抓住什么 | 不够说明什么 |
|---|---|---|---|
| 纯函数与状态转换 | [Vitest 5 文档线](https://vitest.dev/guide/) 或 [Jest 30 文档线](https://jestjs.io/docs/getting-started) | 输入边界、重复 ID、过期响应、回滚规则 | DOM 和键盘路径是否真的可用 |
| 用户视角的组件 | [Testing Library](https://testing-library.com/docs/guiding-principles/) 的框架适配器、[user-event](https://testing-library.com/docs/user-event/intro/) | 可访问名称、表单反馈、事件和组合关系 | 模拟 DOM 不等于真实布局或所有浏览器 |
| 浏览器关键路径 | [Playwright](https://playwright.dev/docs/intro) 或 [Cypress](https://docs.cypress.io/app/get-started/why-cypress) | 路由、拦截请求、焦点、跨组件协作；Playwright 可配多个浏览器项目，Cypress 也提供真实浏览器组件测试 | 少数 E2E 用例不能覆盖所有状态转换 |
| 人工与性能 | 键盘、读屏、浏览器 Network、Performance、框架 profiler | 易用性、渲染和网络成本 | 一次开发模式录制不能代表生产分布 |

Vite 项目常选 Vitest，共享插件与模块解析较方便。已有大量 Jest 的 mock、快照和 CI 资产时，迁移前先检查 ESM、计时器、模块模拟与 DOM 环境差异。两者 API 相似不等于配置可以原样搬运。[Angular 新工程的官方测试设置](https://angular.dev/guide/testing)默认使用 Vitest；已有 workspace 优先沿用 `ng test`，不必另起 Vite 配置。第 5 章脚手架为缩短实验用了 `--skip-tests`，因此不能假定已生成组件 spec。

### 10.1 先测业务规则

在第 3 章的 Vite 实验项目执行。测试放在根目录的 `tests` 下，以免与生产 TS 配置混淆。

```bash
npm install -D vitest@5
npx vitest run tests/lab.test.ts
```

先完成安装，再写下方 **`tests/lab.test.ts`**，最后运行第二条命令。

```ts
import { describe, expect, it } from 'vitest'
import { filterDevices, nameError } from '../src/lab'

describe('借用规则', () => {
  it('去掉首尾空白后以码点计数', () => {
    expect(nameError('  林  ')).toBe('请输入 2–20 个字符')
    expect(nameError('  小林  ')).toBe('')
    expect(nameError('🚀🚀')).toBe('')
    expect(nameError('林'.repeat(20))).toBe('')
    expect(nameError('林'.repeat(21))).not.toBe('')
  })

  it('过滤后清空输入还能还原原始顺序', () => {
    const source = [
      { id: 5, name: 'VNA 矢量网络分析仪' },
      { id: 7, name: '示波器' }
    ]
    expect(filterDevices(source, ' vna ').map(d => d.id)).toEqual([5])
    expect(filterDevices(source, '').map(d => d.id)).toEqual([5, 7])
  })
})
```

若选 Jest，先按项目已有的 TypeScript 转换配置接入，测试里可从 `@jest/globals` 导入对应 API；这两条纯函数断言的业务意图不变。再自己补一道：用第 9 章状态机模拟“请求 A、请求 B、A 失败、B 成功”，在第三步断言 B 仍在加载。若只断言最后一步，错误闪烁可能被漏掉。

### 10.2 再测组件是否真的能用

下面以**第 3 章整合版**为对象。先恢复它，再安装依赖。这里用 jsdom，测试无需启动开发服务器。

```bash
npm install -D @testing-library/react @testing-library/dom @testing-library/user-event jsdom
```

**`tests/desk.test.tsx`**：

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App'

afterEach(cleanup)

it('输入错误可以修正，回车能够提交', async () => {
  const user = userEvent.setup()
  render(<App />)
  const field = screen.getByRole('textbox', { name: '借用人' })
  await user.type(field, '林')
  await user.click(screen.getByRole('button', { name: '提交' }))
  expect(screen.getByRole('alert').textContent).toContain('2–20')
  expect(field.getAttribute('aria-invalid')).toBe('true')
  await user.clear(field)
  expect(screen.queryByRole('alert')).toBeNull()
  await user.type(field, '小林{Enter}')
  expect(screen.getByRole('status').textContent).toContain('已登记：小林')
})
```

运行 `npx vitest run tests/desk.test.tsx`。这里没有读取 React state 或查询 CSS 类。换了样式，测试仍聚焦用户能否找到字段和修正输入；若删掉关联标签，角色与名称查询就应失败。其他框架要换掉挂载适配器，并核对该适配器支持的框架主版本。想完全共用一份测试，改测浏览器。

### 10.3 一份 Playwright 用例测五套页面

这份测试只需装在**一个**充当测试端的项目根，例如 lab-react；不必把五个项目合成 monorepo。先在任意一个完整页面项目启动开发服务器，记录实际 URL。回到测试端另开终端：

```bash
npm install -D @playwright/test
npx playwright install chromium
```

**测试端 `e2e/desk.spec.ts`**。根目录如有现成 Playwright 约束，按其 `testDir` 调整放置位置；若已有 Vitest 全量发现规则，避免把 E2E 路径也交给 Vitest。

```ts
import { test, expect } from '@playwright/test'

const address = process.env.LAB_URL ?? 'http://localhost:5173/'

test.beforeEach(async ({ page }) => {
  await page.goto(address)
  await expect(page.getByRole('heading', { name: '仪器借用台' })).toBeVisible()
})

test('选择不随过滤消失，密度跨层共享', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('+1').click()
  await button('+1').click()
  await expect(page.getByText('次数：2', { exact: true })).toBeVisible()
  await button('加载设备').click()
  const rows = page.getByRole('listitem')
  await expect(rows).toHaveCount(3)
  await page.getByRole('button', { name: /^选择\s*示波器$/ }).click()
  const query = page.getByRole('textbox', { name: '筛选设备' })
  await query.fill('仪')
  await expect(rows).toHaveCount(2)
  await expect(page.getByText('已选：示波器', { exact: true })).toBeVisible()
  await button('切换密度').click()
  await expect(page.getByText('密度：紧凑', { exact: true })).toBeVisible()
  await expect(rows.filter({ hasText: '紧凑' })).toHaveCount(2)
  await query.fill('频谱')
  await expect(page.getByText('无匹配设备')).toBeVisible()
  await query.clear()
  await expect(rows.filter({ hasText: '紧凑' })).toHaveCount(3)
})

test('先失败再恢复；错误和成功属于当前表单', async ({ page }) => {
  await page.getByRole('button', { name: '模拟失败' }).click()
  await expect(page.getByRole('alert')).toHaveText('HTTP 503')
  await page.getByRole('button', { name: '加载设备' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(3)
  const name = page.getByRole('textbox', { name: '借用人' })
  await name.fill('林')
  await name.press('Enter')
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('alert')).toContainText('2–20')
  await name.fill('  小林  ')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await name.press('Enter')
  await expect(page.getByText('已登记：小林', { exact: true })).toBeVisible()
})
```

在测试端运行，下面是假设地址，替换为当前终端显示的值。没有单独配置时按 Playwright Test 默认运行 Chromium。换另一个框架只改 URL。若没有设置 `LAB_URL`，默认尝试 5173。

```bash
# macOS / Linux
LAB_URL=http://localhost:5173/ npx playwright test e2e/desk.spec.ts
```

```powershell
# Windows PowerShell
$env:LAB_URL = 'http://localhost:4200/'
npx playwright test e2e/desk.spec.ts
```

这里使用[按角色定位](https://playwright.dev/docs/locators)和[自动重试断言](https://playwright.dev/docs/test-assertions)，让测试等待用户可见结果。`getByRole('listitem')` 也会数到“无匹配设备”占位行，所以空结果断言检查文字，而不是断言 0 个 li。若要严格验证竞态，别让一条“先看到成功就结束”的断言蒙混过关；应控制两次响应的释放顺序，确认旧请求**确实结束后**仍是新结果。

**已有 Cypress 的项目**也可以复用意图。下面是独立的 `cypress/e2e/desk.cy.js`，须已有 [Cypress E2E 配置](https://docs.cypress.io/app/end-to-end-testing/writing-your-first-end-to-end-test)并把 `baseUrl` 指向当前实验。不要同时维护两份完全相同的回归套件。

```js
describe('仪器借用台', () => {
  it('请求错误可恢复', () => {
    cy.visit('/')
    cy.contains('button', '模拟失败').click()
    cy.get('[role="alert"]').should('contain.text', 'HTTP 503')
    cy.contains('button', '加载设备').click()
    cy.get('ul li').should('have.length', 3)
    cy.get('[role="alert"]').should('not.exist')
  })
})
```

### 10.4 公平比较包体积与交互

1. **固定题目。** 五套都用相同数据、样式、字体和交互。清理脚手架演示 CSS 与资源。统一为 CSR 对 CSR，或另开 SSR 对 SSR 的组；如果只有一方用了整套图表库，就不能把差值都归给框架。
2. **固定产物。** 提交各自的锁文件，记录 Node、框架、插件和浏览器目标。用生产构建，Vite 模板通常用 `npm run build` 后本地 `npm run preview`；Angular 通过其 CLI 构建并按产物路径提供静态服务。做跨栈字节比较时，把所有静态产物放在相同服务器和压缩配置下。
3. **分开量字节。** 冷启动禁用缓存，记录 Document、CSS、首路由实际请求的 JS、数据载荷、解压资源大小和延迟块。再单独记录打开图表后的追加成本。导出 HAR，别把 source map、整个 dist 目录、未加载路由和首屏传输量混为一项。
4. **固定操作。** 在相同 CPU 和网络条件下，用同一大列表做筛选、切换密度、滚动和无关计数；测量时剔除教学延时的影响。用 Performance 看长任务、脚本、样式和布局，用框架分析器定位哪个组件重算。区分“输入到下一帧”的实验室测量与真实用户的页面级 INP。
5. **报告分布。** 对每个候选做相同次数的冷、热运行，交替测试顺序。记录样本量、原始记录、中位数和样本足够时的尾部延迟；若差距小于波动，记录“无法区分”。首屏可另观察 LCP，布局移动看 CLS。不要用一次本地分数得出全体用户结论。

| 候选与锁文件 | 环境、渲染模式、样本量 | 首路由 JS 传输 / 解压 | 延后 JS | 筛选延迟分布 | 键盘与错误恢复 | 决策 |
|---|---|---|---|---|---|---|
| 候选 A | 待填 | 待测 | 待测 | 待测 | 待测 | 待核 |
| 候选 B | 待填 | 待测 | 待测 | 待测 | 待测 | 待核 |

官方：[Chrome Network 数据列与导出](https://developer.chrome.com/docs/devtools/network/reference/) · [Chrome Performance](https://developer.chrome.com/docs/devtools/performance/) · [Web Vitals 对指标的定义](https://web.dev/articles/vitals) · [Vite 本地预览](https://vite.dev/guide/static-deploy.html)。

<a id="choose"></a>

## 11. 选型、练习与延伸阅读

### 11.1 一棵可以带去评审的决策树

先写出**一票否决条件**，例如“必须通过现有身份认证”“只能部署静态文件”“关键组件有受支持的适配器”“值班团队能接手”。不满足的方案先排除；剩下的用同一项业务任务比较。下面是本教程的工程建议，不是厂商排名。若阅读器不支持 Mermaid，下一张表可独立使用。

```mermaid
flowchart TD
  A["交付目标是什么？"] --> B{"可嵌入的独立组件？"}
  B -->|是| C{"需要跨框架复用？"}
  C -->|是| D["先试 Lit 或原生自定义元素"]
  C -->|否| E["沿用宿主栈；小部件可试 Preact"]
  B -->|否| F{"有稳定可用的既有栈？"}
  F -->|是| G["以既有栈为基线，验证真正的缺口"]
  F -->|否| H{"主要约束是什么？"}
  H -->|统一平台与复杂表单| I["Angular"]
  H -->|现成组件与 JSX| J["React"]
  H -->|模板与渐进接入| K["Vue"]
  H -->|更新粒度或交付预算| L["实测 Svelte、Solid 与基线"]
  G --> M{"哪些路由需要首屏 HTML？"}
  I --> M
  J --> M
  K --> M
  L --> M
  M -->|无| N["SPA；检查深链接与首包"]
  M -->|公开且可枚举| O["SSG；更新策略单独确认"]
  M -->|请求期变化| P["SSR 或混合；核对缓存隔离"]
```

### 11.2 场景推荐与否决条件

| 场景 | 首选验证 | 什么时候换一条路 | 最小验证任务 |
|---|---|---|---|
| 已有 Vue 3 + Vite 的仪器台、Three.js 编辑器或游戏工具 | 保留 Vue 3，渲染循环放独立对象；Pinia 只收可共享业务状态 | 若性能记录指向逐点响应式包装，先改缓冲区边界；若指向 GPU 上传，前端框架替换不是首要实验 | 开启回放并反复进入/离开页面，验证帧时间、内存和订阅注销 |
| 依赖成熟 JSX 组件、交互复杂的产品 | React + TS；内部 SPA 配 Router，公开内容再看 Next | 若团队没有精力维护表单、路由和数据约定，可比较 Vue 官方组合或 Angular | 把最难的表格、表单和权限路由接起来再决定 |
| 多团队审批系统、长期支持、强依赖注入 | Angular + Router + Forms；按复杂度引入 RxJS 或 NgRx | 小型嵌入脚本或团队无 Angular 经验且交付时间很短时，先试现有栈 | 做跨字段校验、未保存离开提示、权限失败和一次升级演练 |
| 小团队做内容产品、图文与交互混合 | Svelte 5 + SvelteKit，或 Vue + Nuxt | 如果目标平台不支持所需适配器，或核心编辑器仅有可靠 React 封装，重新比较 | 同时交付一页静态文章和一页登录态预览，测首次加载与水合 |
| 大量独立单元格、图形交互或编辑器面板 | 把 Solid 2 与现有方案并排做一块高频区域 | 若关键依赖只有 Solid 1 适配，或时间主要耗在绘制本身，先解决该阻塞 | 固定数据和绘图库，记录输入、依赖更新、绘制三段时间 |
| 公开产品目录、文档和营销页 | 能构建时枚举就优先 SSG；按既有栈选 Next、Nuxt、SvelteKit 或 Angular 预渲染 | 若价格按用户变化，避免缓存整页私有内容；首屏 JS 仍超预算且交互稀疏时才比较 Qwik | 禁用 JS 看首屏，用不同账号检查内容，再验证发布后的缓存失效 |
| 多个宿主共用一个仪器面板 | Lit 自定义元素；若只面向一个 React 宿主，可比较 Preact 或原生组件 | 强依赖宿主 Context、选区、表单或路由时，跨界适配可能更贵 | 同一组件落到两个宿主，验证属性、事件、键盘、焦点和主题 |

**选型记录示例。** 假设已有 Vue 3 仪器台要增加实时波形。当前约束是复用设备选择器、保留团队调试经验、采集不能因标签页切换而重复订阅。先做 Vue 3 + Vite + 独立渲染器，框架只收可见统计和命令。对照方案是同一数据源、同一渲染器下的 Solid 面板。若性能瓶颈不在 UI 更新，停止迁移；若 UI 仍超项目约定的交互预算，且对照方案能稳定改善，再评估适配器、交接和维护成本。这里提出的是**试验条件**，并没有宣称跑出了差距。

一个可复用的记录格式：

| 问题 | 项目填写 |
|---|---|
| 最重要的三条用户路径是什么？ | 例如深链接进入 → 查找设备 → 登记并恢复失败 |
| 有哪些硬限制？ | 部署环境、浏览器、组件支持、权限、人员、预算 |
| 现有方案和最强替代方案各是什么？ | 写明版本、渲染模式、哪些库和服务相同 |
| 事前如何定义合格？ | 用户结果、包体预算、输入延迟、故障恢复、交付时间 |
| 证据是什么？ | 测试结果、构建清单、HAR、性能录制、维护者反馈 |
| 哪条新证据会推翻决定？ | 例如核心依赖停止支持，或真实流量中某一关键路径持续超预算 |

### 11.3 由易到难的练习

每题先写一句可观察的通过条件，再动手。初学只选一栈完成前四题；换一栈重复第 2、4、6 题，更容易发现心智模型的区别。

| 难度 | 作业 | 通过条件 | 卡住时看哪里 |
|---|---|---|---|
| 1 | 给计数器加 −1、归零和两倍显示 | 0 时禁止减；两倍值没有独立 setter | 快照与派生值，第 3–7 章 |
| 2 | 给每行加备注和倒序按钮 | 排序不串行；筛掉再恢复仍能看到原备注 | 第 9.1 节，草稿按 ID 保存在父层 |
| 3 | 表单增加“必须已选择设备” | 未选时有明确提示；修正后可键盘提交；成功包含姓名和设备 | 第 9.3、9.9 节，焦点和错误关联 |
| 4 | 让服务端返回格式错误、空数组、重复 ID | 正确区分“没有数据”“没有匹配”“格式错误”，并可重试 | 第 2 章解析器与 LoadState |
| 5 | 两张借用台并排显示，支持共享或独立密度 | 共享模式两边联动，独立模式互不影响；DOM 的 id 也不重复 | 调整 Provider 层级、注入范围和 label 关联 |
| 6 | 用可手动完成的两个 Promise 做乱序测试 | B 先成功，A 后成功或失败，页面始终保留 B；卸载后无提交 | 第 9.4 节，检查中间状态与最终状态 |
| 7 | 实现按页缓存和行级星标 | 同键复用，不同租户隔离；A 失败不撤销 B；超时后可核实 | 第 9.5–9.6 节 |
| 8 | 把清单扩成大列表并按需加载详情 | 固定设备对比前后，记录节点、JS、输入延迟；键盘不丢焦点 | 第 9.7 和 10.4 节 |
| 9 | 部署公开目录与私人借用记录 | 公开页响应含正文；私人内容不进入公共缓存；直接刷新路由可用 | 第 8 章，检查原始响应与服务端授权 |
| 10 | 为同一需求做两栈评审 | 同一套验收卡、同一浏览器测试、各自锁文件、实测记录和一页决策说明 | 第 10–11 章，给出放弃候选的明确依据 |

**第 6 题的检查提示。** 可以用两个可控的异步完成点替代真实网络，不依赖“恰好等够了多少毫秒”。先保证 A 已发出，再发 B，释放 B，断言成功；最后释放忽略取消信号的 A，等待其 Promise 结束再断言一次。若 A 还没真正启动就被丢弃，只覆盖了取消启动，没覆盖迟到响应。

### 11.4 按目的延伸阅读

**官方文档、发布记录与开放标准。** 版本和行为以本节及各节就近引用的一手材料为准。查旧工程时优先切到已安装的主版本。本文使用公开页面，未使用付费墙后的内容。

- 理解更新：[React 状态快照](https://react.dev/learn/state-as-a-snapshot) · [Vue 响应式原理](https://vuejs.org/guide/extras/reactivity-in-depth.html) · [Angular Signals](https://angular.dev/guide/signals) · [Svelte Runes](https://svelte.dev/docs/svelte/what-are-runes) · [Solid 响应性](https://docs.solidjs.com/concepts/reactivity/)。
- 学会复用：[React 自定义 Hook](https://react.dev/learn/reusing-logic-with-custom-hooks) · [Vue 组合式函数](https://vuejs.org/guide/reusability/composables.html) · [Angular 依赖提供方式](https://angular.dev/guide/di/defining-dependency-providers) · [Svelte Context](https://svelte.dev/docs/svelte/context) · [Solid Context](https://docs.solidjs.com/reference/solid-js/components-context/create-context/)。
- 从组件到应用：[Next App Router](https://nextjs.org/docs/app) · [Nuxt 渲染模式](https://nuxt.com/docs/4.x/guide/concepts/rendering) · [Angular SSR](https://angular.dev/guide/ssr) · [SvelteKit 页面选项](https://svelte.dev/docs/kit/page-options) · [SolidStart 迁移](https://docs.solidjs.com/migration/from-solid-start/)。
- 从能运行到可维护：[TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) · [Vite](https://vite.dev/guide/) · [Testing Library](https://testing-library.com/docs/guiding-principles/) · [Playwright](https://playwright.dev/docs/intro) · [W3C 表单教程](https://www.w3.org/WAI/tutorials/forms/)。

**独立调查和第三方数据。** [Stack Overflow Developer Survey 2026](https://survey.stackoverflow.co/2026/technology/) 与 [State of JS 2025](https://2025.stateofjs.com/en-US/libraries/front-end-frameworks/) 用来了解受访开发者的使用情况；[IT Jobs Watch](https://www.itjobswatch.co.uk/jobs/uk/react.do) 是第 1 章英国职位观察的一个入口。调查与招聘统计不能互相替代。具体城市、语言、远程政策和岗位级别仍须另核。

**二手解读与参考手册。** [Patterns.dev：Render Props](https://www.patterns.dev/react/render-props-pattern/) 和 [HOC](https://www.patterns.dev/react/hoc-pattern/) 可帮助阅读存量 React 代码；[Cam Jackson：Micro Frontends](https://martinfowler.com/articles/micro-frontends.html) 适合讨论团队边界与独立部署；[MDN：HTTP 缓存](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) 可用于解释请求头。第 8 章的 MDN 链接同属平台参考资料。它们不代替框架当前 API 文档或 [HTTP 规范](https://www.rfc-editor.org/rfc/rfc9111.html)。

完成一次对照后，合上教程，试着独立回答：**谁拥有这份值？哪一次读取建立了依赖？哪一次写入有权提交？** 能在自己选的两套框架中沿着代码回答这三问，就能判断很多看似相似的写法是否真的等价。
