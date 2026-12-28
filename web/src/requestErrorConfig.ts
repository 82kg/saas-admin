import type { RequestConfig } from '@umijs/max';
import { message, notification } from 'antd';

/**
 * Umi request 插件错误配置（主要给非 axios 实例的通用请求使用）
 */
export const errorConfig: RequestConfig = {
  errorConfig: {
    // 后端约定 code === 1 为成功，其他为失败（部分业务接口另作处理）
    errorThrower: (res: any) => {
      // 业务错误由各接口调用侧处理，这里不抛异常，避免与自定义 axios 实例重复提示
      return undefined;
    },
    errorHandler: (error: any, opts: any) => {
      if (opts?.skipErrorHandler) throw error;
      if (error?.response) {
        const msg = error.response?.data?.msg || error.response?.data?.message || `请求失败（${error.response.status}）`;
        message.error(msg);
      } else if (error?.request) {
        notification.error({ title: '网络异常', description: '请检查网络连接后重试', duration: 2 });
      } else {
        message.error(error?.message || '请求失败');
      }
    },
  },
  requestInterceptors: [],
  responseInterceptors: [],
};
