import React from 'react';
import { history, Navigate } from '@umijs/max';
import { getAccessToken } from '@/utils/auth';
import { fetchDynamicMenus, resolvePageComponent } from './router';

/**
 * 动态菜单引用：由 render 阶段预加载后写入，patchClientRoutes 读取
 */
export const dynamicRoutesRef: { current: API.RouterMenu[] | null } = {
  current: null,
};

/**
 * 判断路径是否属于平台管理端
 *
 * @param pathname 当前路径
 * @returns 是否为平台端路径
 */
export function isPlatformPath(pathname: string): boolean {
  return pathname === '/platform' || pathname.startsWith('/platform/');
}

/**
 * 将后端菜单树转换为 React Router 路由节点（用于注入到 layout 容器下）
 *
 * @param menus 后端菜单树
 * @param parentPath 父级路径
 * @returns 路由节点数组
 */
export function buildDynamicRoutes(menus: API.RouterMenu[], parentPath = ''): any[] {
  const result: any[] = [];
  for (const item of menus || []) {
    // 权限节点（type=2）不对应页面路由
    if (Number(item.type) === 2) continue;
    const rawPath = item.path || '';
    // 外部链接不注册路由
    if (/^https?:\/\//.test(rawPath)) continue;
    const path = rawPath.startsWith('/')
      ? rawPath
      : `${parentPath.replace(/\/+$/, '')}/${rawPath}`.replace(/\/+/g, '/');

    if (Number(item.type) === 0) {
      // 目录节点：递归子级
      const children = item.children ? buildDynamicRoutes(item.children, path) : [];
      result.push({ path, children });
      continue;
    }

    // 内链页面使用 Iframe 组件承载
    if (Number(item.open_type) === 1 || item.component === 'Iframe') {
      const IframePage = React.lazy(() => import('@/pages/iframe'));
      result.push({
        path,
        element: (
          <React.Suspense fallback={null}>
            <IframePage url={item.link_url || ''} title={item.title} />
          </React.Suspense>
        ),
      });
      continue;
    }

    const component = resolvePageComponent(item.component);
    if (component) {
      const Page = React.lazy(component);
      result.push({
        path,
        element: (
          <React.Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
            <Page />
          </React.Suspense>
        ),
      });
    } else {
      // 未找到对应页面组件时渲染 404 提示页
      const NotFound = React.lazy(() => import('@/pages/exception/not-found'));
      result.push({
        path,
        element: (
          <React.Suspense fallback={null}>
            <NotFound />
          </React.Suspense>
        ),
      });
    }
  }
  return result;
}

/**
 * 在 React Router 的树状路由表中查找 layout 路由（id 为 ant-design-pro-layout）
 *
 * @param routes 树状路由表
 * @returns layout 路由节点
 */
function findLayoutRoute(routes: any[]): any | null {
  for (const route of routes || []) {
    if (route.id === 'ant-design-pro-layout') return route;
    const found = findLayoutRoute(route.children || route.routes || []);
    if (found) return found;
  }
  return null;
}

/**
 * 生成首页固定菜单项
 *
 * @returns 菜单项数组
 */
export function getHomeMenu(): any[] {
  return [
    {
      key: '/home',
      path: '/home',
      name: '首页',
      locale: false,
      icon: React.createElement(
        (require('@ant-design/icons') as any).HomeOutlined,
      ),
    },
  ];
}

/**
 * 生成首页固定路由
 *
 * @returns 路由节点
 */
export function getHomeRoute(): any {
  const HomePage = React.lazy(() => import('@/pages/home'));
  return {
    path: '/home',
    element: (
      <React.Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
        <HomePage />
      </React.Suspense>
    ),
  };
}

/**
 * 生成个人中心路由
 *
 * @returns 路由节点
 */
export function getAccountRoute(): any {
  const AccountCenter = React.lazy(() => import('@/pages/account/center'));
  return {
    path: '/account/center',
    element: (
      <React.Suspense fallback={null}>
        <AccountCenter />
      </React.Suspense>
    ),
  };
}

/**
 * 运行时预加载：在首次渲染前拉取租户菜单，保证 patchClientRoutes 能拿到数据
 *
 * @param oldRender 原始渲染函数
 * @returns void
 */
export function preloadRoutes(oldRender: () => void): void {
  const pathname = window.location.pathname;
  const base = process.env.UMI_APP_BASE_URL || '/';
  // 子目录部署时去掉基址前缀再判断
  const purePath = base !== '/' && pathname.startsWith(base)
    ? pathname.slice(base.length - 1)
    : pathname;

  // 登录页、平台端无需预加载租户菜单
  if (purePath.startsWith('/login') || isPlatformPath(purePath)) {
    oldRender();
    return;
  }

  if (!getAccessToken()) {
    oldRender();
    return;
  }

  fetchDynamicMenus()
    .then(menus => {
      dynamicRoutesRef.current = menus;
    })
    .catch(() => {
      dynamicRoutesRef.current = [];
    })
    .finally(() => {
      oldRender();
    });
}

/**
 * 为 Umi patchClientRoutes 提供动态路由注入
 *
 * @param args 包含 routes 树状路由表
 */
export function applyDynamicRoutes(args: { routes: any[] }): void {
  const { routes } = args;
  const layoutRoute = findLayoutRoute(routes);
  if (!layoutRoute) return;

  // 复制一份避免重复注入
  layoutRoute.children = layoutRoute.children || [];

  const pathname = window.location.pathname;
  const base = process.env.UMI_APP_BASE_URL || '/';
  const purePath = base !== '/' && pathname.startsWith(base)
    ? pathname.slice(base.length - 1)
    : pathname;

  // 平台后台不注入租户动态路由
  if (isPlatformPath(purePath)) return;

  const dynamicItems = buildDynamicRoutes(dynamicRoutesRef.current || []);
  const extraRoutes = [getHomeRoute(), getAccountRoute(), ...dynamicItems];
  for (const item of extraRoutes) {
    layoutRoute.children.push(item);
  }
}

export { history, Navigate };
