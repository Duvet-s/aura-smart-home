# AURA · 智能家居控制中枢

> 一句话定位：一块暖色调磨砂玻璃质感的智能家居控制面板，在一个页面里看全屋状态、按房间控设备、一键切场景、盯安防、管能耗——全部数据本地模拟，开箱即用。

所有数据均为前端内存中的**本地模拟**，不接后端、不依赖外部图片与接口；背景支持**外观 DIY**（预设 / 自选颜色 / 上传本地图片），设置只保存在本机浏览器。

---

## 页面截图（1440 宽度，桌面端整页）

| 总览 | 房间 |
| --- | --- |
| ![总览](docs/screenshots/overview.png) | ![房间](docs/screenshots/rooms.png) |

| 场景 | 安防 | 能耗 |
| --- | --- | --- |
| ![场景](docs/screenshots/scenes.png) | ![安防](docs/screenshots/security.png) | ![能耗](docs/screenshots/energy.png) |

> 截图由无头浏览器在默认外观（落日橙预设）下生成，位于 `docs/screenshots/`。

---

## 技术栈

| 类别 | 选型 |
| --- | --- |
| 构建 | Vite 7 + React 19 + TypeScript 5.9 |
| 样式 | Tailwind CSS 4（`@tailwindcss/vite`），设计令牌集中写在 `src/index.css` |
| 状态管理 | Zustand 5（全屋状态 `src/store/useHomeStore.ts`，外观设置 `src/store/useAppearanceStore.ts`） |
| 图标 | lucide-react |
| 动效 | framer-motion 12 |
| 依赖镜像 | `.npmrc` 指向 npmmirror 国内镜像 |

## 本地运行

```bash
npm install      # 项目自带 .npmrc，默认使用 npmmirror 国内镜像
npm run dev      # 启动开发服务器，浏览器打开 http://localhost:5173
```

其他脚本：

```bash
npm run build      # 类型检查 + 生产构建（输出到 dist/）
npm run preview    # 本地预览生产构建（默认 http://localhost:4173）
npm run typecheck  # 仅执行 TypeScript 类型检查
```

---

## 功能清单

### 总览

- **全屋状态概览**：室内温度、室内湿度、空气质量（AQI / PM2.5）、用电功率四张指标卡，含迷你趋势图与状态徽章（舒适 / 干爽 / 优 / 实时），数值每 3 秒平滑更新。
- **场景快捷区**：回家、离家、影院、睡眠、晨起五个场景一键联动，并弹出联动提示浮层；可看到当前场景或「自定义」。
- **常用设备网格**：8 台首批设备（客厅灯光、空调、窗帘、音响、电视、空气净化器、门锁、扫地机器人），支持按房间筛选；卡片上可直接开关、拖亮度 / 开合度 / 音量滑杆、调空调温度与模式、切电视信号源，点击卡片空白处或标题打开设备详情抽屉。

### 房间

- **五个房间标签**：客厅、主卧、书房、厨房、卫生间，横向滚动 + 平滑指示条，当前房间保存在 store 中，切页返回保持。
- **房间环境头部**：实时温度、湿度、开启中设备数（如 `4 / 6 台`）；主卧空调、厨房油烟机、卫生间浴霸 / 热水器都会影响所在房间的温湿度读数。
- **房间设备网格**：15 台房间设备，复用同一套设备卡片与详情抽屉：

| 房间 | 设备 |
| --- | --- |
| 客厅（6） | 客厅灯光、空调、窗帘、音响、电视、空气净化器 |
| 主卧（3） | 主卧灯光、主卧空调、主卧窗帘 |
| 书房（2） | 书房台灯、书房音响 |
| 厨房（2） | 冰箱、油烟机 |
| 卫生间（2） | 浴霸、热水器 |

### 场景

- **五张场景大卡片**：回家、离家、影院、睡眠、晨起，每张卡片列出完整的联动设备清单（设备名 → 目标状态）。
- **一键启用**：点击「启用」后全屋设备状态立即同步到所有页面，当前场景在页头胶囊、摘要条与卡片高亮三处体现，并弹出提示浮层。
- **自定义回退**：启用场景后再手动改动任一设备，当前场景回到「自定义」，场景页取消激活高亮。
- 联动规则集中定义在 `src/data/scenes.ts`，改动 `patches` 即可调整；场景改变门锁状态时会在安防页自动追加一条「场景联动」记录。

### 安防

- **摄像头墙**：4 路本地模拟画面（客厅、玄关、阳台、车库），手写 SVG 场景剪影 + 扫描线 / 光带 / 噪点 / 暗角 / 红色 REC / 实时时间戳 / ONLINE 叠层；点击任意一路弹出放大查看弹窗（关闭按钮、点遮罩或 Esc 均可关闭）。
- **门锁与出入记录**：时间线展示谁、何时、开锁方式与备注；异常记录以红色边框、红色文字与「异常」标签标出。通过卡片、详情抽屉或场景改变门锁状态时，时间线顶部自动新增一条记录（最多保留 30 条）。
- **安防模式**：撤防 / 布防分段切换；布防后四路画面切换为琥珀色警戒边框与光晕并显示「警戒布防中」，顶部状态栏的安防胶囊在所有页面实时同步。

### 能耗

- **实时功率曲线**：手写 SVG 平滑折线图（Catmull-Rom → 贝塞尔）+ 渐变填充 + 当前值光点与参考虚线；进入页面后每 2 秒追加一个采样点（窗口 48 点）。
- **用电统计卡与设备占比**：今日 / 本周 / 本月三张统计卡（kWh、预估电费、环比涨跌徽标）；「各设备用电占比」横向条形图按当前即时功率排序，开关设备后实时重排。
- **节能建议**：3 张模拟建议卡（空调 26°C、热水器节能保温、离家场景一键断电），附预计每月可省电量。

### 全局：设备详情抽屉与外观 DIY

- **设备详情抽屉**：点击任意设备卡片标题或空白处从右侧滑出（窄屏全宽），支持 Esc、关闭按钮、点遮罩关闭，打开时锁定页面滚动并恢复焦点。按设备类型显示专属控制：灯光（亮度 + 三档色温）、空调（温度 + 6 种模式 + 四档风速）、窗帘（开合度滑杆 + 预设）、音响（播放控制 + 播放列表）、电视（音量 + 信号源）、空气净化器（PM2.5 / AQI + 风量）、门锁（解锁需二次确认弹窗）、扫地机器人（清扫 / 暂停 / 回充 + 模式）、冰箱（冷藏 / 冷冻温度 + 模式）、油烟机（三档风量）、浴霸（三档取暖 + 房间温湿度）、热水器（目标水温 + 即热 / 节能）。
- **外观 DIY（背景设置）**：从侧边栏（移动端为顶部栏调色盘按钮）打开「外观」面板：
  - **6 款预设背景**：落日橙、奶油杏、陶土红、焦糖棕（暖色渐变），雾灰、深夜蓝（中性款），点击即时生效；
  - **自定义颜色**：颜色选择器选纯色或双色渐变，带实时预览；
  - **上传图片**：选择本地图片作背景（`FileReader` 读取 dataURL，不上传服务器），`cover` 铺满，下采样保存并自动测量平均亮度；
  - **调节滑杆**：背景模糊度（0–40px）、背景暗化程度（0–85%）；
  - **可读性兜底**：背景过亮时自动加深遮罩（图片背景采用更严格的亮度上限），面板中会提示当前自动暗化的百分比；
  - **持久化**：设置保存在 `localStorage`（键 `aura.appearance.v1`），刷新后保留；提供「恢复默认」按钮。

---

## 设计说明

### 暖色设计令牌

所有颜色都走 `src/index.css` 中的设计令牌统一管理，组件里不写死冷色字面量：

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--ink` / `--ink-raised` / `--ink-deep` | `#171009` / `#1e150c` / `#120b06` | 深暖棕黑背景层 |
| `--warm-white` / `--warm-gray` | `#fff6ea` / `#c9b8a6` | 正文暖白、次要文字暖灰 |
| `--warm-muted` / `--warm-faint` | `#c6b4a1` / `#ab9783` | 弱化文字（提亮保证对比度） |
| `--accent-amber` → `--accent-clay` | `#f5a524` → `#e07856` | 主色琥珀 → 陶土橙渐变 |
| `--accent-honey` / `--accent-peach` / `--accent-terracotta` / `--accent-caramel` | `#ffd08a` / `#f2b58c` / `#c95b3c` / `#c98a3c` | 暖色强调层级 |
| `--accent-sage` / `--accent-mist` | `#8fb996` / `#9db7c4` | 空调等设备的小面积清凉点缀 |
| `--success` / `--warning` / `--danger` | `#6fd49a` / `#f5a524` / `#f07167` | 状态色（保持可辨识） |
| `--tag-*` | 同色系提亮色 | 着色小标签 / 胶囊上的文字色，保证小字号对比度 |
| `--glass-bg` / `--glass-border` / `--glass-highlight` | `0.08` / `0.14` / `0.18` | 磨砂玻璃底色、边框、内高光 |

- `@theme` 中以 `var(--...)` 引用 `:root` 普通变量作为单一来源，并覆盖 Tailwind 默认调色板（slate / cyan / indigo / violet / amber / emerald / rose 等）为暖色映射，因此已有工具类全局呈现暖色。
- 带 alpha 的颜色统一用 `rgba(var(--rgb-*), α)` 三元组令牌；数据层以 `'var(--rgb-...)'` 字符串存储强调色，模板插值后直接生效。
- 焦点环、滚动条、选区、`index.html` 的 theme-color 与内联 SVG favicon 同步改为暖色系。
- 可读性经无头浏览器逐页实测：默认暖色背景与亮色图片背景（自动暗化后）下五页全部文本元素对比度 ≥ 4.5:1（小字号）或 ≥ 3:1（大字号）。

### iOS 风格磨砂玻璃

- 卡片与导航：`backdrop-filter: blur(24px) saturate(160%)`，底色 `rgba(255, 244, 230, 0.08)` 暖白半透明，边框 `rgba(255, 255, 255, 0.14)`，顶部一道内高光 `inset 0 1px 0 rgba(255, 255, 255, 0.18)`，阴影柔和扩散，并叠加极细噪点纹理避免色带。
- 三级材质：`.glass`（基础卡片）< `.glass-raised`（侧边栏，模糊 28px / 透明略低）< `.glass-overlay`（抽屉、弹窗、外观面板，模糊 36px / saturate 170% / 底色更实），层级越高透明度越低、模糊越强；顶部栏使用 `.glass-bar`。
- 玻璃内部自带暖色压暗层（`--glass-tint*`），与背景暗化遮罩配合保证文字对比度。

### 背景 DIY 架构

- `src/data/appearance.ts`：6 款预设定义、滑杆范围与默认值；`src/lib/appearance.ts`：亮度计算、自动暗化下限、背景 CSS 生成、`localStorage` 读写、图片读取与下采样（`readImageFile`，最长边 1600px 的 JPEG dataURL）；`src/store/useAppearanceStore.ts`：Zustand 状态与持久化动作；`src/components/appearance/AppearancePanel.tsx`：设置面板；`src/components/layout/BackgroundFX.tsx`：全屏背景层（预设 / 纯色 / 渐变 / 图片 + 模糊 + 暗化遮罩 + 暗角 + 网格 + 噪点）。
- 自动暗化公式：`d ≥ (b − limit) / (b − ink)`，预设 / 纯色 `limit = 0.24`，图片背景 `limit = 0.15`、上限 95%；实际暗化取 `max(手动暗化, 自动下限)`。

### 响应式与无障碍

- 四档宽度（1280 / 1024 / 768 / 390）五页均无横向溢出；`< 1024px` 侧边栏收起为吸顶顶部栏（品牌 + 时钟 + 外观入口 + 横向滚动导航胶囊 + 状态胶囊），设备网格按 `1 → 2 → 3 → 4` 列自适应。
- 键盘可达：焦点环为琥珀色（`:focus-visible`，不做过渡、立即呈现）；抽屉 / 弹窗 / 外观面板支持 Esc 关闭、焦点自动移入并归还、打开时锁定页面滚动；遵循 `prefers-reduced-motion`。

---

## 模拟数据说明

- **无后端**：所有数据都是前端内存中的模拟数据，不发起任何网络请求（字体沿用系统字体栈，亦无外部图片）。
- **数据如何模拟**：`src/data/` 提供设备、房间、场景、安防、能耗的初始数据；`src/store/useHomeStore.ts` 是唯一数据源。`useSimulation` 每 3 秒触发一次 `tick`，对室内外温湿度、AQI、用电功率做小幅波动，并推进扫地机电量 / 清扫进度、音响播放进度、房间温度等，同时据设备状态实时计算功率与活跃设备数；能耗页挂载期间 `usePowerSampling` 每 2 秒追加一个功率采样点；`useClock` 每秒更新本地时间与监控画面时间戳。
- **刷新恢复初始状态**：设备、场景、安防模式、出入记录、功率曲线等全部保存在内存中，**刷新页面即恢复初始状态**。
- **唯一持久化例外**：外观设置（预设 / 自定义颜色 / 图片背景 / 模糊 / 暗化）保存在浏览器 `localStorage` 的 `aura.appearance.v1` 中，刷新后保留；在面板中点击「恢复默认」即可清除并回到落日橙预设。
- 玄关门锁与全屋扫地机器人属于总览页「常用设备」，不在五个房间标签的网格中，但仍可通过总览卡片、安防页或场景页控制。

---

## 目录结构

```text
.
├─ index.html                      # 页面入口、标题、暖色 theme-color 与内联 SVG favicon
├─ package.json
├─ vite.config.ts                  # Vite + React + Tailwind 插件，vendor 分包
├─ tsconfig.json
├─ .gitignore                      # 覆盖 node_modules、dist 等
├─ .npmrc                          # npmmirror 国内镜像
├─ docs/screenshots/               # 五页 1440 宽度整页截图（README 引用）
└─ src
   ├─ main.tsx                     # React 挂载入口
   ├─ App.tsx                      # 整体布局 + 页面切换 + 全局设备详情抽屉 + 外观面板
   ├─ index.css                    # 暖色设计令牌、iOS 磨砂玻璃材质、卡片、滑杆、动画、监控画面层
   ├─ types/home.ts                # 设备（12 类）、场景、房间、指标、导航、出入记录等类型
   ├─ data/
   │  ├─ devices.ts                # 17 台设备的初始状态、强调色、图标、选项、播放列表
   │  ├─ rooms.ts                  # 五个房间的标签配置与初始温湿度
   │  ├─ scenes.ts                 # 5 个场景及全屋设备联动规则
   │  ├─ navigation.ts             # 5 个导航项
   │  ├─ security.ts               # 4 路摄像头、开锁方式样式映射、初始出入记录
   │  ├─ energy.ts                 # 电价、采样窗口、今日/本周/本月统计与节能建议
   │  └─ appearance.ts             # 6 款背景预设、滑杆范围、默认值与图片限制
   ├─ store/
   │  ├─ useHomeStore.ts           # 全屋状态：页面、设备、抽屉、场景、安防、出入记录、功率采样、指标与 tick
   │  └─ useAppearanceStore.ts     # 外观设置：面板开关、预设/自定义/图片/模糊/暗化，localStorage 持久化
   ├─ hooks/
   │  ├─ useSimulation.ts          # 每 3 秒调用 tick
   │  ├─ usePowerSampling.ts       # 能耗页挂载期间每 2 秒追加功率采样点
   │  └─ useClock.ts               # 每秒更新的本地时间
   ├─ lib/
   │  ├─ home.ts                   # 设备状态/标签/功率估算、场景补丁描述、AQI 等级等纯函数
   │  └─ appearance.ts             # 亮度测量、自动暗化下限、背景 CSS、图片读取与下采样、存储读写
   ├─ pages/
   │  ├─ OverviewPage.tsx          # 总览页
   │  ├─ RoomsPage.tsx             # 房间页
   │  ├─ ScenesPage.tsx            # 场景页
   │  ├─ SecurityPage.tsx          # 安防页
   │  └─ EnergyPage.tsx            # 能耗页
   └─ components/
      ├─ layout/                   # BackgroundFX（背景 DIY 渲染层）、Brand、Sidebar（含外观入口）、MobileNav、TopBar
      ├─ appearance/               # AppearancePanel（外观设置面板）
      ├─ overview/                 # StatusOverview、SceneQuickBar、SceneToast、DeviceGrid
      ├─ devices/                  # DeviceCard、DeviceControls、DeviceDetailDrawer、DeviceDetailControls
      ├─ scenes/                   # SceneCard
      ├─ security/                 # CameraFeed、EntryTimeline
      ├─ energy/                   # PowerChart、DeviceShareBars
      └─ ui/                       # Toggle、AuraSlider、AnimatedNumber、Sparkline
```
