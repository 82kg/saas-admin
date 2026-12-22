<br />
<div align="center">
    <h1 style="font-size: 36px;color: #2c3e50;font-weight: 600;margin: 0 0 6px 0;">SaasAdmin</h1>
    <p style="font-size: 17px;color: #6a8bad;margin-bottom: 10px;">基于 ThinkPHP8 + Vue3 开发的多租户（SaaS）后台管理系统，支持租户隔离、RBAC 权限管理、代码生成器等特性。</p>
    <p>
        <a href="https://github.com/82kg/saas-admin" target="_blank">GitHub仓库</a> |
        <a href="https://github.com/82kg/saas-admin/issues" target="_blank">问题反馈</a>
   </p>
    <p align="center">
      <a href="https://www.php.net/"><img src="https://img.shields.io/badge/PHP-8-8892bf"></a>
      <a href="https://www.tslang.cn/"><img src="https://img.shields.io/badge/TypeScript-4-294e80"></a>
      <a href="https://www.thinkphp.cn/"><img src="https://img.shields.io/badge/ThinkPHP-8-6fb737"></a>
      <a href="https://cn.vuejs.org/"><img src="https://img.shields.io/badge/Vue.js-3-4eb883"></a>
      <a href="https://cn.vitejs.dev/"><img src="https://img.shields.io/badge/vite-5-ffc018"></a>
      <a href="https://www.antdv.com/components/overview-cn"><img src="https://img.shields.io/badge/Antd Design Vue-4.2-409eff"></a>
    </p>
</div>
<br />

> 本项目基于 [SpeedAdmin](https://github.com/atseps/speed-admin) 改造而来，采用共享库 + `tenant_id` 行级隔离实现多租户（SaaS）能力。详见 [多租户使用指引](./多租户使用指引.md) 与 [多租户改造方案](./多租户改造方案.md)。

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

复制 `.env.example` 为 `.env`，配置数据库连接信息及 JWT 密钥。

4. 初始化数据

```sh
# 执行之前请先配置好你的数据库连接信息
php think install:database
```

5. 启动
```sh
php think run
```

### 前端安装

1. **进入前端目录**
```bash
cd web
```

2. **安装依赖**
```bash
npm install
```
#### 配置接口地址
在启动前需要先配置接口地址，在前端项目根目录下的 `.env.development` 文件中，设置 `VITE_API_BASE_URL` 变量，指定开发环境的 API 请求地址


```js
#请求api
VITE_API_BASE_URL='http://127.0.0.1:8000/adminapi' #你的实际接口地址

```
3. 启动
```sh
npm run dev
```


## 特性

### 🔥 现代化全栈开发技术栈

#### TP8 + Vue3 + TypeScript + Ant Design Vue

基于最新技术生态构建，提供高效、稳定、类型安全的开发体验。

---

#### 🔐 安全与身份认证

**JWT 身份认证：** 基于 Token 的无状态鉴权，保障系统安全。

**Token 无感刷新：** 自动续签 Token，提升用户体验。

**RBAC 权限控制：** 基于角色的访问控制，精细化权限管理（菜单、按钮、API）。

---

#### 📊 系统功能

**✅ 操作日志记录：** 完整追踪用户行为，支持操作审计。

**🚀 代码生成器：** 一键生成 CRUD 代码，提升开发效率。

**🎨 多主题 & 暗黑模式：** 支持动态切换主题，适配不同场景需求。

**⚙️ 个性化配置：** 支持界面布局、路由动画灵活配置。

---

#### 🛠 技术特色

**前后端分离架构：** 职责清晰，便于协作与维护。

**TypeScript 支持：** 前端类型安全，减少运行时错误。

**Ant Design Vue：** 企业级 UI 组件库，开箱即用，风格统一。

**高效开发体验：** 丰富的前端组件 + 一键生成 CRUD 代码，提升开发效率。

## 许可证

本项目基于 [MIT](LICENSE) 协议开源。

## 问题反馈

- Issues: [https://github.com/82kg/saas-admin/issues](https://github.com/82kg/saas-admin/issues)
