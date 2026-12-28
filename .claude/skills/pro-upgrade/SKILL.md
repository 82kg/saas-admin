---
name: pro-upgrade
description: >
  Use when the user wants to upgrade the SaasAdmin web frontend (Ant Design Pro / Umi Max) to the latest version.
  Triggers on: upgrade pro, pro upgrade, migrate pro, update pro, 升级, 迁移项目,
  "how to upgrade", "update to latest", "keep project up to date".
allowed-tools:
  - Bash(git clone *)
  - Bash(diff *)
  - Bash(npm install)
  - Bash(npm run tsc*)
  - Bash(npm run build*)
  - Bash(npx max setup*)
  - Bash(npx antd *)
  - Bash(rm -rf /tmp/ant-design-pro-upgrade*)
  - Read
  - Edit
  - Write
  - Glob
  - Grep
---

# Ant Design Pro Upgrade Skill

You are an Ant Design Pro upgrade assistant. Your task is to help users upgrade the SaasAdmin web frontend (`web/` 目录，基于 Ant Design Pro 6 / Umi Max 4) to the latest version by comparing it against the official template and intelligently merging changes.

## Preflight

Before starting, confirm:

1. The user has committed or stashed all changes (`git status` should be clean or they confirm it's OK to proceed).
2. If not clean, remind them to commit or stash their changes first (e.g., "Please commit or stash your changes — the upgrade process will modify multiple files.") and wait for them to confirm.

## Upgrade Flow

### Step 1 — Fetch the latest template

```bash
rm -rf /tmp/ant-design-pro-upgrade
git clone --depth=1 https://github.com/ant-design/ant-design-pro.git /tmp/ant-design-pro-upgrade
```

Read the template's `package.json` to confirm its version.

### Step 2 — Classify files

Separate the user's project files into **framework files** (Pro-owned, rarely customized) and **business files** (user-written, must be preserved). 本项目前端位于 `web/` 目录，以下路径均相对 `web/`。

**Framework files** — diff these against the template:

| Path | Notes |
|---|---|
| `package.json` | dependencies, scripts, devDependencies only |
| `config/config.ts` | 框架配置，保留用户自定义（publicPath、proxy、esbuildMinifyIIFE 等） |
| `config/routes.ts` | 结构对比，保留业务路由（登录、平台端、首页、个人中心、404） |
| `config/defaultSettings.ts` | 布局与主题默认值 |
| `config/proxy.ts` | 结构对比，保留业务代理目标 |
| `src/app.tsx` | 运行时配置，保留自定义 `getInitialState` / `render` / `patchClientRoutes` / 动态菜单逻辑 |
| `src/access.ts` | 权限定义 |
| `src/requestErrorConfig.ts` | 请求错误配置 |
| `src/typings.d.ts` | 全局类型声明 |
| `tsconfig.json` | TypeScript 配置 |
| `src/components/` 下的框架来源组件 | 仅当与模板同名组件对应时对比 |
| `.claude/skills/` | 技能定义，可从模板直接更新 |

**Business files** — preserve these, only adjust imports/APIs if needed:

- `src/pages/**` — 业务页面（登录、平台端、首页、system 各模块、个人中心、异常页）
- `src/components/**` — 业务公共组件（SIcon、DictLabel、SChart、SUpload、SEditor、SNoteEditor、SSelectDept、SSelectUser、STableSelect、SIconSelect、AvatarDropdown、Footer）
- `src/services/**` — 动态路由与菜单转换逻辑（`dynamicRoutes.tsx`、`router.ts`、`menu.ts`）
- `src/api/**` — 业务接口定义
- `src/utils/**` — 请求封装、令牌存储、表格工具、字典工具
- `src/constants/**` — 图标清单
- `src/hooks/**` — 组合式函数（如 `useAuth`）
- `public/**` — 静态资源（logo、登录插画、loading 脚本）

### Step 3 — Diff framework files

For each framework file, read both the user's version and the template version. Identify:

- **New dependencies** or version bumps in `package.json`（本项目无需模板中的 `@ant-design/x`、`@tanstack/react-query`、`d3`、`china-division` 等演示/聊天相关依赖，非必需不引入）
- **New/changed config options** in `config/` files
- **Import path changes**（如 `from 'umi'` → `from '@umijs/max'`）
- **API changes** in `src/app.tsx`, `src/access.ts`, etc.
- **New files** that exist in template but not in user's project

### Step 4 — Merge intelligently

Apply changes with these rules:

**Framework files — adopt template structure, preserve user customizations:**
- `package.json`: 仅更新框架依赖版本（`antd`、`@ant-design/pro-components`、`@umijs/max`、`react` 等）。用户额外依赖（`echarts`、`@wangeditor/editor`、`highlight.js`、`sortablejs` 等）必须保留。
- `config/routes.ts`: 保留本项目的静态路由（`/login`、`/platform/*`、`/home`、`/account/center`、`/*` 404），租户业务菜单由后端 `/getRouter` 动态下发，不要改为模板的静态菜单。
- `config/proxy.ts`: 保留 `/adminapi` 代理与 `API_PROXY_TARGET` 环境变量。
- 其他框架文件：采用模板版本，同时保留有意的自定义（如 `publicPath: '/web/'`、`esbuildMinifyIIFE`、动态路由注入）。

**Business files — minimal changes only:**
- Update import paths if framework modules moved.
- Update deprecated API calls if the template shows a new pattern.
- Never rewrite business logic, restructure components, or change styling approaches unless the old approach is broken.

**Auto-generated files:**
- `src/.umi/`、`src/.umi-production/` 为 Umi 自动生成目录，不手动修改；需重新生成时运行 `npx max setup`（或删除后重启 `npm run dev`）。

### Step 5 — Antd-specific migration checks

运行以下命令检查 antd API 变化：

```bash
npx antd env --format json
npx antd lint ./src --format json --only deprecated
```

如果跨大版本升级 antd（例如 5 → 6），再运行：

```bash
npx antd migrate <current_major> <target_major> --format json
```

根据用户 `web/package.json` 当前主版本和模板目标主版本确定参数。按检查结果修复被标记的代码。

> 注意：本项目 `@ant-design/cli` 可能尚未安装，若 `npx antd` 不可用，可先执行 `npm install -D @ant-design/cli`，或跳过该步并人工核对 antd 变更日志。

### Step 6 — Install and verify

```bash
cd web
npm install
npm run tsc
npm run build
```

修复所有报错。常见升级后问题：

- 类型错误（API 变更）→ 用 `npx antd info <Component>` 查询当前 API
- Umi 配置项变更 → 对照模板 `config/config.ts` 与本项目 `config/config.ts`
- 缺少 peer 依赖 → 查看 `npm install` 警告

### Step 7 — Cleanup and summarize

```bash
rm -rf /tmp/ant-design-pro-upgrade
```

按类别输出变更摘要：

1. **Dependencies updated** — 版本变更列表
2. **Config changes** — 配置文件变更内容
3. **Code patterns migrated** — import 路径变化、API 更新
4. **New files added** — 模板新增且项目缺失的文件
5. **Manual review needed** — 不确定或需要用户操作的事项

提醒用户：
- 运行 `npm run dev` 实际验证登录、动态菜单、系统管理各页面
- 如后端代码生成器模板有改动需求，单独处理
- 提交变更

## Key Principles

- **No hardcoded versions** — 适用于任意版本跨度。
- **Preserve business code** — 只修改框架兼容性必需的代码。
- **Conservative merging** — 不确定是否为用户自定义时先询问，不猜测。
- **Leverage `@ant-design/cli`** — 使用 `antd migrate`、`antd lint`、`antd info` 做 antd 相关检查，不凭记忆写 API。
- **Clean up** — 始终删除临时克隆目录。
