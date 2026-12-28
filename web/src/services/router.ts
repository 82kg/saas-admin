import { getAccessToken } from '@/utils/auth';
import { getRouter } from '@/api/login';

/**
 * 动态路由存储：保存在内存中，供 patchClientRoutes 与 ProLayout 菜单使用
 */
let dynamicMenus: API.RouterMenu[] = [];

/**
 * 设置动态菜单
 *
 * @param menus 后端返回的菜单树
 * @returns void
 */
export function setDynamicMenus(menus: API.RouterMenu[]): void {
  dynamicMenus = menus || [];
}

/**
 * 获取动态菜单
 *
 * @returns 当前用户的菜单树
 */
export function getDynamicMenus(): API.RouterMenu[] {
  return dynamicMenus;
}

/**
 * 拉取当前用户菜单
 *
 * @returns 菜单树
 */
export async function fetchDynamicMenus(): Promise<API.RouterMenu[]> {
  if (!getAccessToken()) return [];
  const res = await getRouter();
  const menus = res?.code === 1 ? res.data || [] : [];
  setDynamicMenus(menus);
  return menus;
}

// 页面组件映射表：由 src/pages 下的所有 tsx 文件懒加载
const pageModules: Record<string, () => Promise<any>> = (import.meta as any).glob('../pages/**/*.tsx');

/**
 * 根据后端菜单的 component 路径（如 system/user/index）解析出页面组件
 *
 * @param component 后端返回的组件路径
 * @returns 懒加载组件函数或 null
 */
export function resolvePageComponent(component: string): (() => Promise<any>) | null {
  if (!component) return null;
  // 兼容带或不带前导斜杠、带或不带 .tsx 后缀
  const normalized = component.replace(/^\/+/, '').replace(/\.tsx$/, '').replace(/\.vue$/, '');
  const candidates = [
    `../pages/${normalized}.tsx`,
    `../pages/${normalized}/index.tsx`,
  ];
  for (const key of candidates) {
    if (pageModules[key]) {
      return pageModules[key] as () => Promise<any>;
    }
  }
  return null;
}
