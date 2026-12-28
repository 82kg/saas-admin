declare module '*.css';
declare module '*.less';
declare module '*.scss';
declare module '*.sass';
declare module '*.svg';
declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.gif';
declare module '*.bmp';
declare module '*.tiff';

/**
 * 后端统一响应体结构
 *
 * @template T data 数据类型
 */
declare namespace ResponseBody {
  interface Body<T = any> {
    code: number;
    msg: string;
    time?: number;
    data: T;
  }

  interface PageData<T = any> {
    total: number;
    per_page: number;
    current_page: number;
    last_page?: number;
    data: T[];
    has_more?: boolean;
  }
}

type ResponseBody<T = any> = ResponseBody.Body<T>;

/**
 * 后端分页返回结构
 */
declare interface PageResult<T = any> {
  total: number;
  per_page?: number;
  current_page?: number;
  last_page?: number;
  data: T[];
  has_more?: boolean;
}

/**
 * 平台端分页返回结构（{ total, current_page, per_page, data }）
 */
declare interface PlatformPageResult<T = any> {
  total: number;
  current_page: number;
  per_page: number;
  data: T[];
}

declare namespace API {
  /**
   * 当前登录用户信息
   */
  interface CurrentUser {
    id: number | string;
    tenant_id?: number;
    username: string;
    realname: string;
    phone?: string;
    email?: string;
    dept_id?: number;
    avatar?: string;
    department_name?: string;
    department?: { id?: number; name?: string };
    last_login_time?: number;
    last_login_ip?: string;
    is_admin?: number | string;
    roles?: Array<number | string>;
    role_name?: string[];
    rules?: string[];
    tenant_name?: string;
    tenant_logo?: string;
    [key: string]: any;
  }

  /**
   * 后端返回的菜单节点
   */
  interface RouterMenu {
    id: number | string;
    tenant_id?: number;
    pid?: number | string;
    path: string;
    component: string;
    title: string;
    icon?: string;
    hidden?: number | boolean;
    type?: number;
    hide_children?: number | boolean;
    active_key?: string;
    link_url?: string;
    open_type?: number;
    sort?: number;
    rules?: string;
    children?: RouterMenu[];
    [key: string]: any;
  }

  /**
   * 菜单接口列表项（含 dict 渲染对象与标题）
   */
  interface MenuRecord {
    id: number | string;
    pid: number | string;
    value: number | string;
    title: string;
    path: string;
    component: string;
    icon: string;
    type: number;
    type_text?: DictWidget;
    hidden: number;
    status?: string;
    rules: string;
    sort: number;
    hide_children: number;
    active_key: string;
    open_type: number;
    link_url: string;
    children?: MenuRecord[];
    [key: string]: any;
  }

  /**
   * 字典渲染对象
   */
  interface DictWidget {
    name: string;
    widget_type?: 'tag' | 'badge' | 'text';
    color?: string;
    status?: number;
  }

  /**
   * 字典项
   */
  interface DictItem {
    id: number | string;
    tenant_id?: number;
    type: string;
    name: string;
    value: string;
    sort: number;
    note: string;
    color?: string;
    widget_type?: string;
    status: number;
    [key: string]: any;
  }
}
