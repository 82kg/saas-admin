## 交互要求

1. 输出的所有回答和思考过程必须全部使用中文，不能使用英文，代码语法英文关键词除外。
2. 不要格式化代码，保持原始代码格式。
3. 所有方法/函数必须包含清晰的文档注释（如 PHPDoc 或 JSDoc），说明功能、参数和返回值，React 组件不需要为模板写注释；
   方法内部的关键逻辑、复杂表达式或非显而易见的操作，必须添加行内注释或块注释，解释“为什么这么做”或“这一步在做什么”；
   注释应简洁、准确，避免冗余，用中文书写；
   优先保证代码可读性和可维护性。

# SaasAdmin - Agent Coding Guidelines

- **前端**: React 19 + TypeScript 5 + Umi Max 4 + Ant Design 6 + Ant Design Pro 6（ProComponents 3）（`web/` 目录）
- **后端**: PHP 8.0+ + ThinkPHP 8.1 + ThinkORM，MySQL（`utf8mb4` / `utf8mb4_general_ci`）
- **路由前缀**: `/adminapi`（后台管理接口）、`/api`（前台接口）
- **数据库表**: snake_case，前缀 `saas_`
- **双入口**: 租户端 `/login`（企业编码 + 账号密码，令牌存 `saas_access_token`）、平台端 `/platform/login`（令牌存 `saas_platform_access_token`）

## 构建 / Lint / 测试命令

### 前端 (web/ 目录)

```bash
npm install          # 安装依赖
npm run dev          # 开发服务器（Umi Max，默认 8001）
npm run build        # 生产构建
npm run preview      # 预览构建结果
npm run tsc          # TypeScript 类型检查
npx max setup        # 重新生成 .umi 临时类型文件
npx antd lint ./src  # antd 用法检查（需安装 @ant-design/cli）
```

### 后端 (根目录)

```bash
composer install         # 安装 PHP 依赖
php think run --port 8010  # 开发服务器
php think clear          # 清理缓存
```

### 开发代理配置

开发环境接口通过 Umi 代理转发：修改 `web/.env.development` 中的 `API_PROXY_TARGET`（默认 `http://127.0.0.1:8000`，接口前缀 `UMI_APP_API_BASE_URL=/adminapi`），修改后需重启 `npm run dev`。

## 编码规范

涉及以下场景时，先读取对应技能的 `SKILL.md`，详细代码示例按需查阅其 `references/` 目录：

- **`.agents/skills/saas-admin-coding/SKILL.md`** — 本项目全栈编码规范（后端分层 + 前端 Ant Design Pro）
  - 新增/修改/生成前后端代码或 CRUD 功能（分层顺序：Model → Validate → Service → Controller → 路由）
  - 前端使用 ProTable 列表页、Modal + Form 弹窗表单、SUpload/SEditor/SIcon/DictLabel/SSelectDept/SSelectUser/STableSelect 等核心组件
  - 定义前后端 API（必须遵循资源路由规范：index/create/save/read/edit/update/delete）
  - JWT 认证、RBAC 权限、数据权限、文件上传等基础设施
  - `references/frontend.md`（ProTable 3.0 列配置、请求适配、动态菜单路由、权限、antd 6 注意事项）
  - `references/backend.md`（控制器/模型/服务/验证器示例、搜索器与字典获取器、资源路由、JWT/RBAC、上传）
- **`.claude/skills/antd/SKILL.md`** — 涉及 Ant Design (antd) 组件时先读：用 `npx antd info <Component>` 查询组件 API/props/demo，`npx antd lint` 检查废弃用法，`npx antd migrate` 做版本迁移；**不要凭记忆猜测 antd API**。
- **`.claude/skills/pro-upgrade/SKILL.md`** — 升级 Ant Design Pro / Umi Max 框架版本时使用：与官方模板对比 diff、合并框架改动并保留业务代码。

## 前端关键约定（摘要）

1. **动态菜单**：租户端菜单由后端 `/getRouter` 下发，`src/app.tsx` 的 `render` 预加载 + `patchClientRoutes` 注入 layout；页面放 `src/pages/<component路径>/index.tsx`，在「菜单管理」中配置 `component`（如 `system/user/index`）。
2. **列表页**：`ProTable` + `createTableRequest`（`@/utils/table`）；ProTable 3.0 用 `search: false`（无 `hideInSearch`）、`formItemRender`（无 `renderFormItem`），`render` 回调第二参数才是 `record`。
3. **弹窗表单**：`Modal` + `Form`，`destroyOnHidden` 替代 `destroyOnClose`，提交前用 `form.getFieldsValue(true)` 补齐未挂载字段。
4. **请求**：租户端 `@/utils/request`，平台端 `@/utils/platformRequest`（各自自动附加令牌并处理 401 刷新重放）。
5. **权限**：`useAuth().hasAuth('system:user:update')` 条件渲染。
6. **页面跳转**：登录/退出使用整页跳转（`window.location.href`）以便重新初始化动态菜单与用户信息；普通跳转用 `history.push`。
7. **类型检查**：提交前运行 `cd web && npm run tsc`；`npx max build` 验证可构建。
