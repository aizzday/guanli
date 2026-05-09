# 饮食与运动记录 SPA

这是一个基于 Next.js + Tailwind CSS + Lucide React 的单页应用，采用现代极简风格与 Apple 风格毛玻璃设计。项目核心目标是构建一个移动端友好的饮食与运动记录工具，并支持本地持久化与日期切换历史查看。

## 项目核心功能

- 今日概览卡片：显示“已摄入热量”、“运动消耗”、“当前热量缺口”。
- 自定义每日目标：通过设置面板修改目标热量，并实时计算热量缺口。
- 智能食物库建议：食物名称输入时显示内置自动补全建议，选中后自动填充热量值。
- 数据持久化：使用 LocalStorage 保存记录，刷新页面后数据不会丢失。
- 历史记录与每日翻篇：按日期保存日志，支持切换查看昨天或更早日期的数据。
- 清空今日数据：支持当前日期记录一键重置。
- 视觉与交互：保留玻璃质感、渐变背景、圆角面板与 Framer Motion 过渡动画。

## 现在的存储结构

- `diet-logs`：按日期保存的日志对象。
- `diet-target`：每日目标热量值。

示例：

```json
{
  "2026-05-08": {
    "meals": [ ... ],
    "workouts": [ ... ]
  },
  "2026-05-09": {
    "meals": [ ... ],
    "workouts": [ ... ]
  }
}
```

## 技术栈

- Next.js 14
- React 18
- Tailwind CSS 3
- Lucide React 图标库
- Framer Motion 动效

## 目录结构

- `app/` - Next.js 路由与页面组件
  - `page.tsx` - 应用主页实现
  - `layout.tsx` - 全局布局与样式导入
- `styles/` - 全局 Tailwind 样式
- `tailwind.config.ts` - Tailwind 配置
- `postcss.config.js` - PostCSS 配置
- `package.json` - 依赖与脚本
- `tsconfig.json` - TypeScript 配置

## 安装与运行

```bash
npm install
npm run dev
```

默认启动后，可在浏览器中访问 `http://localhost:3000`（或命令行输出的本地地址）。

## 主要开发命令

- `npm run dev`：开发模式启动
- `npm run build`：生产构建
- `npm run start`：生产环境启动
- `npm run lint`：运行 Next.js ESLint 配置

## 未来修改与 README 更新指南

每次对项目功能、数据结构、存储方式、用户交互或界面样式进行修改时，请同时更新本 `README.md`，以保持文档与代码的一致性。

建议更新内容包括：

- 新增或修改的用户功能说明
- 数据结构变化说明
- 新增依赖或脚本说明
- 运行方式或配置变化
- 页面布局/组件变化说明

## 可扩展方向

- 接入真实食物营养 API（如 Edamam、FatSecret）
- 增加食物分类与标签管理
- 添加用户登录与跨设备同步
- 增强历史统计图表与趋势分析
- 支持深色模式

## 备注

如果你要继续开发，建议保持 `app/page.tsx` 中的业务逻辑清晰，并将复用逻辑抽离到自定义 Hook 或组件中。例如：

- `useLocalStorage`
- `useDailyLogs`
- `FoodSuggestion` 组件
- `SettingsModal` 组件

这样能方便后续扩展与维护。
