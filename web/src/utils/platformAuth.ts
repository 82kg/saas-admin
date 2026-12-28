import storage from './storage';

const PLATFORM_ACCESS_TOKEN_KEY = 'platform_access_token';
const PLATFORM_REFRESH_TOKEN_KEY = 'platform_refresh_token';
const TOKEN_PREFIX = 'Bearer ';

/**
 * 获取平台访问令牌
 *
 * @returns 带有 Bearer 前缀的令牌或 null
 */
export function getPlatformAccessToken(): string | null {
  return storage.get<string>(PLATFORM_ACCESS_TOKEN_KEY);
}

/**
 * 设置平台访问令牌
 *
 * @param token 令牌（不含前缀）
 * @param expire 过期时间（秒）
 * @returns void
 */
export function setPlatformAccessToken(token: string, expire: number | null = null): void {
  storage.set(PLATFORM_ACCESS_TOKEN_KEY, TOKEN_PREFIX + token, expire);
}

/**
 * 获取平台刷新令牌
 *
 * @returns 带有 Bearer 前缀的刷新令牌或 null
 */
export function getPlatformRefreshToken(): string | null {
  return storage.get<string>(PLATFORM_REFRESH_TOKEN_KEY);
}

/**
 * 设置平台刷新令牌
 *
 * @param token 刷新令牌（不含前缀）
 * @param expire 过期时间（秒）
 * @returns void
 */
export function setPlatformRefreshToken(token: string, expire: number | null = null): void {
  storage.set(PLATFORM_REFRESH_TOKEN_KEY, TOKEN_PREFIX + token, expire);
}

/**
 * 清除平台令牌
 *
 * @returns void
 */
export function clearPlatformToken(): void {
  storage.remove(PLATFORM_ACCESS_TOKEN_KEY);
  storage.remove(PLATFORM_REFRESH_TOKEN_KEY);
}
