import axios from "axios";
import { AxiosHeaders } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import notification from "ant-design-vue/es/notification";
import {
  getPlatformAccessToken,
  getPlatformRefreshToken,
  setPlatformAccessToken,
  setPlatformRefreshToken,
  clearPlatformToken
} from "@/utils/platformAuth";

// 平台后台请求实例，使用独立 baseURL 与独立 token
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000
});

// 平台令牌是否正在刷新
let refreshing = false;
// 等待刷新完成后重放的请求队列，包含 resolve / reject 以便刷新失败时统一失败
let requests: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void; config: Recordable }> = [];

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
      Authorization: token
    });
  }
  return config;
}

http.interceptors.request.use(attachPlatformToken, error => Promise.reject(error));

/**
 * 跳转平台登录页
 *
 * @returns void
 */
function redirectToPlatformLogin(): void {
  // 结合部署基址跳转，避免子目录部署时跳到根路径
  const base = import.meta.env.VITE_APP_BASE_URL || "/";
  window.location.href = `${base}platform/login`.replace(/([^:]\/)\/+/g, "$1");
}

/**
 * 使用刷新令牌刷新平台访问令牌并重放原请求
 *
 * @param response 原始响应数据
 * @returns Promise<any>
 */
function refreshPlatformToken(response: Recordable): Promise<any> {
  const config = response.config;
  // 已重试过的请求再次 401 时直接回登录页，避免死循环
  if (config._retry || (config as any)._skipToken) {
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
    return http({
      url: "platform/refreshToken",
      method: "get",
      headers: {
        Authorization: refreshToken
      },
      // 标记跳过访问令牌注入，避免被过期访问令牌覆盖
      _skipToken: true
    } as any)
      .then(({ data }: Recordable) => {
        setPlatformAccessToken(data.access_token);
        setPlatformRefreshToken(data.refresh_token);
        config.headers.set("Authorization", `Bearer ${data.access_token}`);
        requests.forEach(cb => cb.resolve(http(cb.config)));
        requests = [];
        return http(config);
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

http.interceptors.response.use(
  response => {
    if (response.config.responseType === "blob") {
      return response;
    }
    // 后端业务错误码 401：尝试刷新令牌后重试，与租户端 request.ts 保持一致；
    // 刷新令牌请求自身返回 401 时不再走刷新，避免递归
    if (response.data?.code === 401 && !(response.config as any)._skipToken) {
      return refreshPlatformToken(response);
    }
    return response.data;
  },
  error => {
    // 网络异常 / 请求超时等情况没有 response，需兜底避免解构报错
    if (!error.response) {
      notification.destroy();
      notification.error({
        message: error.code === "ECONNABORTED" ? "请求超时，请稍后重试" : "网络异常，请检查网络连接",
        duration: 3
      });
      return Promise.reject(error);
    }
    const { status, config, data } = error.response;
    const message = data?.msg || data?.message || "请求失败";
    notification.destroy();
    notification.error({ message, duration: 3 });
    if (
      status === 401 &&
      !config?._skipToken &&
      !config?._retry &&
      getPlatformRefreshToken()
    ) {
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
);

export default http;
