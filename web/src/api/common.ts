import request from '@/utils/request';

/**
 * 获取数据字典
 *
 * @param type 字典类型（单个或数组）
 * @param str 是否转换为字符串，默认 0（false）
 * @returns 字典选项数据
 */
export function getDict(type: string[] | string, str = 0) {
  const params: Record<string, any> = { type };
  if (str) {
    params.str = str;
  }
  return request.get('dict/get', { params }) as unknown as Promise<ResponseBody>;
}
