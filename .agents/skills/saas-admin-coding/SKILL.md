---
name: saas-admin-coding
description: SaasAdmin 项目编码规范（ThinkPHP 8 后端 + React 19 / Ant Design Pro 6 前端）。在 saas-admin 项目中新增/修改/生成前后端代码、CRUD 功能，或使用 ProTable、Modal+Form 弹窗表单、SUpload、SIcon、DictLabel 等核心组件时使用此技能。包含分层结构、命名规范、资源路由、JWT/RBAC、核心组件用法约定。
---

## 技术栈

- 前端：React 19 + TypeScript 5 + Umi Max 4 + Ant Design 6 + Ant Design Pro 6（ProComponents 3）（位于 `web/` 目录）
- 后端：PHP 8.0+ + ThinkPHP 8.1 + ThinkORM，MySQL（默认字符集 `utf8mb4` / `utf8mb4_general_ci`）
- 路由前缀：`/adminapi`（后台管理接口）、`/api`（前台接口），两套应用区分
- 表前缀：`saas_`（snake_case）

## 常用命令

前端（web/ 目录）：

```bash
npm install          # 安装依赖
npm run dev          # 开发服务器（Umi Max，默认 8001 端口）
npm run build        # 生产构建
npm run preview      # 预览构建结果
npm run tsc          # TypeScript 类型检查
npx max setup        # 重新生成 .umi 临时类型文件
npx antd lint ./src  # antd 组件用法检查（需 @ant-design/cli）
```

后端（根目录）：

```bash
composer install         # 安装 PHP 依赖
php think <command>      # 运行 ThinkPHP 命令
```

## 后端核心约定

1. **分层顺序**：Model → Validate → Service → Controller → 路由；业务逻辑放 Service 层，控制器不写业务。
2. **控制器**继承 `core\base\BaseController`，构造函数注入 Service；响应用 `$this->success($data)` / `$this->error($msg)`，业务异常抛 `core\exception\FailedException`。
3. **模型**继承 `core\base\BaseModel`；查询条件用搜索器（`searchXxxAttr`），Service 中 `$this->model->search()->paginate()` 自动读取请求参数。
4. **字典值转换文本**：模型定义获取器 `getXxxTextAttr` + `get_dict_map('字典类型', $值)`，通过 `$append` 注入 `{field}_text`，前端直接用 `record.check_status_text`。
5. **BaseModelTrait 数据操作方法**：`storeBy`（新增）、`createBy`（循环插入用）、`updateBy($id,$data)`、`findBy($id,$field,$trash)`、`deleteBy($id,$force)`、`insertAllBy`（批量插入）、`recover`（软删恢复）、`disOrEnable`（启停用，默认 status 字段）。
6. **服务层**继承 `core\base\BaseService`；**验证器**继承 `core\base\BaseValidate`。
7. **资源路由**：`Route::resource` + `auth` 中间件（JWT 认证 + RBAC 权限检查），7 个标准动作：index/create/save/read/edit/update/delete。
8. **数据权限**：模型 `use core\traits\DataScope`，查询时 `$this->dataRange('user_id')`（参数为关联用户 id 的字段）。
9. **JWT**：`core\service\jwt\Factory::getInstance()` 生成/验证/刷新令牌；`request()->user()`、`request()->uid()` 获取登录信息；配置在 `config/jwt.php`。
10. **常用工具**：上传用 `core\service\upload\UploadService`（配置在 `config/filesystem.php`）；HTTP 请求用 `core\utils\Http::get()/post()`。
11. **数据库字符集**：连接默认 `utf8mb4` / 排序规则 `utf8mb4_general_ci`（`config/database.php`），建表语句显式带 `DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci`。

## 前端核心约定

1. **React 函数组件 + Hooks**，文件使用 `.tsx`；`@/` 别名指向 `web/src/`。全局状态用 Umi 的 `useModel('@@initialState')`，不再使用 Pinia / Vue 响应式 API。
2. **组件命名**：业务公共组件放 `src/components/`，使用 PascalCase 目录 + `index.tsx`（如 `SUpload`、`SEditor`、`SIcon`、`DictLabel`、`SChart`、`SSelectDept`、`SSelectUser`、`STableSelect`、`SIconSelect`）；页面放 `src/pages/`，按后端菜单 `component` 路径组织（如 `system/user/index.tsx`）。
3. **列表页**：使用 ProComponents 的 `ProTable`；`request` 用 `createTableRequest(listApi)`（`@/utils/table`）自动适配后端分页结构（`current → page`、日期范围格式化、空值过滤）；搜索列配置用 `hideInTable` / `search: false` / `valueType` / `fieldProps`；ProTable 3.0 **没有** `hideInSearch`（应写 `search: false`）和 `renderFormItem`（应写 `formItemRender`）。
4. **弹窗表单**：使用 `antd` 的 `Modal` + `Form`（`Form.useForm()` + `validateFields()`），或 ProComponents 的 `ModalForm`；提交前用 `form.getFieldsValue(true)` 补齐未挂载字段（如默认 `type` / `open_type`）。
5. **API 定义**严格遵循后端资源路由命名：`index`、`create`、`save`（有 id 走 PUT 无 id 走 POST）、`read`、`getEdit`、`destroy`；文件放 `src/api/`（租户端用 `@/utils/request`，平台端用 `@/utils/platformRequest`）。
6. **请求**：租户端 `@/utils/request`（axios 实例，自动附加 `Authorization: Bearer`、401 刷新令牌队列重放）；平台端 `@/utils/platformRequest`（独立令牌与刷新逻辑）。
7. **动态菜单路由**：后端 `/getRouter` 返回菜单，`src/app.tsx` 的 `render` 预加载、`patchClientRoutes` 将 `component` 路径解析为 `src/pages/**/*.tsx` 懒加载路由并注入 layout；页面无需手动配置菜单路由（静态路由在 `config/routes.ts`）。
8. **权限**：`useAuth()`（`src/hooks/useAuth.ts`）判断 `rules` 权限节点，如 `hasAuth('system:user:update')`；`hasAuth` 返回布尔值。
9. **暗黑主题**：SettingDrawer 控制 antd 主题；页面样式优先使用 antd token / CSS 变量，避免硬编码浅色背景。
10. **antd 组件 API**：写 antd 6 组件前可用 `npx antd info <Component>` 查询（需 `@ant-design/cli`），不要凭记忆猜测过时 API；Modal 使用 `destroyOnHidden`（`destroyOnClose` 已废弃）；Table `rowKey` 必填。

## 命名规范

| 类型 | 规范 | 示例 |
| --- | --- | --- |
| 控制器/模型/服务/验证器 | PascalCase | Product.php / ProductService.php |
| 方法 | camelCase | getList() |
| 数据库表 | snake_case，前缀 saas_ | saas_product |
| 前端页面 | 目录 kebab-case + index.tsx | system/user/index.tsx |
| 前端组件 | PascalCase 目录 + index.tsx | SUpload/index.tsx |
| API 方法 | 资源路由命名 | index / save / read / destroy |

## 详细参考（按需加载，不要全部读入）

- `references/frontend.md` — ProTable 列表页与搜索表单、Modal + Form 弹窗表单、SUpload 上传、API 定义、权限、动态路由、主题与 antd 6 注意事项。
- `references/backend.md` — 控制器/模型/服务/验证器完整代码示例、搜索器与字典获取器、资源路由规则表、JWT 配置与用法、数据权限、上传配置、BasisQuery/ModelCollection 扩展方法。

## 其他技能

- `.claude/skills/antd/SKILL.md` — Ant Design CLI 使用指南（查询组件 API、lint、版本迁移），涉及 antd 组件时先读取。
- `.claude/skills/pro-upgrade/SKILL.md` — Ant Design Pro 框架升级指南（与官方模板对比合并）。
