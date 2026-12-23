import axios, { AxiosHeaders } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import notification from "ant-design-vue/es/notification";
import { getAccessToken, getRefreshToken } from "@/utils/auth";
import { useUserStore } from "@/store/modules/user";
import router from "@/router";

// 创建 axios 实例
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000 // 请求超时时间60s
});

const responseNotice = (title: string, description?: string, duration = 2) => {
  notification.error({
    message: title,
    description: description,
    duration: duration
  });
};

const errorHandler = (error: Recordable) => {
  const store = useUserStore();
  notification.destroy();
  // 网络异常 / 请求超时等情况没有 response，需兜底避免解构报错
  if (!error.response) {
    responseNotice(error.code === "ECONNABORTED" ? "请求超时，请稍后重试" : "网络异常，请检查网络连接");
    return Promise.reject(error);
  }
  const { status, config, data } = error.response;
  const url = config?.url?.split(config.baseURL)[1] || config?.url;
  const message = data?.msg || data?.message;
  if (status === 401) {
    // 访问令牌过期/失效时先用刷新令牌续期，避免登录态过期即被强制登出；
    // 刷新请求本身（_skipToken）或已重试过的请求再次 401 时不再刷新，避免死循环
    if (!config?._skipToken && !config?._retry && getRefreshToken()) {
      return refreshToken(error.response);
    }
    const currentRoute = router.currentRoute.value;
    const whiteList = ["/", "/login"];
    if (!whiteList.includes(currentRoute.path)) {
      responseNotice(message);
    }
    store.logout(false);
    return Promise.reject(error.response);
  } else if (status === 403) {
    // 租户停用/到期等场景：提示后清除本地登录状态并跳转登录页
    responseNotice(message || "无权访问，请重新登录");
    store.logout(false);
    return Promise.reject(error.response);
  } else {
    responseNotice(message, `${status}：${url}`, 3);
  }
  return Promise.reject(error);
};

/**
 * 为请求附加当前访问令牌。
 *
 * @param config Axios 内部请求配置
 * @returns 附加访问令牌后的请求配置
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
      Authorization: token
    });
  }
  return config;
}

// request 拦截器
http.interceptors.request.use(attachAccessToken, errorHandler);

// response 拦截器
http.interceptors.response.use(response => {
  if (response.config.responseType === "blob") {
    return response;
  }

  // 登录过期 刷新 token 重新请求；刷新令牌请求自身返回 401 时不再走刷新，避免递归
  if (response.data.code === 401 && !(response.config as any)._skipToken) {
    return refreshToken(response);
  }

  return response.data;
}, errorHandler);

// 令牌是否正在刷新
let refreshing = false;
// 请求队列：保存等待令牌刷新后重放的请求，包含 resolve / reject 以便刷新失败时统一失败
let requests: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void; config: Recordable }> = [];

//令牌刷新
const refreshToken = (response: Recordable) => {
  const config = response.config;
  const store = useUserStore();
  // 已重试过的请求再次 401 时直接退出登录，避免死循环
  if (config._retry || (config as any)._skipToken) {
    store.logout(false);
    return Promise.reject(response);
  }
  config._retry = true;
  const storedRefreshToken = getRefreshToken();
  if (!storedRefreshToken) {
    // 没有刷新令牌时无法续期，直接退出登录，避免请求永久挂起
    store.logout(false);
    return Promise.reject(response);
  }
  if (!refreshing) {
    refreshing = true;
    return http({
      url: "refreshToken",
      method: "get",
      headers: {
        Authorization: storedRefreshToken
      },
      // 标记跳过访问令牌注入，避免被过期访问令牌覆盖
      _skipToken: true
    } as any)
      .then(({ data }) => {
        store.setToken(data);
        config.headers.set("Authorization", getAccessToken());
        // 请求出队列
        requests.forEach(cb => cb.resolve(http(cb.config)));
        requests = [];
        return http(config);
      })
      .catch(err => {
        requests.forEach(cb => cb.reject(err));
        requests = [];
        store.logout(false);
        return Promise.reject(err);
      })
      .finally(() => {
        refreshing = false;
      });
  } else {
    return new Promise((resolve, reject) => {
      // 将resolve/reject放进队列，等token刷新后直接执行
      requests.push({ resolve, reject, config });
    });
  }
};

export default http;
