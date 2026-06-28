# 待办事项应用 - 需求拆解文档

## 产品概述

- **产品类型**: 工具类 Web 应用
- **场景类型**: <scene_type>prototype-app</scene_type>
- **目标用户**: 需要管理日常任务的普通用户
- **核心价值**: 一个简洁的待办事项管理工具，帮助用户快速记录、跟踪和完成日常任务
- **界面语言**: 中文
- **主题偏好**: 浅色（清新蓝色调）
- **导航模式**: 无导航（单页工具应用）

---

## 页面结构总览

> **说明**：此表为页面生成的唯一数据源

**页面文件**: `index.html`（单文件应用，包含 HTML + CSS + JavaScript）

| 区域 | 说明 |
|-----|------|
| 应用头部 | 应用标题 + 任务统计（已完成/未完成数量） |
| 输入区域 | 任务输入框 + 添加按钮 |
| 任务列表区域 | 所有待办事项的列表展示 |
| 空状态提示 | 无任务时的引导提示 |

---

## 页面布局建议

- **布局模式**: 单栏布局 —— 工具类应用功能单一，单栏居中展示即可，移动端友好
- **视觉重心**: 任务列表 —— 用户核心操作是查看和管理任务，列表是主要交互区
- **结果承载区**: 任务列表区域；初始态为"暂无待办事项"空状态提示

---

## 数据来源声明

| 数据/操作 | 来源类型 | 实现要求 | mock 兜底 |
|---|---|---|---|
| 任务列表数据 | local-persist | localStorage 读写，key=`__app_todo_tasks`，存储 `ITask[]` 数组，页面加载时读取，增删改时同步写入 | 无（首次使用为空数组，显示空状态） |

> 类型选择 + 兜底约束见上方"数据来源声明方法论"段。

---

## 功能列表

- **应用整体**:
  - **页面目标**: 提供一个完整的待办事项管理工具，支持任务的添加、完成标记、删除和统计
  - **功能点**:
    - **添加任务**: 用户在输入框中输入任务内容，点击"添加"按钮或按 Enter 键，将新任务添加到列表顶部，输入框清空；空内容不允许添加
    - **标记完成/取消完成**: 每个任务前有复选框，点击切换任务的完成状态；已完成任务文字显示删除线样式
    - **删除任务**: 每个任务右侧有删除按钮，点击后从列表中移除该任务
    - **任务统计**: 应用头部实时显示"未完成 X 个"和"已完成 X 个"的数量统计
    - **数据持久化**: 所有任务数据自动保存到 localStorage，页面刷新后数据不丢失
    - **空状态提示**: 当任务列表为空时，显示友好的空状态提示文案

---

## 数据共享配置

| 存储键名 | 数据说明 | 使用页面 |
|---------|---------|---------|
| `__app_todo_tasks` | 任务列表，类型为 `ITask[]` | 主页面 |

```ts
interface ITask {
  /** 唯一标识，使用时间戳生成 */
  id: string;
  /** 任务内容 */
  content: string;
  /** 是否已完成 */
  completed: boolean;
  /** 创建时间 */
  createdAt: string;
}

-------

<scene_type>prototype-app</scene_type>

# UI 设计指南

## 1. 设计推导依据

- **参考意图**: Free —— 无参考材料，按产品语义与用户偏好自主设计
- **核心情绪 / 应用类型**: 轻量个人效率工具 —— 平静、专注、低认知负担的日常任务管理
- **独特记忆点**: 任务卡片像便签纸一样浮在柔和背景上，完成时不是粗暴划掉，而是整行优雅地淡入“已完成”的安静状态

## 2. Art Direction

- **方向名**: Soft Paper Notes
- **Design Style**: Rounded 圆润几何 + Warm Minimal 暖调极简 —— 待办事项是个人化的轻量工具，需要亲和力而非企业感；圆润形态降低工具冰冷感，暖调白底模拟纸张触感
- **DNA 参数**: 圆角 soft（卡片 rounded-xl，按钮 rounded-lg，输入框 rounded-lg）/ 阴影 subtle（卡片 shadow-sm，hover 时升至 shadow-md）/ 间距 spacious（任务列表项之间 gap-3，整体 padding 充裕）/ 字体方向 清晰无衬线，偏圆润字型 / 装饰手法 极简，仅用微妙的卡片阴影和完成状态的色彩过渡作为视觉锚点
- **应用类型**: Tool —— 单页工具，垂直任务流，移动端优先

## 3. Color System

**色彩关系**: 清新天蓝主色 + 同色系极浅蓝反馈底 + 暖白纸张背景
**配色设计理由**: primary 天蓝用于复选框选中、主按钮和品牌识别，传递清爽、可信赖的工具感；bg 使用暖白而非纯白，模拟纸张的柔和观感，降低长时间使用的视觉疲劳；accent 浅蓝用于 hover 态和选中浅底，与 primary 同色系但权重更低
**主色推导**: 用户明确要求“清新的蓝色调”，选择偏天蓝而非深蓝或蓝紫，保持轻量和亲和；暖白基底让蓝色更突出而不刺眼
**使用比例**: 60% 中性（暖白底 + 浅灰卡片 + 深灰文字）/ 30% 辅助（浅蓝 accent 底）/ 10% primary（复选框选中、主按钮、品牌锚点）

| 角色 | CSS 变量 | Tailwind Class | HSL 值 | 设计说明 |
|---|---|---|---|---|
| bg | `--background` | `bg-background` | hsl(40 20% 97%) | 暖白纸张背景，模拟便签纸的柔和基底 |
| card | `--card` | `bg-card` | hsl(0 0% 100%) | 纯白任务卡片，在暖白背景上形成轻微层次 |
| text | `--foreground` | `text-foreground` | hsl(220 10% 20%) | 深灰文字，柔和于纯黑，适合长时间阅读 |
| textMuted | `--muted-foreground` | `text-muted-foreground` | hsl(220 8% 55%) | 已完成任务文字、占位符、计数标签 |
| primary | `--primary` | `bg-primary` / `text-primary` | hsl(205 75% 52%) | 清新天蓝，复选框选中、主按钮、品牌识别 |
| primaryForeground | `--primary-foreground` | `text-primary-foreground` | hsl(0 0% 100%) | primary 上的白色文字和图标 |
| accent | `--accent` | `bg-accent` | hsl(205 60% 94%) | 极浅蓝，hover 浅底、选中行反馈、Skeleton |
| accentForeground | `--accent-foreground` | `text-accent-foreground` | hsl(205 40% 40%) | accent 上的文字，比 primary 更弱，用于次级信息 |
| border | `--border` | `border-border` | hsl(220 10% 88%) | 输入框、卡片边界，轻量分隔 |

**语义色提示**:
- 成功（完成状态）：bg `hsl(150 40% 94%)` / border `hsl(150 30% 78%)` / text `hsl(150 35% 35%)`，低饱和绿，与 primary 天蓝保持相近饱和度，不跳脱
- 错误（删除确认）：bg `hsl(0 50% 95%)` / border `hsl(0 45% 82%)` / text `hsl(0 50% 45%)`，柔和红，仅用于删除按钮 hover 态，不做大面积警告

## 4. 字体与节奏

- **font-display**: Noto Sans SC —— 中文待办内容需要清晰可读，圆润字型与 Soft Paper Notes 方向一致
- **font-body**: Noto Sans SC —— 与 display 统一，保持工具界面的字体一致性
- **字号**: H1 text-2xl（页面标题）；body text-base（任务内容）；muted text-sm（计数标签、占位符）
- **圆角**: soft —— 卡片 rounded-xl，输入框和按钮 rounded-lg，复选框 rounded-sm（小圆角保留可点击感知）

## 5. 全局布局契约

- **Reference Layout Use**: 按需求结构推导 —— 单页垂直任务流：标题区 → 输入区 → 统计栏 → 任务列表
- **Page / Section Order**: 页面标题 → 输入框 + 添加按钮 → 完成/未完成计数 → 任务卡片列表（每项含复选框、文字、删除按钮）
- **Standard Content Zone**: `max-w-lg`（移动端全宽，桌面端收窄至 512px 保持阅读舒适）+ `mx-auto`
- **Shell / Frame Alignment**: 无 chrome，纯内容页；内容容器独立居中
- **Padding & Rhythm**: `px-4 py-6 md:px-6 md:py-10`，任务列表项之间 `gap-3`，整体 8px 倍数节奏
- **Full-bleed Zones**: 无，所有内容受 Standard Content Zone 约束
- **Local Narrowing**: 无需进一步收窄，max-w-lg 已适合表单和列表
- **Overflow Strategy**: 任务文字过长时自动换行，不截断；列表过长时页面自然滚动
- **Flexibility Boundary**: 允许移动端调整 padding 和卡片内边距；max-w-lg、圆角系统和主色保持一致

## 6. 视觉与动效

- **装饰**: 无额外装饰，仅靠卡片阴影和色彩过渡建立层次
- **阴影/边界**: 轻 —— 卡片 `shadow-sm`，hover 时 `shadow-md`；输入框聚焦时边框变 primary
- **动效**: 精致 —— 复选框选中时有微小的缩放弹跳（`scale-110` 再回弹）；任务完成时文字颜色和删除线用 `transition-colors duration-300` 平滑过渡；任务添加/删除使用 `transition-all` 淡入淡出

## 7. 组件原则

- 复选框：Default 浅灰边框 + 白底；Hover 边框变 primary；Checked primary 实心底 + 白色对勾图标 + 微弹跳动效；Focus 保留 `focus-visible:ring-2 ring-primary/30`
- 删除按钮：Default 透明底 + textMuted 图标；Hover 浅红底 + 红色图标；Focus 同 hover + ring
- 输入框：Default 白底 + border 边框；Focus border 变 primary + `ring-2 ring-primary/20`；Placeholder textMuted
- 主按钮（添加）：Default primary 实心；Hover 加深 8% 亮度；Disabled 灰色底 + textMuted 文字
- 空状态：列表为空时显示轻量插画或图标 + "还没有任务，添加一个吧" 的 textMuted 提示

## 8. Image Direction

- **Image Role**: 无强制图片需求，优先通过排版、色彩和局部图形建立视觉记忆点
- **Image Art Direction**: 若需空状态插画，使用极简线条风格，单色（与 primary 同色系浅蓝），内容为一只手拿笔在便签纸上打勾的场景，线条流畅、留白充足
- **Image Prompt Keywords**: 无
- **Image Avoidance**: 避免通用商务插画、3D 卡通人物、过度装饰的空状态图

## 9. Anti-patterns

- **Split personality**: 不要在任务卡片用圆角、输入框却用直角；全站统一 rounded-lg/rounded-xl 体系
- **Phantom tokens**: 不编造不存在的 CSS 变量；所有颜色引用必须来自本指南定义的 9 角色色板
- **Default SaaS drift**: 不要回到默认 Material 蓝或 shadcn 默认中性灰卡片；用暖白 bg + 天蓝 primary 塑造本产品独有气质
- **Invisible interaction**: 复选框、删除按钮、输入框都必须有 `focus-visible` 键盘可见状态
- **Mono-hue tyranny**: primary 天蓝只用于复选框选中态和主按钮；hover 底、选中行反馈用 accent 浅蓝；删除按钮 hover 用语义红
- **Status color drift**: 完成状态的绿色和删除的红色饱和度必须与 primary 天蓝对齐（±15%），不能出现高饱和绿/红刺眼跳脱