import { getDict } from '@/api/common';

// 字典缓存，key 为字典类型，value 为 options 数组
const dictCache = new Map<string, Array<{ label: string; value: any }>>();
// 进行中的请求，避免同一字典类型并发请求多次
const pending = new Map<string, Promise<Array<{ label: string; value: any }>>>();

/**
 * 加载指定类型的字典项（带内存缓存）
 *
 * @param type 字典类型
 * @returns 字典选项数组，每项包含 label 与 value
 */
export function loadDict(type: string): Promise<Array<{ label: string; value: any }>> {
  if (!type) return Promise.resolve([]);
  const cached = dictCache.get(type);
  if (cached) return Promise.resolve(cached);

  const existing = pending.get(type);
  if (existing) return existing;

  const request = getDict(type)
    .then((res: ResponseBody) => {
      const list = Array.isArray(res?.data) ? res.data : [];
      dictCache.set(type, list);
      return list;
    })
    .catch(() => [])
    .finally(() => {
      pending.delete(type);
    });

  pending.set(type, request);
  return request;
}

/**
 * 批量加载多个字典类型
 *
 * @param types 字典类型数组
 * @returns 所有类型的字典映射对象
 */
export async function loadDicts(
  types: string[],
): Promise<Record<string, Array<{ label: string; value: any }>>> {
  const result: Record<string, Array<{ label: string; value: any }>> = {};
  await Promise.all(
    types.map(async type => {
      result[type] = await loadDict(type);
    }),
  );
  return result;
}

/**
 * 清空字典内存缓存（字典变更后调用）
 *
 * @returns void
 */
export function clearDictCache(): void {
  dictCache.clear();
  pending.clear();
}
