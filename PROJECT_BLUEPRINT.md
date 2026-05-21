# 麦克利兰 — 广告媒介监测评估管理系统 · 前端项目蓝图

> **用途**: 将此文件喂给 Claude Code（新会话）即可完整复现项目上下文，无需人工解释。  
> **最后更新**: 2026-05-21  
> **构建状态**: ✅ 通过 (0 TypeScript 错误, 1MB JS gzipped 273KB)

---

## 一、项目概览

| 项目 | 值 |
|------|-----|
| **产品名称** | 麦克利兰 广告媒介监测评估管理系统 (McClelland Ad-Media Monitoring & Evaluation) |
| **代码目录** | `D:\claude code test\lilan-lab` |
| **PRD 文档** | `D:\claude code test\md\deep-research-report.md` |
| **品牌资产** | `D:\claude code test\lilan-lab\src\assets\logo.png` (蓝色透明底 PNG) |
| **Base URL** | `/lilan-lab/` (vite.config.js 中设定) |

### 一句话定位

面向广告主、媒介采购、数据分析师、品牌公关、法务、管理员的 **全链路广告投放监测评估平台**。覆盖投前评估 → 投中监控 → 投后分析 → 舆情追踪 → 数据治理 → 合规审计 → 运维管理。

---

## 二、技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 框架 | React | 18.3 |
| 构建 | Vite | 6.0 |
| 语言 | TypeScript | (项目内 typescript) |
| 样式 | Tailwind CSS | 3.4 |
| UI 基座 | shadcn/ui 风格 (Radix + CVA) | — |
| 路由 | React Router DOM | 7.15 |
| 状态管理 | Zustand | 5.0 |
| 服务端状态 | TanStack React Query | 5.100 |
| 图表 | Recharts | 3.8 |
| 重型图表 (备用) | ECharts + echarts-for-react | 6.1 |
| 表单 | react-hook-form + zod | 7.76 + 4.4 |
| 图标 | lucide-react | 0.460 |
| 国际化 (已安装) | i18next + react-i18next | 26.2 |
| 工具函数 | clsx + tailwind-merge → `@/lib/utils` cn() | — |
| 路径别名 | `@/` → `./src/` | vite.config.js alias |

### 后端策略

**所有数据走 Mock 层**。`src/mocks/data.ts` 是唯一数据源。`src/services/apiClient.ts` 模拟 300ms 网络延迟。本项目无真实后端。

---

## 三、项目架构

```
src/
├── App.tsx                     # 根路由 + QueryClient + ProtectedRoute
├── main.tsx                    # 入口
├── index.css                   # 全局样式 + 设计 Token + 暗色主题
├── assets/
│   └── logo.png                # 公司 Logo (1MB PNG)
├── types/
│   └── domain.ts               # 全部 TypeScript 类型定义
├── lib/
│   ├── constants.ts            # ROUTES / NAVIGATION / ROLE_GROUPS / DESIGN_TOKENS
│   └── utils.ts                # cn() 工具函数
├── stores/
│   ├── authStore.ts            # Zustand: 认证 (6 个 mock 用户)
│   └── appStore.ts             # Zustand: 主题/侧栏/Toast/全局筛选器
├── services/
│   └── apiClient.ts            # 模拟 HTTP 客户端 (300ms 延迟)
├── mocks/
│   └── data.ts                 # 全部 mock 数据
├── hooks/
│   └── useAuth.ts              # useAuth() / usePermission() 钩子
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx       # 主布局: Sidebar + Topbar + Outlet + Toast
│   │   ├── Sidebar.tsx         # 递归导航树，按角色过滤
│   │   ├── Topbar.tsx          # 顶栏: 搜索/主题/通知/用户菜单
│   │   └── PlaceholderPage.tsx # 建设中占位页 (已全部替换为真实页面)
│   └── ui/                     # shadcn 风格基础组件
│       ├── animated-characters-login-page.tsx  # 登录页 (带动画角色)
│       ├── button.tsx
│       ├── checkbox.tsx
│       ├── input.tsx
│       └── label.tsx
└── features/                   # 按业务域分组的页面
    ├── auth/pages/LoginPage.tsx
    ├── overview/pages/OverviewPage.tsx
    ├── monitor/pages/          # 投放监控 (4 页)
    ├── pre-eval/pages/         # 投前评估 (4 页)
    ├── post-eval/pages/        # 投后分析 (4 页)
    ├── integrations/pages/     # 集成管理 (5 页)
    ├── reports/pages/          # 报表中心 (4 页)
    ├── impact/pages/           # 影响分析 (4 页)
    ├── opinion/pages/          # 舆情监测 (5 页)
    ├── data-topology/pages/    # 数据平台 (4 页)
    ├── compliance/pages/       # 合规隐私 (5 页)
    └── ops/pages/              # 运维监控 (5 页)
```

---

## 四、状态管理

### authStore (`src/stores/authStore.ts`)

Zustand store，管理用户认证。

**6 个 Mock 用户**（所有密码统一为 `1234`）:

| 邮箱 | 角色 | 中文名 | 所属角色组 |
|------|------|--------|-----------|
| `erik@gmail.com` | advertiser | Erik (广告主) | business |
| `buyer@test.com` | buyer | 李明 (媒介采购) | business |
| `analyst@test.com` | analyst | 王芳 (数据分析师) | analysis |
| `pr@test.com` | pr | 陈颖 (品牌公关) | analysis |
| `legal@test.com` | legal | 赵正 (法务) | analysis |
| `admin@test.com` | admin | Admin (平台管理员) | admin |

**登录接口**: `login(email, password)` → 模拟 600ms 延迟 → 验证密码 `1234` → 返回 boolean。

### appStore (`src/stores/appStore.ts`)

- `theme`: `'light' | 'dark'` — 主题切换
- `sidebarCollapsed`: boolean — 侧栏折叠
- `globalFilters`: 全局筛选器状态
- `toasts`: Toast 通知数组, `addToast()` / `removeToast()`

---

## 五、角色权限系统

### 三组角色合并

```typescript
ROLE_GROUPS = {
  business: ['advertiser', 'buyer'],     // 业务组
  analysis: ['analyst', 'pr', 'legal'],  // 分析组
  admin: ['admin'],                      // 管理员全部可见
  all: ['advertiser', 'buyer', 'analyst', 'pr', 'legal', 'admin'],
}
```

- 导航菜单按角色组动态过滤 (`NAVIGATION` 数组中每项含 `roles` 字段)
- `useAuth()` hook 提供 `hasRole()`, `hasAnyRole()`, `isAdmin` 方法

---

## 六、设计系统

### CSS 变量 (Tailwind 扩展)

- 浅色/暗色主题通过 CSS 变量切换：`--background`, `--foreground`, `--card`, `--border`, `--primary`, `--destructive`, `--success`, `--warning`, `--muted` 等
- 颜色使用 HSL 变量，支持 Tailwind `bg-card`, `text-muted-foreground` 等语义类
- 额外配置：skeleton 动画、自定义滚动条、focus ring、grid pattern

### 组件复用模式

- 所有按钮: `className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted"`
- 主按钮: `className="... bg-primary text-primary-foreground ..."`
- 卡片: `className="bg-card border border-border rounded-xl p-5"`
- 表格: `className="bg-card border border-border rounded-xl overflow-hidden"` + 标准 table 结构

---

## 七、全部页面清单 (44 个路由)

### P0 核心模块 (已全部实现)

| 路由 | 页面文件 | 功能 |
|------|---------|------|
| `/login` | `LoginPage.tsx` | 动画角色登录页，品牌 "麦克利兰" + Logo |
| `/overview` | `OverviewPage.tsx` | 总览仪表板：6 KPI 卡片 + 趋势图 + 渠道分布 + 告警列表 |
| `/monitor/schedule` | `SchedulePage.tsx` | 排期甘特图，月头 + 任务行 + 进度条 |
| `/monitor/assets` | `AssetsPage.tsx` | 素材管理：卡片网格 + 版本树 + 上传拖拽区 |
| `/monitor/tasks` | `TasksPage.tsx` | 任务看板 (4 列) + 列表视图，SLA 截止 |
| `/monitor/audit` | `AuditPage.tsx` | 审计日志表 + 详情抽屉 (JSON diff) |
| `/pre-eval/placements` | `PreEvalPlacementsPage.tsx` | 媒体评估：权重滑块 + 热力图 + 评分卡片 |
| `/pre-eval/budget-simulator` | `BudgetSimulatorPage.tsx` | 预算模拟：滑块控件 + 方案对比折线图 |
| `/pre-eval/value-model` | `ValueModelPage.tsx` | 价值模型：5 因素权重 + 推荐预览 |
| `/pre-eval/ab-wizard` | `ABWizardPage.tsx` | A/B 测试向导 4 步骤 |
| `/post-eval/exposure` | `ExposurePage.tsx` | 曝光分析：维度 Tab + 组合图表 |
| `/post-eval/attribution` | `AttributionPage.tsx` | 归因分析：6 模型选择器 + 路径流图 + 贡献分布 |
| `/post-eval/competitors` | `CompetitorsPage.tsx` | 竞品分析：雷达图 + 象限散点图 + 矩阵表 |
| `/post-eval/export` | `ExportCenterPage.tsx` | 导出中心：任务列表 + 新建导出抽屉 |
| `/integrations/providers` | `ProvidersPage.tsx` | 集成供应商卡片 + 快捷链接 |
| `/integrations/keys` | `KeysPage.tsx` | API 密钥管理 + 过期警告 |
| `/integrations/sync-jobs` | `SyncJobsPage.tsx` | 数据同步任务 + 重试按钮 |
| `/integrations/mappings` | `MappingsPage.tsx` | 字段映射：源→目标配对行 |
| `/integrations/security` | `SecurityPage.tsx` | 安全配置：IP 白名单 + 密钥轮换 |
| `/reports/templates` | `ReportsPage.tsx` | 报表模板网格 (6 模板) |
| `/reports/editor` | `ReportEditorPage.tsx` | 报表编辑器：组件库 + 画布拖拽 |
| `/reports/dashboard-library` | `DashboardLibraryPage.tsx` | 仪表盘组件库：使用统计 + 预览 |
| `/reports/analysis-pipeline` | `AnalysisPipelinePage.tsx` | 分析管道：节点画布 (filter→aggregate→compare→export) |

### P1 影响分析 (已全部实现)

| 路由 | 页面文件 | 功能 | 涉及算法 |
|------|---------|------|---------|
| `/impact/kpi` | `KpiPage.tsx` | KPI 关联：选择器卡片 + 相关性矩阵表 + 双轴折线图 | Pearson 相关系数 |
| `/impact/causal` | `CausalPage.tsx` | 因果分析：DID/合成控制/断点回归方法选择器 + 反事实可视化 | DID (双重差分), Synthetic Control, Regression Discontinuity |
| `/impact/brand-lift` | `BrandLiftPage.tsx` | 品牌影响：认知/考虑/偏好/回忆 4 指标 + 面积图 + 投放前后对比 | Brand Lift Study |
| `/impact/anomalies` | `AnomaliesPage.tsx` | 异常检测：时序图 + 置信区间 + 异常表 + 根因分析 | Isolation Forest, LSTM 异常检测, 置信区间 ±σ |

### P1 舆情监测 (已全部实现)

| 路由 | 页面文件 | 功能 | 涉及算法 |
|------|---------|------|---------|
| `/opinion/channels` | `ChannelsPage.tsx` | 抓取渠道：平台卡片网格 + 关键词管理 + 启停控制 | — |
| `/opinion/sentiment` | `SentimentPage.tsx` | 情感分析：三分类趋势面积图 + 饼图分布 + 提及列表 | 情感分类 (BERT-based NLP) |
| `/opinion/topics` | `TopicsPage.tsx` | 主题聚类：聚类卡片 + 关键词标签 + 趋势折线图 | LDA/NMF 主题建模 |
| `/opinion/spread` | `SpreadPage.tsx` | 传播路径：三层节点图 (源→放大器→回声) + 影响力分布 | 影响力扩散模型 |
| `/opinion/crisis` | `CrisisPage.tsx` | 危机预警：24h 风险评分趋势 + 分级告警卡片 + 应急预案 | 风险评分模型 |

### P1 数据平台 (已全部实现)

| 路由 | 页面文件 | 功能 | 涉及算法 |
|------|---------|------|---------|
| `/data-topology/flow` | `FlowPage.tsx` | 数据流拓扑：5 层节点 (源→接入→存储→计算→服务) + 延迟面板 | — |
| `/data-topology/ingestion` | `IngestionPage.tsx` | 采集状态：8 任务表 + 类型/频率/延迟/成功率统计 | — |
| `/data-topology/models` | `ModelsPage.tsx` | 模型管理：6 模型卡片 + 算法/准确率/特征数/数据量 | 归因: Shapley Value + Markov Chain; NLP: BERT; 异常: Isolation Forest + LSTM; 优化: Reinforcement Learning; 分群: K-Means + GMM; 评分: XGBoost |
| `/data-topology/access-audit` | `AccessAuditPage.tsx` | 权限审计：访问日志表 + 允许/拒绝/拦截标记 + IP 追踪 | — |

### P1 合规隐私 (已全部实现)

| 路由 | 页面文件 | 功能 | 涉及算法 |
|------|---------|------|---------|
| `/compliance/retention` | `RetentionPage.tsx` | 数据保留：6 策略表 + 自动清理标记 + 逾期警告 | — |
| `/compliance/consents` | `ConsentsPage.tsx` | 同意管理：用户同意生命周期 + 版本追踪 + 过期预警 | — |
| `/compliance/rights-requests` | `RightsRequestsPage.tsx` | 权利请求：DSAR 处理流程 + SLA 截止 + 优先级 | — |
| `/compliance/automation-disclosures` | `AutomationDisclosuresPage.tsx` | 自动化说明：决策系统披露文档 + 发布/审核/草稿状态 | — |
| `/compliance/audit` | `ComplianceAuditPage.tsx` | 合规审计：6 法规框架检查 + 评分/发现/严重度 | — |

### P1 运维监控 (已全部实现)

| 路由 | 页面文件 | 功能 | 涉及算法 |
|------|---------|------|---------|
| `/ops/sla` | `SlaPage.tsx` | SLA 面板：6 指标卡片 + 可用性趋势图 + 违规标记 | — |
| `/ops/alerts` | `AlertsPage.tsx` | 告警订阅：7 规则表 + 通知渠道 (邮件/钉钉/短信/电话) + 启停 | — |
| `/ops/frontend-logs` | `FrontendLogsPage.tsx` | 前端日志：7 条目表 + 4 级筛选 (FATAL/ERROR/WARN/INFO) + 浏览器指纹 | — |
| `/ops/backup-restore` | `BackupRestorePage.tsx` | 备份恢复：6 任务表 + 全量/增量/配置/同步 + 恢复演练 | — |
| `/ops/status` | `StatusPage.tsx` | 系统状态：8 服务健康卡片 + 可用率/延迟/负载 | — |

---

## 八、Mock 数据层

### `src/mocks/data.ts` 提供：

- `mockCampaigns` (3 条)
- `mockPlacements` (3 条)
- `mockAssets` (3 条，含 versions)
- `mockMonitorTasks` (4 条)
- `mockKpiCards` (6 条)
- `mockAttributionPaths` (2 条)
- `mockCompetitors` (4 条)
- `mockAlerts` (3 条)
- `mockIntegrations` (4 条)
- `mockAuditLogs` (4 条)
- `mockExportJobs` (3 条)
- `mockTimeSeriesData` (曝光 30 天 + 渠道分布 + 区域分布)

### `src/services/apiClient.ts`

```typescript
class ApiClient {
  async get<T>(url: string): Promise<ApiResponse<T>>   // 模拟 300ms 延迟
  async post<T>(url: string, body: unknown): Promise<ApiResponse<T>>
  async upload<T>(url: string, formData: FormData): Promise<ApiResponse<T>>
}
```

---

## 九、页面内数据生成模式

所有页面的图表数据均在组件内用 `Array.from()` 即时生成，避免 mock 数据层膨胀：

```typescript
// 趋势数据
const data = Array.from({ length: N }, (_, i) => ({
  x: label,
  y: baseValue + Math.sin(i / freq) * amplitude + Math.random() * noise,
}));
```

这种方式使每个页面 self-contained，新会话中理解单个文件即可。

---

## 十、构建命令

```bash
cd "D:\claude code test\lilan-lab"
npm install          # 安装依赖 (已完成)
npm run dev          # 开发服务器 → http://localhost:5173/lilan-lab/
npm run build        # 生产构建 → dist/
npm run preview      # 预览生产构建
```

构建输出：`dist/index.html` + `dist/assets/index-*.js` (~1MB) + `dist/assets/index-*.css` (~35KB)

**注意**: 开发服务器 base 为 `/lilan-lab/`，访问 `http://localhost:5173/lilan-lab/` 才能看到路由。

---

## 十一、设计决策记录

1. **登录页保留原动画角色** — 仅替换品牌名 (YourBrand → 麦克利兰) + 添加 Logo
2. **角色三组合并** — business(广告主+采购) / analysis(分析师+PR+法务) / admin(全权限)
3. **无后端** — 所有数据 Mock，`apiClient.ts` 模拟网络延迟
4. **Recharts 为主** — 轻量图表场景用 Recharts，ECharts 已安装备用
5. **shadcn 风格而非直接使用** — Radix 原语 + CVA + Tailwind，无 CLI 脚手架
6. **单 bundle 策略** — 当前无代码分割，1MB JS 在可接受范围
7. **数据生成在组件内** — 避免 mock 文件过大，保持页面 self-contained
8. **所有页面完全实现** — 零 PlaceholderPage 残留，44 个路由全部指向真实组件

---

## 十二、如何在新会话中继续开发

将本文件内容喂给 Claude Code，然后说：

> "请先阅读 D:\claude code test\lilan-lab\PROJECT_BLUEPRINT.md，然后继续开发 [你的需求]"

Claude Code 将自动理解：
- 技术栈和项目结构
- 所有 44 个页面的位置和功能
- 状态管理和角色系统
- Mock 数据策略
- 构建和部署流程

---

## 十三、部署指南

### 选项 1: GitHub Pages (免费)

```bash
cd "D:\claude code test\lilan-lab"
npm run build
# 将 dist/ 推送到 GitHub 仓库的 gh-pages 分支
```

注意：需修改 `vite.config.js` 中 `base` 为 `'/<repo-name>/'`。

### 选项 2: Vercel (推荐)

```bash
npm i -g vercel
cd "D:\claude code test\lilan-lab"
vercel --prod
```

### 选项 3: Netlify

直接将 `dist/` 拖入 Netlify Drop。

### 选项 4: Cloudflare Pages

连接 GitHub 仓库 → 自动构建 `npm run build` → 输出目录 `dist`。

> **当前项目已构建完成，`dist/` 可直接部署到任意静态托管服务。**

---

## 十四、文件依赖关系图

```
main.tsx
  └─ App.tsx
       ├─ QueryClientProvider
       ├─ BrowserRouter (basename="/lilan-lab")
       ├─ ProtectedRoute
       │    └─ AppLayout
       │         ├─ Sidebar (从 constants.ts 读取 NAVIGATION)
       │         ├─ Topbar (主题/通知/用户)
       │         └─ Outlet → 44 个页面路由
       ├─ LoginPage (公共路由)
       └─ 404 → Navigate to /overview

每个页面:
  ├─ imports from '@/lib/utils' (cn函数)
  ├─ imports from 'lucide-react' (图标)
  ├─ imports from 'recharts' (图表)
  ├─ imports from '@/stores/authStore' (需要时)
  ├─ imports from '@/mocks/data' (需要共享数据时)
  └─ 内联 mock 数据 (Array.from 生成)
```
