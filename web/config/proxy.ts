/**
 * 开发环境接口代理配置
 *
 * @see https://umijs.org/docs/guides/proxy
 */
export default {
  dev: {
    '/adminapi': {
      target: process.env.API_PROXY_TARGET || 'http://127.0.0.1:8000',
      changeOrigin: true,
    },
  },
};
