import type { ProLayoutProps } from '@ant-design/pro-components';

/**
 * ProLayout 默认布局配置（对应旧版 src/config/app.ts）
 */
const Settings: ProLayoutProps & {
  logo?: string;
  pwa?: boolean;
} = {
  navTheme: 'light',
  // 沿用旧版主色调
  colorPrimary: '#4073fa',
  // 默认混合布局（顶部一级菜单 + 侧边子菜单），并自动分割菜单
  layout: 'mix',
  contentWidth: 'Fluid',
  fixedHeader: true,
  fixSiderbar: true,
  colorWeak: false,
  title: 'SaasAdmin',
  logo: '/logo.svg',
  splitMenus: true,
  siderMenuType: 'sub',
  token: {
    sider: {
      colorMenuBackground: '#ffffff',
      colorTextMenuSelected: '#4073fa',
    },
  },
};

export default Settings;
