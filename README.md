<br />
<div align="center">
    <h1 style="font-size: 36px;color: #2c3e50;font-weight: 600;margin: 0 0 6px 0;">SaasAdmin</h1>
    <p style="font-size: 17px;color: #6a8bad;margin-bottom: 10px;">基于 ThinkPHP8 + React + Ant Design Pro 开发的多租户（SaaS）后台管理系统，支持租户隔离、RBAC 权限管理、代码生成器等特性。</p>
    <p>
        <a href="https://github.com/82kg/saas-admin" target="_blank">GitHub仓库</a> |
        <a href="https://github.com/82kg/saas-admin/issues" target="_blank">问题反馈</a>
   </p>
    <p align="center">
      <a href="https://www.php.net/"><img src="https://img.shields.io/badge/PHP-8-8892bf"></a>
      <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5-294e80"></a>
      <a href="https://www.thinkphp.cn/"><img src="https://img.shields.io/badge/ThinkPHP-8-6fb737"></a>
      <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61dafb"></a>
      <a href="https://umijs.org/"><img src="https://img.shields.io/badge/Umi%20Max-4-1890ff"></a>
      <a href="https://pro.ant.design/"><img src="https://img.shields.io/badge/Ant%20Design%20Pro-6-1677ff"></a>
      <a href="https://ant.design/"><img src="https://img.shields.io/badge/antd-6-1677ff"></a>
    </p>
</div>
<br />

> 本项目基于 [SpeedAdmin](https://github.com/atseps/speed-admin) 改造而来，采用共享库 + `tenant_id` 行级隔离实现多租户（SaaS）能力。详见 [多租户使用指引](./多租户使用指引.md) 与 [多租户改造方案](./多租户改造方案.md)。
>
> 前端 `web/` 目录已由 Vue 3 + Ant Design Vue 重构为 **Ant Design Pro 6（Umi Max 4 + React 19 + Ant Design 6 + TypeScript 5）**，功能与旧版保持一致。

## 多租户特性

- **两个入口**：租户端（`/login`，需填写企业编码）与平台端（`/platform/login`）账号体系独立
- **数据隔离**：模型查询自动带 `tenant_id` 条件，写入时强制归属当前租户
- **令牌隔离**：租户与平台使用不同 JWT 密钥与缓存前缀，互相不能访问对方接口
- **租户管理**：平台端支持开通、停用/启用、续期、重置管理员密码、删除租户
- **缓存与文件隔离**：字典、菜单、角色等缓存按租户隔离，上传文件按租户分目录存储

## 🚀 快速开始

### 环境要求

- **PHP**: >= 8.2
- **MySQL**: >= 5.7
- **Node.js**: ^22.18.0 || >=24.11.0


### 后端安装
1. 拉取代码
```sh
git clone https://github.com/82kg/saas-admin.git
```

2. 安装依赖

```sh
composer install
```

3. 配置环境变量

复制 `.env.example` 为 `.env`，配置数据库连接信息及 JWT 密钥（数据库默认字符集 `utf8mb4`，排序规则 `utf8mb4_general_ci`）。

4. 初始化数据

```sh
# 执行之前请先配置好你的数据库连接信息（需要空数据库）
php think install:database
```

5. 启动
```sh
php think run
```
默认后端地址：http://127.0.0.1:8000

### 前端安装

前端位于 `web/` 目录，基于 **Ant Design Pro 6 / Umi Max 4**。

1. **进入前端目录**
```bash
cd web
```

2. **安装依赖**
```bash
npm install
```

3. **配置后端代理地址**
在 `web/.env.development` 中设置 `API_PROXY_TARGET`，指定开发环境的后端服务地址（接口前缀 `UMI_APP_API_BASE_URL` 默认 `/adminapi`，由 Umi 开发代理转发）：

```env
# 后端服务地址
API_PROXY_TARGET = 'http://127.0.0.1:8000'

# 接口前缀（默认 /adminapi）
UMI_APP_API_BASE_URL = '/adminapi'
```

4. **启动**
```bash
npm run dev
```
默认前端地址：http://localhost:8001

### 默认账号

| 入口 | 地址 | 企业编码 | 账号 | 密码 |
| --- | --- | --- | --- | --- |
| 租户端 | `/login` | `default` | `admin` | `123456` |
| 平台端 | `/platform/login` | - | `admin` | `123456` |

### 前端常用命令（web/ 目录）

```bash
npm run dev      # 开发服务器（Umi Max，默认 8001 端口）
npm run build    # 生产构建，产物输出到 web/dist（默认部署路径 /web/）
npm run preview  # 预览构建结果
npm run tsc      # TypeScript 类型检查
```

### 生产部署说明

- 后端：将 `public/` 设为 Web 根目录，ThinkPHP 路由入口为 `public/index.php`
- 前端：执行 `npm run build` 后，将 `web/dist` 部署到 Nginx 的 `/web/` 目录（与 `web/config/config.ts` 的 `publicPath` 及 `.env.production` 的 `UMI_APP_BASE_URL` 保持一致）
- 需要将 `/adminapi` 反向代理到后端服务地址

## 特性

### 🔥 现代化全栈开发技术栈

#### TP8 + React + TypeScript + Ant Design Pro（Umi Max）

- **后端**：ThinkPHP 8 + ThinkORM + JWT + RBAC
- **前端**：React 19 + Umi Max 4 + Ant Design 6 + Ant Design Pro 6（ProComponents 3）+ ECharts 6 + wangEditor 5

基于最新技术生态构建，提供高效、稳定、类型安全的开发体验。

---

#### 🔐 安全与身份认证

**JWT 身份认证：** 基于 Token 的无状态鉴权，保障系统安全。

**Token 无感刷新：** 自动续签 Token，提升用户体验。

**RBAC 权限控制：** 基于角色的访问控制，精细化权限管理（菜单、按钮、API）。

**动态菜单路由：** 租户端菜单由后端 `/getRouter` 下发，前端运行时动态注入路由与菜单。

---

#### 📊 系统功能

**✅ 租户管理（平台端）：** 开通租户、启停用、续期、重置管理员密码、删除租户。

**✅ 系统管理（租户端）：** 用户管理、角色管理（权限树设置）、菜单管理（树形表格、搜索高亮、拖拽排序）、部门管理、字典管理（拖拽排序、缓存刷新）、登录日志（导出）、操作日志。

**✅ 个人中心：** 基础设置、个人信息、修改密码。

**✅ 操作日志记录：** 完整追踪用户行为，支持操作审计。

**🚀 代码生成器：** 平台端导入数据表 → 配置字段 → 预览生成目录与代码 → 生成并下载 / 生成到模块。

**🎨 多主题 & 暗黑模式：** 支持动态切换主题，适配不同场景需求。

**⚙️ 个性化配置：** 基于 ProLayout，支持界面布局等配置。

---

#### 🛠 技术特色

**前后端分离架构：** 职责清晰，便于协作与维护。

**TypeScript 支持：** 前端类型安全，减少运行时错误。

**Ant Design Pro：** 基于 Ant Design 的企业级中后台 UI 与 ProLayout / ProTable 方案，开箱即用，风格统一。

**代码智能提示：** 项目内置 `.claude/skills` 技能定义（`antd`、`pro-upgrade`、`saas-admin-coding`），配合编码规范进行开发。

**高效开发体验：** 丰富的前端组件 + 一键生成 CRUD 代码，提升开发效率。

## 目录结构

```text
saas-admin/
├─ app/                 # ThinkPHP 应用目录（adminapi 后台接口、api 前台接口）
├─ config/              # ThinkPHP 配置
├─ core/                # 核心扩展（基类、JWT、上传、代码生成器等）
├─ public/              # 后端 Web 入口目录
├─ route/               # 路由入口
├─ sql/                 # 数据库初始化脚本 install.sql
├─ web/                 # 前端（Ant Design Pro 6 / Umi Max 4）
│  ├─ config/           # Umi 配置（config.ts、routes.ts、defaultSettings.ts、proxy.ts）
│  ├─ src/
│  │  ├─ api/           # 接口定义
│  │  ├─ components/    # 公共组件（SIcon、DictLabel、SChart、SUpload、SEditor 等）
│  │  ├─ pages/         # 页面（登录、平台端、首页、system 模块、个人中心、异常页）
│  │  ├─ services/      # 动态路由与菜单转换
│  │  └─ utils/         # 请求封装、令牌、表格与字典工具
│  ├─ .env.development  # 开发环境变量（代理地址、接口前缀）
│  └─ .env.production   # 生产环境变量（部署基础路径、接口前缀）
├─ .agents/skills/      # 项目编码规范技能（saas-admin-coding）
├─ .claude/skills/      # 通用技能（antd、pro-upgrade）
└─ AGENTS.md            # 编码规范与命令说明
```

## 许可证

本项目基于 [MIT](LICENSE) 协议开源。

## 问题反馈

- Issues: [https://github.com/82kg/saas-admin/issues](https://github.com/82kg/saas-admin/issues)
