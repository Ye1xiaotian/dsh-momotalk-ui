<div align="center">

<img src="./lib/momotalk-dsh-mark.svg" width="88" height="88" alt="MomoTalk UI Logo" />

# MomoTalk UI for DeepSeek Harness

<p><strong>(｡•̀ᴗ-)✧ 老师！写代码太苦了，把 DeepSeek Harness 变成《蔚蓝档案》MomoTalk 吧——！</strong></p>

*Blue Archive MomoTalk-inspired frontend UI theme & workspace persona plugin for DeepSeek Harness.*

<p>
  <img src="https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.3-4A8ACA?style=flat-square&logoColor=white" alt="DSH Version" />
  <img src="https://img.shields.io/badge/Style-MomoTalk%20%26%20Schale-FB90A7?style=flat-square" alt="MomoTalk Style" />
  <img src="https://img.shields.io/badge/Theme-Daylight%20%2F%20Schale%20Night-5AC8D8?style=flat-square" alt="Theme Modes" />
  <img src="https://img.shields.io/badge/License-MIT-48B884?style=flat-square" alt="MIT License" />
</p>

`[ 叮咚——♪ ] 检测到老师正在敲代码，MomoTalk 专属终端已上线！`

</div>

---

> **老师！有新的未读消息哦—— (ﾉ>ω<)ﾉ**
>
> 你是不是也觉得原版工作区太冷冰冰了？装上这个由纯度极高的二次元老师整出来的皮肤插件，把你的每个 **工作区（Workspace）** 都变成联系表里的学生，把每一次 **会话（Session）** 都变成跟她的日常聊天记录——就连跑任务的时候，头像右上角都会偷偷亮起 **桃粉呼吸小圆点** 催你回来看消息哦！
>
> 放心啦，插件的所有配置、角色名片和头像图库都乖乖待在 `~/.dsh/dsh-momotalk-ui/` 里，**绝不会动你一条会话数据！**

---

## 界面预览

| Daylight 沙勒简约终端 & 顶栏运行光束 | Schale Night 午夜指挥深色 |
| :---: | :---: |
| ![Daylight Chat](./assets/screenshots/01-daylight-chat.png) | ![Schale Night](./assets/screenshots/02-schale-night.png) |

| 新会话「沙勒值班终端」动态问候页 | 角色编辑弹窗（开场白 · 水印 · 本地头像图库） |
| :---: | :---: |
| ![Hero Greeting](./assets/screenshots/05-hero-greeting.png) | ![Character Gallery](./assets/screenshots/04-character-gallery.png) |

| MomoTalk × Harness 进度条启动画面 |
| :---: |
| ![Boot Splash](./assets/screenshots/03-boot-splash.png) |

> *以上预览图基于 v0.2.0 真实样式脱敏渲染，不包含任何个人项目数据或游戏原作美术素材；在设置页或角色弹窗中可手动一键导入 11 所学院校徽到本机私有目录。*

---

## (♡˙︶˙♡) 这个插件能陪老师干嘛？

### 1. MomoTalk × SCHALE 原味一体化主题 &amp; 五大学院配色
- **MomoTalk Daylight（浅色原味界面）**：经典 `#FB90A7` 纯净桃粉顶栏搭配 `#4C5B70` 深灰蓝图标轨、清爽 `#F3F7FA` 联系人列与 `#EBF1F8` 纯净实底画布，让纯白消息卡、模块化学生档案卡与 2D 赛璐璐底影自然浮出层次。
- **Schale Night（午夜护眼指挥台）**：低眩光深海军蓝顶栏配顶部 **2px 珊瑚粉↔学院青蓝双色信号线** 与深邃 `#0D1420` 纯净实底画布，半夜赶 DDL 也不刺眼。
- **还原原版 MomoTalk 2D 视觉语言**：零斜纹、零毛玻璃、零斜切——端正圆角 `.mt-header-pill` 学生铭牌、简洁扁平 3px 左侧强调条学生档案卡、圆角社团标签与底部 `SCHALE LINK` 等宽遥测条。
- **五所学院主题强调色（Academy Accent）**：内置 **沙勒青蓝 / 千年科技蓝 / 圣三一暖金 / 阿拜多斯晴青 / 格黑娜绯红** 五套明暗自适应色板，联动左侧图标轨、激活工作区、顶部铭牌、顶栏运行光束与战术卡片。
- **跟随系统明暗（Auto）**：想偷懒的话就交给 DeepSeek Harness 自动同步。
- **&lt;1 帧瞬时切换 &amp; 和平共处**：自动检测 `dsh-claude-style` 等同行皮肤；启用 MomoTalk 时温柔休眠对方，关闭时干干净净零残留交还控制权，绝不打架 `(ง •̀_•́)ง`！

### 2. 经典三栏布局、战术卡片 &amp; 2D 赛璐璐体验
- **左侧导航双模式**：经典 **56px 深灰蓝竖排图标轨**（滚动常驻），或者小窗党最爱的 **顶部双列紧凑条**，设置页一键丝滑切换。
- **学生消息气泡双风格**：
  - **经典深灰蓝 `#4C5B70`**：MomoTalk 原味白字气泡（代码块、行内代码、表格自动保持高对比可读性）。
  - **纯白高对比卡片 `#FFFFFF`**：清透冷蓝描边 + 轻巧 2D 底影 + 淡天蓝行内代码胶囊，看长 Diff 也超舒服。
- **老师气泡配色**：学院天蓝 `#4A8ACA` / 桃粉 `#FB90A7` 随心切。
- **战术代码 / 思考 / 工具 / 羁绊计划卡**：代码块、深度思考卡、工具调用卡与计划评审卡全面换装 2D 赛璐璐硬边与学院色导引条，计划卡与工作流卡更自带粉嫩的 `RELATIONSHIP // PLAN` 羁绊剧情铭牌。
- **顶栏 2px 运行光束 &amp; 进度条启动画面**：模型深度求索时，顶栏底边亮起丝滑流畅的 2px 运行光束并同步居中状态胶囊；刷新或插件装载阶段会切换为带 **MomoTalk × Harness 图标、渐变进度条与动态文案** 的沙勒启动画面（自动跟随明暗主题，零毛玻璃纯实色卡片，出错或超时立即撤出不挡报错）。
- **MomoTalk 风格完成提示音**：用 Web Audio API 现场合成清脆的双音上行「叮-咚♪」（`B5 → E6`，零外部音频文件），支持开启/关闭、切换「全部回复完成 / 仅后台工作区完成」、调节 `0%–100%` 音量，并在设置页一键试听。
- **新会话「沙勒值班终端」动态问候页**：新建空白会话时呈现纯净实底画布、端正双色圆角 `SCHALE` 状态胶囊（早班 / 午后 / 黄昏 / 深夜四时段自适应色板 + 实时时钟）、**支持为每个工作区定制专属开场白（Greeting）**并与 16 条阿罗娜时段问候循环切换，以及带在线绿点的双环学生徽章与纯实色值班名牌（点击直达角色编辑弹窗）。
- **可选右下角陪伴立绘 / 水印层**：在设置页开启后，可在对话区右下角轻盈展示当前工作区的透明底 PNG / WebP 陪伴立绘（未单独上传时自动复用高清自定义头像），零滚动开销且不遮挡文字与代码。
- **2D 赛璐璐质感输入框**：对话输入卡与底部 `SCHALE LINK` 遥测条采用清晰描边与轻巧 2D 硬底影，聚焦时亮起强调色边框高亮。

### 3. 工作区 = 你的本命学生名录 `(๑•̀ㅂ•́)و✧`
每个工作区都可以单独设定：
- **角色名称**（Display Name）
- **社团 / 部门标签**（Club Tag，侧栏自动呈现圆角徽章）
- **个性签名 / 简介**（Bio）
- **专属新会话开场白**（Greeting，新建会话时优先显示在 Hero 问候气泡中）
- **右下角陪伴立绘 / 水印图**（支持透明底 PNG / WebP 自动压缩至 ≤420px）
- **基沃托斯主题色 &amp; 本地学院校徽（`academies/`）**（8 色色板 + 可在设置页/弹窗一键从第三方社区图库 SchaleDB 拉取 11 所学院校徽到本机私有目录 `~/.dsh/dsh-momotalk-ui/academies/`，开源仓库零原作美术素材）
- **MomoTalk 桃粉状态点**：
  - 后台运行中 → 头像右上角 **桃粉呼吸点** 扑通扑通跳
  - 后台悄悄跑完还没看 → **深桃粉未读提醒点** 等老师宠幸

### 4. 开源零原作素材：支持一键导入原版学院校徽 &amp; 高清本命头像！
本插件仓库严格保持 **零游戏原作美术素材**，未导入本地图片时使用干净字母占位；同时提供两种超顺手的个性化方式：
- **一键导入 11 所学院校徽（可选，默认绝不静默联网）**：在设置页或角色编辑弹窗点击 **「⬇ 导入原版学院校徽（SchaleDB）」**，插件会从第三方社区图库 SchaleDB 拉取纯白透明底校徽到你的本机目录 `~/.dsh/dsh-momotalk-ui/academies/`（支持跟随工作区主题色动态换圆形底盘；断网时也可点击「🏫 打开学院目录」手动放入 PNG / WebP）。
1. **点击上传**：点一下选 PNG / JPEG / WebP，前端 `<canvas>` 自动居中裁方压缩至 `≤32 KB`（保留清晰画质，拒收 SVG 防 XSS）。
2. **`Ctrl+V` 直接粘贴**：截图完在角色编辑弹窗里直接按下 `Ctrl+V`，瞬间贴上本命！*（放心，剪贴板里没图片时绝不会抢你输入框粘贴文字。）*
3. **拖拽直投**：把本地图片直接拖进弹窗预览框，松手就换上。
4. **本地头像图库 `~/.dsh/dsh-momotalk-ui/avatars/` + 自动随机分配**：把你收集的几十上百张老婆/学生高清头像（PNG / JPEG / WebP，单张 ≤2 MiB，上限 120 张）一次性丢进这个目录，支持在设置页或弹窗里 **「📂 打开头像目录」** 一键直达！开启 **「新工作区自动随机分配图库头像」** 后，新发现的工作区会自动抽一张还没用过的本地图片；不满意直接点工作区头像，在弹窗里 **「🎲 随机换一张」** 或点选缩略图即可随时更换。

---

## 安装教程（免构建，点两下就好）

> 兼容环境：`DeepSeek Harness >= 0.2.2-rc.3`

### 桌面版（Desktop Profile）——推荐！
```bash
dsh plugin --profile desktop add github:Ye1xiaotian/dsh-momotalk-ui
```

### 网页版（默认 Web Profile）
```bash
dsh plugin add github:Ye1xiaotian/dsh-momotalk-ui
```

> 装好之后重启 DeepSeek Harness，在 **设置 → MomoTalk UI 主题与角色设置** 里打开开关就能瞬间变身啦！`(ﾉ´ヮ`)ﾉ*: ･ﾟ`

### 本地头像图库目录在哪？
启动一次插件后，目录会自动创建在这里：
- **Windows**：`%USERPROFILE%\.dsh\dsh-momotalk-ui\avatars\`
- **macOS / Linux**：`~/.dsh/dsh-momotalk-ui/avatars/`

把你喜欢的 `PNG / JPEG / WebP` 头像文件丢进去，再到编辑工作区角色的弹窗里点一下 **「刷新图库」** 就可以直接选咯！（所有本机图库接口均受 loopback/owner 访问护栏保护，安全拒绝路径穿越与 SVG。）

---

## 一起折腾 / 本地开发

```bash
# 类型检查
npm run typecheck

# 构建产物（lib/host/index.js & lib/client.js）
npm run build

# 运行全部单元测试（node:test）
npm test
```

小约定：
- 本仓库会一并提交预构建的 `lib/`，这样大家用 `dsh plugin add github:Ye1xiaotian/dsh-momotalk-ui` 安装时**不用本地跑构建脚本**，零门槛直接起飞！
- 所有注入样式都严格限定在 `body[data-dsh-momotalk]` 作用域下。

---

## 更新记录

详见 [CHANGELOG.md](./CHANGELOG.md)。

## 说明与鸣谢
- 上面模仿了一下阿罗娜的语气不要介意（）
- 本插件为《蔚蓝档案》爱好者自制的非官方 DeepSeek Harness 界面皮肤，不包含任何游戏原作美术素材；大家可以自由地把喜欢的图片放进本地头像图库中使用。
- 感谢 DeepSeek Harness 插件生态及 `dsh-claude-style`、`dshmarket` 提供的多皮肤共存约定与插件规范。
- 本插件刚开始起步，如果使用过程中有建议或遇到问题，欢迎提交 Issue 或 PR。

## License

[MIT](./LICENSE) © 2026 Ye1xiaotian
