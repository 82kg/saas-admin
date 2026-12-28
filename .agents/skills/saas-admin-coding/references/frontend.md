# SaasAdmin 前端开发详细规范

> 本文件是 `saas-admin-coding` 技能的详细参考，编写前端代码、使用核心组件时按需查阅。
> 前端位于 `web/` 目录，技术栈为 **Ant Design Pro 6 / Umi Max 4 + React 19 + Ant Design 6 + TypeScript 5**。

## 0. 工程结构与约定

```text
web/
├─ config/
│  ├─ config.ts             # Umi 配置（hash、publicPath、layout、antd、request、access、esbuildMinifyIIFE）
│  ├─ routes.ts             # 静态路由（登录页、平台端、首页、个人中心、404）
│  ├─ defaultSettings.ts    # ProLayout 默认主题配置
│  └─ proxy.ts              # 开发代理（/adminapi -> API_PROXY_TARGET）
├─ src/
│  ├─ app.tsx               # 运行时配置：getInitialState、layout、request、render、patchClientRoutes
│  ├─ access.ts             # 权限映射（rules / isAdmin / hasAuth）
│  ├─ requestErrorConfig.ts # Umi request 错误配置
│  ├─ api/                  # 后端接口定义（platform/、system/、common.ts、login.ts）
│  ├─ components/           # 公共组件（S 前缀目录 + index.tsx）
│  ├─ constants/icons.ts    # 可选图标清单
│  ├─ hooks/useAuth.ts      # 权限判断 Hook
│  ├─ pages/                # 页面（按后端菜单 component 路径组织）
│  ├─ services/             # 动态路由（dynamicRoutes.tsx、router.ts）与菜单转换（menu.ts）
│  └─ utils/                # 请求、令牌、表格、字典、存储等工具
├─ .env.development         # 开发环境变量（UMI_APP_API_BASE_URL、UMI_APP_BASE_URL、API_PROXY_TARGET）
└─ .env.production          # 生产环境变量
```

**约定**：

- 全部使用函数组件 + Hooks，文件扩展名 `.tsx`（无 `.vue` 文件）。
- 页面文件名为 `index.tsx`，弹窗表单放同目录 `form.tsx`，页面内子组件放同目录。
- 全局状态用 Umi `useModel('@@initialState')`，不使用 Vue/Pinia。
- 类型声明在 `src/typings.d.ts`（`ResponseBody`、`PageResult`、`PlatformPageResult`、`API.CurrentUser`、`API.RouterMenu` 等）。

## 1. ProTable 列表页

### 请求适配

后端分页返回结构为 `{ code, msg, data: { total, current_page, per_page, data: [] } }`（平台端租户列表为 `{ total, current_page, per_page, data: [] }`）。
使用 `@/utils/table` 的 `createTableRequest` 自动适配 ProTable（`current → page`、日期范围 → `YYYY-MM-DD`、空值过滤）：

```tsx
import type { ProColumns, ActionType } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import { useRef, useState } from 'react';
import { getRoleList, destroy } from '@/api/system/role';
import { createTableRequest } from '@/utils/table';

const columns: ProColumns<any>[] = [
  { title: 'ID', dataIndex: 'id', search: false, width: 80 },
  { title: '角色名称', dataIndex: 'name', search: false },
  { title: '权限标识', dataIndex: 'role_key', search: false },
  { title: '备注', dataIndex: 'note', search: false },
  // 仅在搜索表单显示的字段：hideInTable
  { title: '关键词', dataIndex: 'key', hideInTable: true },
  {
    title: '操作',
    dataIndex: 'option',
    valueType: 'option',
    render: (_, record) => [<a key="edit">修改</a>],
  },
];

const RolePage = () => {
  const actionRef = useRef<ActionType>();
  return (
    <ProTable<any>
      headerTitle="角色管理"
      rowKey="id"
      actionRef={actionRef}
      columns={columns}
      search={{ labelWidth: 'auto' }}
      pagination={{ defaultPageSize: 15, showSizeChanger: true }}
      request={createTableRequest(getRoleList)}
      toolBarRender={() => []}
    />
  );
};
```

### 列配置关键规则（ProTable 3.0）

| 需求 | 写法 |
| --- | --- |
| 该列不参与搜索 | `search: false`（**不存在 `hideInSearch`**） |
| 该列只在搜索表单显示 | `hideInTable: true` |
| 状态/枚举搜索 | `valueType: 'select'` + `fieldProps: { options: [...] }` |
| 日期范围搜索 | `valueType: 'dateRange'`（自动转为 `[start, end]` 数组） |
| 自定义搜索控件 | `formItemRender: () => <STableSelect ... />`（**不存在 `renderFormItem`**） |
| 单元格自定义渲染 | `render: (_, record) => ReactNode` |
| 操作列 | `valueType: 'option'`，`render` 返回数组 |
| 列超长省略 | `ellipsis: true` |

> 注意：ProTable 3.0 的 `render` 回调签名为 `(dom, entity, index, action, schema)`；使用 `valueType: 'option'` 时返回的数组会被渲染为操作区。

### 动作与刷新

```tsx
const actionRef = useRef<ActionType>();
actionRef.current?.reload();           // 重新请求（保留分页/搜索条件）
actionRef.current?.reload(true);       // 重新请求并回到第一页
actionRef.current?.reset?.();          // 重置搜索表单
```

### 多选与批量删除

```tsx
const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);

<ProTable
  rowKey="id"
  rowSelection={{ selectedRowKeys, onChange: keys => setSelectedRowKeys(keys) }}
  toolBarRender={() => [
    selectedRowKeys.length > 0 && <Button key="batch" danger onClick={handleBatchDelete}>批量删除</Button>,
  ]}
/>
```

### 树形表格（菜单/部门）

```tsx
<ProTable
  rowKey="id"
  search={false}
  pagination={false}
  expandable={{ expandedRowKeys, onExpandedRowsChange: keys => setExpandedRowKeys(keys as any[]) }}
  request={async () => {
    const res = await getMenuList();
    return { data: res.data || [], success: res.code === 1 };
  }}
/>
```

树形表格的列过滤下拉（`filterDropdown`）需自定义渲染 `<Input>` + 搜索/重置按钮，并用 `dangerouslySetInnerHTML` 做关键字高亮（见 `src/pages/system/menu/index.tsx`）。

## 2. 弹窗表单（Modal + Form）

```tsx
import { Form, Input, Modal, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import { save } from '@/api/system/role';

interface Props {
  open: boolean;
  record?: any;
  onCancel: () => void;
  onSuccess: () => void;
}

const RoleForm: React.FC<Props> = ({ open, record, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const isEdit = !!(record && record.id);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (isEdit) {
      form.setFieldsValue({ name: record.name, role_key: record.role_key });
    } else {
      form.setFieldsValue({ data_range: 1 });
    }
  }, [open, record]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      // 未挂载字段（如默认 type/open_type）需用 getFieldsValue(true) 补齐
      const payload = { ...form.getFieldsValue(true), ...values, id: isEdit ? record.id : undefined };
      const res = await save(payload);
      if (res.code === 1) {
        message.success(res.msg);
        onSuccess();
      } else {
        message.error(res.msg);
      }
    } catch {
      // 校验失败
    }
  };

  return (
    <Modal
      title={isEdit ? '修改角色' : '添加角色'}
      open={open}
      width={540}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onCancel}
    >
      <Form form={form} layout="vertical">
        <Form.Item label="角色名称" name="name" rules={[{ required: true, message: '请输入角色名称' }]}>
          <Input placeholder="请输入角色名称" />
        </Form.Item>
        <Form.Item label="数据范围" name="data_range">
          <Select options={[{ label: '全部', value: 1 }, { label: '自定义数据', value: 2 }]} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
```

**要点**：

- 列表页通过 `record` 对象传入编辑数据（ProTable 3.0 的 `render` 第一参数是 `dom` 不是 `value`，**取记录用第二个参数 `record`**），弹窗内无需再请求详情；若接口未返回完整字段再调用 `getEdit(id)`。
- `destroyOnHidden` 替代已废弃的 `destroyOnClose`。
- 表单内有联动显隐时用 `Form.useWatch('field', form)`。
- 提交前如需转换数据（如日期转时间戳），在 `handleOk` 中处理后再调 `save`。
- 级联选择（部门/菜单）用 `TreeSelect`，`fieldNames` 指定 `{ label, value, children }`。

## 3. 公共组件

### SIcon 图标

后端菜单/字典返回的图标名为 kebab-case（如 `team-outlined`），用 `SIcon` 动态渲染：

```tsx
import SIcon from '@/components/SIcon';

<SIcon type="team-outlined" />
<SIcon type="edit-outlined" size={16} color="#1677ff" />
<SIcon type={record.icon || 'appstore-outlined'} />
```

### DictLabel 字典标签

后端部分接口（如菜单列表的 `type_text`）返回字典对象 `{ name, widget_type, color }`，用 `DictLabel` 渲染：

```tsx
import DictLabel from '@/components/DictLabel';

<DictLabel dict={record.type_text} />
```

### SChart 图表

```tsx
import SChart from '@/components/SChart';
<SChart option={option} height={370} />
```

### SUpload 上传

```tsx
import SUpload from '@/components/SUpload';

// 受控用法：onUpdateFileUrl 回传逗号分隔 URL（表单中可直接放在 Form.Item 内）
<Form.Item label="头像" name="avatar">
  <SUpload showType="avatar" />
</Form.Item>

// 独立用法
<SUpload showType="image" fileUrl={imageUrl} onUpdateFileUrl={setImageUrl} />
<SUpload showType="button" fileList={fileList} onUpdateFileList={setFileList} />
```

- 上传走 `@/utils/request` 的 customRequest 自动携带令牌，接口按类型为 `upload/image`、`upload/file`。
- `showType`：`avatar`（头像单图）、`image`（图片多图）、`button`（文件按钮）。

### SEditor / SNoteEditor

```tsx
<SEditor value={value} onChange={setValue} height={400} />
<SNoteEditor value={text} onChange={setText} />
```

### SSelectDept / SSelectUser / STableSelect / SIconSelect

```tsx
import SSelectDept from '@/components/SSelectDept';
import SSelectUser from '@/components/SSelectUser';
import STableSelect from '@/components/STableSelect';
import SIconSelect from '@/components/SIconSelect';

<SSelectDept value={deptId} onChange={setDeptId} />
<SSelectDept treeCheckable value={deptIds} onChange={setDeptIds} treeData={treeData} />
<SSelectUser value={leaderId} onChange={setLeaderId} />
<STableSelect api={getActiveUsers} labelField="realname" valueField="id" columns={columns} value={userId} onChange={setUserId} />
<SIconSelect value={icon} onChange={setIcon} />
```

### AvatarDropdown / Footer

在 `src/app.tsx` 的 `layout` 运行时配置中使用（头像下拉与页脚），无需在页面直接引用。

## 4. 权限判断

```tsx
import { useAuth } from '@/hooks/useAuth';

const { hasAuth } = useAuth();

{hasAuth('system:user:update') && <a onClick={handleEdit}>修改</a>}
```

- 权限节点来自后端 `getUserInfo` 返回的 `currentUser.rules`（数组）。
- 路由/菜单权限由后端 `/getRouter` 按角色过滤，前端不再单独做菜单级权限控制。
- 判断字段名注意大小写：`system:loginLog:clear`、`system:operateLog:delete`。

## 5. 动态菜单与路由

租户端菜单由后端 `/getRouter` 动态下发，流程：

1. `src/app.tsx` 的 `render(oldRender)` 在首次渲染前调用 `fetchDynamicMenus()`，把菜单写入 `dynamicRoutesRef`。
2. `patchClientRoutes` 调用 `applyDynamicRoutes`，将菜单树转换为 React Router 路由节点注入到 `ant-design-pro-layout` 路由的 `children`。
3. 菜单 `component` 字段（如 `system/user/index`）通过 `resolvePageComponent` 映射到 `src/pages/system/user/index.tsx`（`import.meta.glob('../pages/**/*.tsx')` 懒加载）。
4. `config/routes.ts` 只保留不依赖菜单的静态路由：`/login`、`/platform/login`、`/platform/*`、`/home`、`/account/center`、`/*`（404）。
5. 新增页面时，在 `src/pages/<component路径>.tsx` 创建文件，并在「菜单管理」中配置 `component` 为对应路径（不带 `.tsx`）。

```tsx
// src/services/menu.ts：后端菜单 -> ProLayout MenuDataItem
toProMenuData(menus);   // 已处理 hidden、type=2 权限节点过滤、外链 target="_blank"
```

## 6. 请求封装

### 租户端 `@/utils/request`

- axios 实例，`baseURL = process.env.UMI_APP_API_BASE_URL || '/adminapi'`。
- 请求拦截自动附加 `Authorization: Bearer <token>`（令牌存于 localStorage `saas_access_token`）。
- 响应返回 `response.data`（即 `{ code, msg, data }`）；业务 `code === 1` 表示成功。
- 401 自动用刷新令牌续期并重放队列请求；403 提示后清理令牌跳登录页。

### 平台端 `@/utils/platformRequest`

- 独立实例与令牌（`saas_platform_access_token`、`saas_platform_refresh_token`）。
- 用于 `src/api/platform/*` 与 `src/api/system/generator.ts`。

### API 定义示例（遵循后端资源路由）

```typescript
// src/api/system/user.ts
import request from '@/utils/request';

export function getUserList(params: Record<string, any>) {
  return request.get('user', { params }) as unknown as Promise<ResponseBody<PageResult>>;
}

export function save(data: Record<string, any>) {
  const url = data.id ? `user/${data.id}` : 'user';
  const method = data.id ? 'put' : 'post';
  return request[method](url, data) as unknown as Promise<ResponseBody>;
}

export function getEdit(id: string | number) {
  return request.get(`user/${id}/edit`) as unknown as Promise<ResponseBody>;
}

export function destroy(id: string | number) {
  return request.delete(`user/${id}`) as unknown as Promise<ResponseBody>;
}
```

资源路由约定：

- `GET /resource` — index（列表）
- `GET /resource/create` — create
- `POST /resource` — save（新增）
- `GET /resource/:id` — read
- `GET /resource/:id/edit` — edit（编辑数据）
- `PUT /resource/:id` — update
- `DELETE /resource/:id` — delete

## 7. 主题与样式

- 布局与主题由 ProLayout + SettingDrawer 控制，默认配置在 `config/defaultSettings.ts`（主色 `#4073fa`、`layout: 'side'`）。
- 页面内优先使用 antd 组件与 token，避免大量手写 CSS；需要自定义样式时写内联 style 或少量局部样式。
- 暗黑模式由 antd 的 `ConfigProvider`（SettingDrawer 切换）自动处理，自定义样式请使用 antd CSS 变量或 `theme.useToken()`，**不要**依赖 `[data-theme="dark"]`（旧 Vue 版遗留写法已废弃）。
- 页面容器统一用 `ProTable` / `Card`，页面标题由 `headerTitle` 或布局面包屑展示。

## 8. antd 6 / ProTable 3 注意事项（迁移自旧版）

| 旧写法（Vue/旧版） | 新写法（Ant Design Pro 6 / antd 6） |
| --- | --- |
| `STable` + `useTable` | `ProTable` + `createTableRequest` |
| `SModalForm` + `useModal` | `Modal` + `Form`（或 `ModalForm`） |
| `SForm` + `s-input`/`s-select` | `Form.Item` + `Input`/`Select` 等 antd 组件 |
| `searchForm` 的 `component` + `props` | 列配置 `valueType` / `fieldProps` / `formItemRender` |
| `hideInSearch: true` | `search: false` |
| `renderFormItem` | `formItemRender` |
| `destroyOnClose` | `destroyOnHidden` |
| `v-auth="'xxx'"` | `hasAuth('xxx')` 条件渲染 |
| `v-model` / `v-model:value` | 受控 `value` + `onChange` |
| `useRoute` / `useRouter` | `useParams` / `useLocation` / `history`（`@umijs/max`） |
| `window.location` 跳转 | 登录/退出场景用整页跳转，普通跳转用 `history.push` |

**常见坑**：

1. 编辑弹窗拿数据：ProTable 的 `render` 签名是 `(dom, record, index, action, schema)`，要用第二个参数 `record`。
2. 提交表单时未挂载字段丢失：`validateFields()` 只返回已挂载字段，提交前合并 `form.getFieldsValue(true)`。
3. 树形选择回显：选项值类型需与表单值一致（如顶级节点 `id: 0` 用数字而非字符串 `'0'`）。
4. 开发代理目标在 `.env.development` 的 `API_PROXY_TARGET`，修改后需重启 `npm run dev`。
5. `src/.umi` 为自动生成目录，删除或异常时运行 `npx max setup` 重新生成。
6. 生产构建报 esbuild helper 冲突时确认 `config/config.ts` 已开启 `esbuildMinifyIIFE: true`。
