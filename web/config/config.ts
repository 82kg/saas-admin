// https://umijs.org/config/

import { defineConfig } from '@umijs/max';
import defaultSettings from './defaultSettings';
import proxy from './proxy';
import routes from './routes';

const { UMI_ENV = 'dev' } = process.env;

// 部署基线路径：生产环境默认挂在 /web/ 下，与旧版 VITE_APP_BASE_URL 保持一致
const PUBLIC_PATH: string = UMI_ENV === 'dev' ? '/' : '/web/';

export default defineConfig({
  /**
   * @name 开启 hash 模式，构建产物带 hash 后缀
   */
  hash: true,

  /**
   * @name 部署公共路径
   */
  publicPath: PUBLIC_PATH,

  /**
   * @name 静态路由
   */
  routes,

  ignoreMomentLocale: true,

  // 避免 esbuild 压缩后多 chunk 间 helper 命名冲突
  esbuildMinifyIIFE: true,

  /**
   * @name 开发代理
   */
  proxy: proxy[UMI_ENV as keyof typeof proxy],

  /**
   * @name 快速热更新
   */
  fastRefresh: true,

  /**
   * @name 数据流（支持 model）
   */
  model: {},

  /**
   * @name 全局初始状态
   */
  initialState: {},

  /**
   * @name 布局插件：ProLayout
   */
  title: 'SaasAdmin',
  layout: {
    locale: false,
    ...defaultSettings,
  },

  /**
   * @name antd 配置
   */
  antd: {
    appConfig: {},
    configProvider: {
      theme: {
        token: {
          colorPrimary: '#4073fa',
          borderRadius: 6,
        },
      },
    },
  },

  /**
   * @name 网络请求插件
   */
  request: {},

  /**
   * @name 权限插件
   */
  access: {},

  /**
   * @name 国际化：仅保留中文
   */
  locale: {
    default: 'zh-CN',
    antd: false,
    baseNavigator: false,
  },

  /**
   * @name 关闭 mock
   */
  mock: false,

  /**
   * @name SPA 模式
   */
  history: {
    type: 'browser',
  },
});
