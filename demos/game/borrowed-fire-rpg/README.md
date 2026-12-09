# 借火问仙 · 碗底的七十文

一款可在浏览器里游玩的短篇 3D RPG。陆余年从渡口的一碗热汤出发，在小山村拾柴、听消息，走上山道向苏拙借剑。村里欠着七十文，山上又添一笔人情账。

## 本地运行

使用 Node.js 22.12 或更新版本。在仓库根目录执行：

```sh
cd demos/game/borrowed-fire-rpg
npm install
npm run dev
```

打开终端显示的本地地址。项目使用 Vue 3 Composition API、Vite 和 Three.js，浏览器需支持 WebGL 2。

```sh
npm test
npm run build
npm run preview
```

`npm run preview` 在本机提供生产构建。也可将整个 `dist/` 复制到另一台电脑，在项目目录用 Python 3 启动静态服务：

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

在浏览器打开 `http://127.0.0.1:8080/`。首次安装依赖需要网络；构建完成后，游戏、模型、纹理、字形回退和合成音效都在本地。目标机器只需现代浏览器和静态服务器。Vite 使用相对资源路径，也可把构建目录放到网站的子路径。双击 HTML 的 `file://` 方式不属于 ES 模块版的启动方式。

**锁文件。** `package-lock.json` 由 npm 生成，随项目提交，记录直接与间接依赖、平台可选包和下载完整性校验。复现同一套依赖可用 `npm ci` 替代 `npm install`。`node_modules/` 和 `dist/` 均为本机生成的目录。

## 操作

| 操作 | 方法 |
|---|---|
| 移动 | WASD 或方向键，方向跟随屏幕。靠近柴捆即可拾取。 |
| 交谈 | 走到人物跟前，按 E、空格、点击人物或点击下方交互提示。 |
| 推进一句对白 | E、空格、点击对白框。 |
| 出剑 | 借火后走近秤砣，等剑鸣响、裂纹亮时按空格，或点击秤砣／劈砍按钮。静音时可以只看裂纹和 HUD。 |
| 触屏 | 左侧摇杆移动，右侧按钮交互或出剑；点对白框继续。 |
| 暂停、声音 | Esc 或暂停按钮暂停／继续。切走窗口会自动暂停；声音按钮可切换剑鸣。 |
| 再来一局 | 结算页点“重新开始”。 |

## 主线任务

1. **渡口汤摊。** 罗婆婆把缺口碗转半圈，请陆余年到村边拾干柴。接下托付后，走近上方有金色光点、用麻绳扎起的柴捆；集齐十捆送回汤摊。
2. **杂货铺。** 陶桂枝透露苏拙在山道练剑。离开铺子，沿“山道”木牌旁的石阶上行。
3. **借火。** 听完苏拙的话取得剑意，界面登记「欠苏拙：剑意一回」。剑意持续 16 秒。靠近大秤砣，只在裂纹发亮的窗口内命中；挥早可以等下一声。超时须回到苏拙身边再借，债目保留一笔。
4. **回摊交账。** 秤砣裂开，山路恢复通行。听苏拙说“借的东西，要还的”，再回汤摊。罗婆婆转过半圈碗，露出划掉“七十文”的欠条。读完“这回，汤趁热喝。”才进入结算，显示「七十文欠账已清」、本局用时和累计拾柴数。

## 工程结构

```text
index.html                      Vue 应用挂载点
package.json                    依赖和运行脚本
package-lock.json               可复现的 npm 依赖树
vite.config.js                  Vue 编译、相对资源路径和构建分包
.gitignore
README.md
src/
  main.js                       挂载 App
  App.vue                       创建一个游戏会话，装配画布与界面
  config.js                     移速、拾取及交互距离、柴数、战斗窗口
  game/
    createGameSession.js        一局游戏的生命周期、输入命令、UI 订阅
    exploration.js              连接人物、场景、交互和渲染
  core/
    renderer.js                 Three.js 渲染器和画布尺寸
    loop.js                     单一帧循环
    input.js                    键鼠输入、触屏方向、窗口失焦
    camera.js                   菜单全景、跟随镜头、转碗特写
    collision.js                圆形角色与障碍、分步移动和沿墙滑动
    interaction.js              距离判断和点击射线拾取
  world/
    createWorld.js              组合地图、可走区域、交互物位置
    terrain.js                  河岸、山峦、雾、植被和光照
    village.js                  村舍、栈桥、船与路标
    soupStall.js                汤摊、转碗动作与欠条贴图
    generalStore.js             杂货铺
    mountainPath.js             山道石阶与隘口
    modeling.js                 低多边形几何、材质和静态网格合并
    architecture.js             瓦顶、木构、窗棂等共用部件
  entities/
    characterModel.js           共用人物模型和关节
    player.js                   陆余年、步态与挥剑动作
    grannyLuo.js
    taoGuizhi.js
    suZhuo.js
    firewood.js
    scaleWeight.js              裂纹与碎块
  quests/
    questDefinitions.js         目标文案和债目文案
    questMachine.js             任务阶段与合法转换
    gatherFirewood.js           拾柴、去重、交付
    askAround.js                打听山道消息
    borrowFire.js               借火尝试、剑鸣、命中窗口、重试
    settleDebt.js               最后一次交谈、转碗完成、清账
  dialogue/
    grannyLuo.js
    taoGuizhi.js
    suZhuo.js
    dialoguePlayer.js           逐句播放和对话结束回调
  audio/
    swordChime.js               Web Audio 合成剑鸣
  ui/
    GameCanvas.vue              画布挂载与卸载
    GameHud.vue                 探索、借火、暂停和交互提示
    QuestTracker.vue            目标、拾柴进度和债目
    DialogueBox.vue             说话人、台词和推进按钮
    StartMenu.vue
    ResultScreen.vue
    GameIcon.vue
    TouchControls.vue
    useGameSession.js           把只读快照接入 Vue 的 shallowRef
    theme.css
tests/
  quest.test.js                 任务顺序、命中、重试、末句和重开回归
```

## 状态与扩展

`GameCanvas` 挂载时把画布交给会话。会话持有唯一的渲染循环、输入绑定和任务状态机，重开会复用画布。键鼠与 Vue 按钮提交相同的游戏命令；会话只把显示所需的状态交给 Vue。角色坐标、相机、几何体和材质保留在 Three.js 一侧。

剑鸣、裂纹和劈砍判定取自同一局内时钟。暂停会冻结该时钟，后台时间不消耗剑意。结尾的状态机会等 `swingBowl()` 完成再播放末句，也会忽略上一局迟到的动画回调。

- **改台词**时编辑 `src/dialogue/` 下对应人物文件。人物造型在 `src/entities/`。
- **改战斗手感**时调整 `config.js` 中的 `borrowDuration`、`chimePeriod`、`hitWindow` 和 `slashCooldown`，计时单位均为秒。
- **加地图或 NPC** 时在 `world/` 构造场景，在 `createWorld.js` 注册交互对象、位置和碰撞区域。提高拾柴目标时也要在该文件增设足够的柴捆位置。
- **加任务阶段**时在 `quests/` 定义推进条件，补充目标文案和对白，保留现有 HUD 的状态接口。任务测试可以直接在 Node 中运行。
