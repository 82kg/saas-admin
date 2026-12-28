# SaasAdmin 前端（Ant Design Pro）

基于 **Ant Design Pro 6 / Umi Max 4 + React 19 + Ant Design 6 + TypeScript** 构建的企业级中后台，完整复刻旧版 Vue3 前端的功能。

## 特性

- 租户端（`/login`）与平台端（`/platform/login`）双入口，独立令牌与鉴权
- 后端 `/getRouter` 动态菜单，运行时通过 `patchClientRoutes` 动态注入路由
- ProLayout 侧边栏布局、ProTable 列表、搜索表单、分页与列设置
- JWT 无感刷新（租户端 `utils/request.ts`、平台端 `utils/platformRequest.ts`）
- 菜单/字典同层拖拽排序、菜单树搜索高亮、权限树设置
- 代码生成器（导入数据表、字段配置、生成目录预览、代码预览与下载）
- 个人中心（基础设置、个人信息、修改密码）、暗黑主题（SettingDrawer）

## 技术栈

- 核心框架：React 19 / Umi Max 4（@umijs/max）
- 脚手架与布局：Ant Design Pro 6（ProLayout、ProTable、SettingDrawer）
- UI 组件库：Ant Design 6
- 编程语言：TypeScript 5
- 图表：ECharts 6
- 富文本：wangEditor 5
- 打包器：Webpack（Umi Max 默认）

## 目录结构

```text
web/
├─ config/                  # Umi 配置
│  ├─ config.ts             # 主配置（hash、publicPath、layout、antd、request、access）
│  ├─ routes.ts             # 静态路由（登录页、平台端、首页、个人中心、404）
│  ├─ defaultSettings.ts    # ProLayout 默认主题与布局
│  └─ proxy.ts              # 开发环境接口代理
├─ public/                  # 静态资源（logo、登录插画、loading 脚本）
├─ src/
│  ├─ api/                  # 后端接口定义（platform/、system/、common、login）
│  ├─ components/           # 公共组件（SIcon、DictLabel、SChart、SUpload、SEditor 等）
│  ├─ constants/icons.ts    # 可用图标清单
│  ├─ pages/                # 页面（登录、平台端、首页、system 各模块、个人中心）
│  ├─ services/             # 动态路由/菜单转换逻辑
│  ├─ utils/                # 请求封装、令牌存储、表格工具、字典工具
│  ├─ app.tsx               # 运行时配置（getInitialState、layout、request、patchClientRoutes）
│  ├─ access.ts             # 权限映射
│  └─ requestErrorConfig.ts # Umi request 错误配置
├─ .env.development         # 开发环境变量（代理目标、接口前缀）
├─ .env.production          # 生产环境变量（部署基础路径、接口前缀）
└─ package.json
```

## 快速开始

### 环境准备

- Node.js >= 22

### 安装依赖

```bash
cd web
npm install
```

### 配置后端地址

编辑 `.env.development`：

```env
# 开发环境后端服务地址（Umi 代理将 /adminapi 转发到该地址）
API_PROXY_TARGET = 'http://127.0.0.1:8000'
```

### 开发环境运行

```bash
npm run dev
```

默认地址：http://localhost:8001

- 租户端登录：`/login`（企业编码默认 `default`，账号 `admin`，密码 `123456`）
- 平台端登录：`/platform/login`

### 生产构建

```bash
npm run build
```

构建产物输出到 `web/dist`，生产环境默认部署路径 `publicPath` 为 `/web/`（可在 `config/config.ts` 中按 Nginx 子目录配置调整）。

### 类型检查

```bash
npm run tsc
```

## 配置文件说明

- `config/config.ts`：`esbuildMinifyIIFE: true` 用于避免多 chunk 压缩后辅助函数命名冲突
- `.env.production`：`UMI_APP_API_BASE_URL` 为接口前缀，`UMI_APP_BASE_URL` 为前端部署基础路径
- `src/app.tsx`：`render` 钩子预加载租户动态菜单，`patchClientRoutes` 将后端菜单转换为路由注入到 ProLayout 布局下
