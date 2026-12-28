import type { Settings as LayoutSettings } from '@ant-design/pro-components';
import { SettingDrawer } from '@ant-design/pro-components';
import type { RequestConfig, RunTimeLayoutConfig } from '@umijs/max';
import { history } from '@umijs/max';
import React from 'react';
import defaultSettings from '../config/defaultSettings';
import { getAccessToken } from '@/utils/auth';
import { getUserInfo } from '@/api/login';

import { toProMenuData, getHomeMenuData } from '@/services/menu';
import { applyDynamicRoutes, dynamicRoutesRef, isPlatformPath, preloadRoutes } from '@/services/dynamicRoutes';
import { errorConfig } from './requestErrorConfig';
import { Footer, AvatarDropdown } from '@/components';

const LOGIN_PATH = '/login';

/**
 * 全局初始状态：租户端拉取当前用户信息（动态菜单由 render 预加载写入）
 */
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: API.CurrentUser;
  loading?: boolean;
  fetchUserInfo?: () => Promise<API.CurrentUser | undefined>;
  settingDrawerOpen?: boolean;
}> {
  const { location } = history;
  const fetchUserInfo = async () => {
    try {
      const res = await getUserInfo();
      if (res?.code === 1 && res.data) {
        return res.data;
      }
      return undefined;
    } catch {
      return undefined;
    }
  };

  // 平台端与登录页不拉取租户用户信息
  if (isPlatformPath(location.pathname)) {
    return { settings: defaultSettings as Partial<LayoutSettings>, settingDrawerOpen: false };
  }
  if (location.pathname === LOGIN_PATH) {
    if (getAccessToken()) {
      // 已登录时整页跳转首页，让预加载与初始用户信息正常初始化
      window.location.replace('/home');
    }
    return {
      fetchUserInfo,
      settings: defaultSettings as Partial<LayoutSettings>,
      settingDrawerOpen: false,
    };
  }
  if (!getAccessToken()) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    history.replace(`${LOGIN_PATH}?redirect=${redirect}`);
    return { settings: defaultSettings as Partial<LayoutSettings>, settingDrawerOpen: false };
  }

  const currentUser = await fetchUserInfo();
  return {
    fetchUserInfo,
    currentUser,
    settings: defaultSettings as Partial<LayoutSettings>,
    settingDrawerOpen: false,
  };
}

/**
 * 运行时布局配置：ProLayout 菜单、头像、页脚与登录校验
 */
export const layout: RunTimeLayoutConfig = ({ initialState, setInitialState }) => {
  const isPlatform = isPlatformPath(history.location.pathname);
  // 拉取一次动态菜单（用户已登录且首次进入租户后台时）
  const menuDataRender = () => {
    if (isPlatform) return [];
    const homeMenu = getHomeMenuData();
    const dynamicMenus = toProMenuData(dynamicRoutesRef.current || []);
    return [...homeMenu, ...dynamicMenus];
  };

  return {
    menuDataRender,
    avatarProps: isPlatform
      ? false
      : {
          src: initialState?.currentUser?.avatar,
          size: 'small',
          title: initialState?.currentUser?.tenant_name
            ? `${initialState.currentUser.tenant_name} · ${initialState.currentUser.realname || initialState.currentUser.username}`
            : initialState?.currentUser?.realname || initialState?.currentUser?.username || '未登录',
          render: (_, avatarChildren) => <AvatarDropdown>{avatarChildren}</AvatarDropdown>,
        },
    footerRender: isPlatform ? false : () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      if (isPlatformPath(location.pathname)) return;
      if (location.pathname === LOGIN_PATH) return;
      if (!getAccessToken()) {
        const redirect = encodeURIComponent(location.pathname + location.search);
        history.replace(`${LOGIN_PATH}?redirect=${redirect}`);
      }
    },
    childrenRender: (children) => {
      return (
        <>
          {children}
          {!isPlatform && (
            <SettingDrawer
              disableUrlParams
              enableDarkTheme
              collapse={initialState?.settingDrawerOpen}
              onCollapseChange={(open) => {
                setInitialState((s) => ({ ...s, settingDrawerOpen: open }));
              }}
              settings={initialState?.settings}
              onSettingChange={(settings) => {
                setInitialState((s) => ({ ...s, settings }));
              }}
            />
          )}
        </>
      );
    },
    ...initialState?.settings,
  };
};

/**
 * Umi 请求配置（自定义 axios 实例负责业务请求，此处保留统一错误兜底）
 */
export const request: RequestConfig = {
  baseURL: process.env.UMI_APP_API_BASE_URL || '/adminapi',
  ...errorConfig,
};

/**
 * 渲染前预加载租户动态菜单，确保 patchClientRoutes 能拿到数据
 *
 * @param oldRender Umi 原始渲染函数
 * @returns void
 */
export function render(oldRender: () => void) {
  preloadRoutes(oldRender);
}

/**
 * 客户端路由补丁：将后端动态菜单注入到 layout 路由下
 *
 * @param args 路由补丁参数
 */
export function patchClientRoutes(args: { routes: any[] }) {
  applyDynamicRoutes(args);
}

/**
 * 应用根容器
 *
 * @param container 根节点
 * @returns 包装后的根节点
 */
export function rootContainer(container: React.ReactNode) {
  return <>{container}</>;
}


