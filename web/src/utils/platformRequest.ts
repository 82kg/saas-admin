import axios, { AxiosHeaders } from 'axios';
import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { message, notification } from 'antd';
import {
  getPlatformAccessToken,
  getPlatformRefreshToken,
  setPlatformAccessToken,
  setPlatformRefreshToken,
  clearPlatformToken,
} from '@/utils/platformAuth';

/**
 * 平台端接口基础路径
 *
 * 与租户端共用 /adminapi 前缀，通过接口路径区分
 */
const API_BASE_URL = process.env.UMI_APP_API_BASE_URL || '/adminapi';

// 平台后台请求实例，使用独立 token
const platformRequest = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

// 平台令牌是否正在刷新
let refreshing = false;

// 等待刷新完成后重放的请求队列
interface QueueItem {
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
  config: Record<string, any>;
}
let requests: QueueItem[] = [];

/**
 * 为平台请求附加当前访问令牌
 *
 * @param config Axios 请求配置
 * @returns 附加令牌后的请求配置
 */
function attachPlatformToken(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  // 刷新令牌请求显式携带 refresh token，不能被访问令牌覆盖
  if ((config as any)._skipToken) {
    return config;
  }
  const token = getPlatformAccessToken();
  if (token) {
    // 旧请求头可能携带过期令牌，这里必须用最新令牌覆盖
    config.headers = AxiosHeaders.from({
      ...config.headers.toJSON(),
      Authorization: token,
    });
  }
  return config;
}

platformRequest.interceptors.request.use(attachPlatformToken, error => Promise.reject(error));

/**
 * 跳转平台登录页
 *
 * @returns void
 */
function redirectToPlatformLogin(): void {
  const base = process.env.UMI_APP_BASE_URL || '/';
  const loginPath = `${base}platform/login`.replace(/([^:]\/)\/+/g, '$1');
  window.location.href = loginPath;
}

/**
 * 使用刷新令牌刷新平台访问令牌并重放原请求
 *
 * @param response 原始响应数据
 * @returns Promise<any>
 */
function refreshPlatformToken(response: any): Promise<any> {
  const config = response.config;
  // 已重试过的请求再次 401 时直接回登录页，避免死循环
  if (config._retry || config._skipToken) {
    clearPlatformToken();
    redirectToPlatformLogin();
    return Promise.reject(response);
  }
  config._retry = true;
  const refreshToken = getPlatformRefreshToken();
  if (!refreshToken) {
    // 没有刷新令牌时无法续期，直接回登录页，避免请求永久挂起
    clearPlatformToken();
    redirectToPlatformLogin();
    return Promise.reject(response);
  }
  if (!refreshing) {
    refreshing = true;
    return platformRequest({
      url: 'platform/refreshToken',
      method: 'get',
      headers: {
        Authorization: refreshToken,
      },
      // 标记跳过访问令牌注入，避免被过期访问令牌覆盖
      _skipToken: true,
    } as any)
      .then(({ data }: any) => {
        const tokenData = data?.data || data;
        if (tokenData?.access_token) {
          setPlatformAccessToken(tokenData.access_token);
        }
        if (tokenData?.refresh_token) {
          setPlatformRefreshToken(tokenData.refresh_token);
        }
        config.headers.set('Authorization', `Bearer ${tokenData?.access_token}`);
        requests.forEach(cb => cb.resolve(platformRequest(cb.config)));
        requests = [];
        return platformRequest(config);
      })
      .catch(err => {
        requests.forEach(cb => cb.reject(err));
        requests = [];
        clearPlatformToken();
        redirectToPlatformLogin();
        return Promise.reject(err);
      })
      .finally(() => {
        refreshing = false;
      });
  }
  return new Promise((resolve, reject) => {
    // 将 resolve / reject 放进队列，等令牌刷新后直接执行
    requests.push({ resolve, reject, config });
  });
}

/**
 * 平台端统一错误处理
 *
 * @param error Axios 错误
 * @returns 拒绝的 Promise
 */
function platformErrorHandler(error: AxiosError<any>): Promise<any> {
  notification.destroy();
  // 网络异常 / 请求超时等情况没有 response，需兜底避免解构报错
  if (!error.response) {
    notification.error({
      title: error.code === 'ECONNABORTED' ? '请求超时，请稍后重试' : '网络异常，请检查网络连接',
      duration: 3,
    });
    return Promise.reject(error);
  }
  const { status, config, data } = error.response;
  const msg = (data as any)?.msg || (data as any)?.message || '请求失败';
  notification.error({ title: msg, duration: 3 });

  const cfg = (config || {}) as any;
  if (status === 401 && !cfg._skipToken && !cfg._retry && getPlatformRefreshToken()) {
    // 访问令牌过期时先尝试刷新，刷新失败后再由 refreshPlatformToken 统一回登录页
    return refreshPlatformToken(error.response);
  }
  if (status === 401 || status === 403) {
    // 平台登录态失效，清除令牌并回到平台登录页
    clearPlatformToken();
    redirectToPlatformLogin();
  }
  return Promise.reject(error.response || error);
}

platformRequest.interceptors.response.use((response: AxiosResponse) => {
  if (response.config.responseType === 'blob') {
    return response;
  }
  // 后端业务错误码 401：尝试刷新令牌后重试
  if (response.data?.code === 401 && !(response.config as any)._skipToken) {
    return refreshPlatformToken(response);
  }
  return response.data;
}, platformErrorHandler);

export default platformRequest;
