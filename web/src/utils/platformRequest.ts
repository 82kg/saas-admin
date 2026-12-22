import axios from "axios";
import { AxiosHeaders } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import notification from "ant-design-vue/es/notification";
import { getPlatformAccessToken } from "@/utils/platformAuth";

// 平台后台请求实例，使用独立 baseURL 与独立 token
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000
});

/**
 * 为平台请求附加当前访问令牌
 *
 * @param config Axios 请求配置
 * @returns 附加令牌后的请求配置
 */
function attachPlatformToken(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const token = getPlatformAccessToken();
  if (token) {
    config.headers = AxiosHeaders.from({
      Authorization: token,
      ...config.headers.toJSON()
    });
  }
  return config;
}

http.interceptors.request.use(attachPlatformToken, error => Promise.reject(error));

http.interceptors.response.use(
  response => {
    if (response.config.responseType === "blob") {
      return response;
    }
    return response.data;
  },
  error => {
    const { status, data } = error.response || {};
    const message = data?.msg || data?.message || "请求失败";
    notification.destroy();
    notification.error({ message, duration: 3 });
    if (status === 401 || status === 403) {
      // 平台登录态失效，清除令牌并回到平台登录页
      import("@/utils/platformAuth").then(auth => {
        auth.clearPlatformToken();
        window.location.href = "/platform/login";
      });
    }
    return Promise.reject(error.response || error);
  }
);

export default http;
