import storage from './storage';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const TOKEN_PREFIX = 'Bearer ';

/**
 * 获取租户端访问令牌
 *
 * @returns 带有 Bearer 前缀的令牌或 null
 */
export function getAccessToken(): string | null {
  return storage.get<string>(ACCESS_TOKEN_KEY);
}

/**
 * 设置租户端访问令牌
 *
 * @param token 令牌（不含前缀）
 * @param expire 过期时间（秒）
 * @returns void
 */
export function setAccessToken(token: string, expire: number | null = null): void {
  storage.set(ACCESS_TOKEN_KEY, TOKEN_PREFIX + token, expire);
}

/**
 * 移除租户端访问令牌
 *
 * @returns void
 */
export function removeAccessToken(): void {
  storage.remove(ACCESS_TOKEN_KEY);
}

/**
 * 获取租户端刷新令牌
 *
 * @returns 带有 Bearer 前缀的刷新令牌或 null
 */
export function getRefreshToken(): string | null {
  return storage.get<string>(REFRESH_TOKEN_KEY);
}

/**
 * 设置租户端刷新令牌
 *
 * @param token 刷新令牌（不含前缀）
 * @param expire 过期时间（秒）
 * @returns void
 */
export function setRefreshToken(token: string, expire: number | null = null): void {
  storage.set(REFRESH_TOKEN_KEY, TOKEN_PREFIX + token, expire);
}

/**
 * 移除租户端刷新令牌
 *
 * @returns void
 */
export function removeRefreshToken(): void {
  storage.remove(REFRESH_TOKEN_KEY);
}

/**
 * 清除租户端全部令牌
 *
 * @returns void
 */
export function clearToken(): void {
  removeRefreshToken();
  removeAccessToken();
}

/**
 * 清除租户端登录态
 *
 * @returns void
 */
export function clearAuth(): void {
  clearToken();
}
