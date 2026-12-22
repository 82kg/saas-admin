import storage from "./storage";

const PLATFORM_ACCESS_TOKEN_KEY = "platform_access_token";
const PLATFORM_REFRESH_TOKEN_KEY = "platform_refresh_token";
const TOKEN_PREFIX = "Bearer ";

/**
 * 获取平台访问令牌
 *
 * @returns {string | null}
 */
export function getPlatformAccessToken() {
  return storage.get(PLATFORM_ACCESS_TOKEN_KEY);
}

/**
 * 设置平台访问令牌
 *
 * @param token 令牌
 * @param expire 过期时间（秒）
 */
export function setPlatformAccessToken(token: string, expire: number | null = null) {
  return storage.set(PLATFORM_ACCESS_TOKEN_KEY, TOKEN_PREFIX + token, expire);
}

/**
 * 获取平台刷新令牌
 *
 * @returns {string | null}
 */
export function getPlatformRefreshToken() {
  return storage.get(PLATFORM_REFRESH_TOKEN_KEY);
}

/**
 * 设置平台刷新令牌
 *
 * @param token 令牌
 * @param expire 过期时间（秒）
 */
export function setPlatformRefreshToken(token: string, expire: number | null = null) {
  return storage.set(PLATFORM_REFRESH_TOKEN_KEY, TOKEN_PREFIX + token, expire);
}

/**
 * 清除平台令牌
 */
export function clearPlatformToken() {
  storage.remove(PLATFORM_ACCESS_TOKEN_KEY);
  storage.remove(PLATFORM_REFRESH_TOKEN_KEY);
}
