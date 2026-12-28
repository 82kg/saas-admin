import axios, { AxiosHeaders } from 'axios';
import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { message, notification } from 'antd';
import { getAccessToken, getRefreshToken, setAccessToken, setRefreshToken, clearToken } from '@/utils/auth';

/**
 * 后端接口基础路径
 *
 * 开发环境通过 Umi 代理转发到后端，生产环境与后端同域部署
 */
export const API_BASE_URL = process.env.UMI_APP_API_BASE_URL || '/adminapi';

// 租户端请求实例
const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

/**
 * 跳转租户端登录页
 *
 * @returns void
 */
function redirectToLogin(): void {
  const base = process.env.UMI_APP_BASE_URL || '/';
  const loginUrl = `${base}login`.replace(/([^:]\/)\/+/g, '$1');
  if (window.location.pathname !== loginUrl) {
    const redirect = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `${loginUrl}?redirect=${redirect}`;
  }
}

/**
 * 为请求附加租户端访问令牌
 *
 * @param config Axios 请求配置
 * @returns 附加令牌后的请求配置
 */
function attachAccessToken(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  // 刷新令牌请求显式携带 refresh token，不能被访问令牌覆盖
  if ((config as any)._skipToken) {
    return config;
  }
  const token = getAccessToken();
  if (token) {
    // 旧请求头可能携带过期令牌，这里必须用最新令牌覆盖
    config.headers = AxiosHeaders.from({
      ...config.headers.toJSON(),
      Authorization: token,
    });
  }
  return config;
}

http.interceptors.request.use(attachAccessToken, error => Promise.reject(error));

// 令牌是否正在刷新
let refreshing = false;

// 等待刷新完成后重放的请求队列
interface QueueItem {
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
  config: Record<string, any>;
}
let requests: QueueItem[] = [];

/**
 * 使用刷新令牌刷新租户端访问令牌并重放原请求
 *
 * @param response 原始响应对象
 * @returns Promise<any>
 */
function refreshToken(response: any): Promise<any> {
  const config = response.config;
  // 已重试过的请求再次 401 时直接退出登录，避免死循环
  if (config._retry || config._skipToken) {
    clearToken();
    redirectToLogin();
    return Promise.reject(response);
  }
  config._retry = true;
  const storedRefreshToken = getRefreshToken();
  if (!storedRefreshToken) {
    // 没有刷新令牌时无法续期，直接退出登录，避免请求永久挂起
    clearToken();
    redirectToLogin();
    return Promise.reject(response);
  }
  if (!refreshing) {
    refreshing = true;
    return http({
      url: 'refreshToken',
      method: 'get',
      headers: {
        Authorization: storedRefreshToken,
      },
      // 标记跳过访问令牌注入，避免被过期访问令牌覆盖
      _skipToken: true,
    } as any)
      .then(({ data }: any) => {
        const tokenData = data?.data || data;
        if (tokenData?.access_token) {
          setAccessToken(tokenData.access_token);
        }
        if (tokenData?.refresh_token) {
          setRefreshToken(tokenData.refresh_token);
        }
        config.headers.set('Authorization', getAccessToken());
        // 请求出队列
        requests.forEach(cb => cb.resolve(http(cb.config)));
        requests = [];
        return http(config);
      })
      .catch(err => {
        requests.forEach(cb => cb.reject(err));
        requests = [];
        clearToken();
        redirectToLogin();
        return Promise.reject(err);
      })
      .finally(() => {
        refreshing = false;
      });
  }
  return new Promise((resolve, reject) => {
    // 将 resolve / reject 放进队列，等 token 刷新后直接执行
    requests.push({ resolve, reject, config });
  });
}

/**
 * 统一错误处理
 *
 * @param error Axios 错误对象
 * @returns 拒绝的 Promise
 */
function errorHandler(error: AxiosError<any>): Promise<any> {
  notification.destroy();
  // 网络异常 / 请求超时等情况没有 response，需兜底避免解构报错
  if (!error.response) {
    notification.error({
      title: error.code === 'ECONNABORTED' ? '请求超时，请稍后重试' : '网络异常，请检查网络连接',
      duration: 2,
    });
    return Promise.reject(error);
  }
  const { status, config, data } = error.response;
  const url = config?.url?.split(config.baseURL || '')?.[1] || config?.url;
  const msg = (data as any)?.msg || (data as any)?.message;

  if (status === 401) {
    // 访问令牌过期/失效时先用刷新令牌续期，避免登录态过期即被强制登出
    const cfg = (config || {}) as any;
    if (!cfg._skipToken && !cfg._retry && getRefreshToken()) {
      return refreshToken(error.response);
    }
    const whiteList = ['/login', '/platform/login'];
    if (!whiteList.includes(window.location.pathname)) {
      message.error(msg || '登录状态已失效，请重新登录');
    }
    clearToken();
    redirectToLogin();
    return Promise.reject(error.response);
  }
  if (status === 403) {
    // 租户停用/到期等场景：提示后清除本地登录状态并跳转登录页
    notification.error({
      title: msg || '无权访问，请重新登录',
      duration: 2,
    });
    clearToken();
    redirectToLogin();
    return Promise.reject(error.response);
  }
  notification.error({
    title: msg || '请求失败',
    description: `${status}：${url}`,
    duration: 3,
  });
  return Promise.reject(error.response);
}

http.interceptors.response.use((response: AxiosResponse) => {
  if (response.config.responseType === 'blob') {
    return response;
  }
  // 登录过期时刷新 token 重新请求；刷新令牌请求自身返回 401 时不再走刷新，避免递归
  if (response.data?.code === 401 && !(response.config as any)._skipToken) {
    return refreshToken(response);
  }
  return response.data;
}, errorHandler);

export default http;
