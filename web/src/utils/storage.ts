/**
 * localStorage 存取工具，统一加缓存前缀并支持过期时间
 */

const cacheNamespace = 'saas_';

interface StoragePayload<T> {
  value: T;
  expire: number | null;
}

const LocalStorage = {
  /**
   * 设置存储
   *
   * @param name 存储键名
   * @param value 存储值
   * @param expire 过期时间（秒），为空表示不过期
   * @returns void
   */
  set(name: string, value: any, expire: number | null = null): void {
    const payload: StoragePayload<any> = {
      value,
      expire: expire !== null ? Date.now() + expire * 1000 : null,
    };
    localStorage.setItem(`${cacheNamespace}${name}`, JSON.stringify(payload));
  },

  /**
   * 获取存储
   *
   * @param name 存储键名
   * @param def 默认值
   * @returns 解析后的存储值，不存在或已过期返回默认值
   */
  get<T = any>(name: string, def: T | null = null): T | null {
    try {
      const item = localStorage.getItem(`${cacheNamespace}${name}`);
      if (!item) return def;

      const data = JSON.parse(item) as StoragePayload<T>;
      if (data.expire === null || data.expire >= Date.now()) {
        return data.value;
      }
      // 过期数据自动清理，避免脏数据残留
      this.remove(name);
    } catch {
      return def;
    }
    return def;
  },

  /**
   * 移除指定存储
   *
   * @param name 存储键名
   * @returns 始终返回 true
   */
  remove(name: string): boolean {
    localStorage.removeItem(`${cacheNamespace}${name}`);
    return true;
  },

  /**
   * 清空当前命名空间下的所有存储
   *
   * @returns void
   */
  clear(): void {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(cacheNamespace)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
  },
};

export default LocalStorage;
