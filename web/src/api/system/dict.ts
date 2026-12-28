import request from '@/utils/request';

/**
 * 获取字典列表
 *
 * @param params 查询参数（type 为字典类型）
 * @returns 字典项数组
 */
export function getDictList(params?: Record<string, any>) {
  return request.get('dict', { params }) as unknown as Promise<ResponseBody<API.DictItem[]>>;
}

/**
 * 保存字典（有 id 走 PUT，无 id 走 POST）
 *
 * @param data 字典数据
 * @returns 保存结果
 */
export function save(data: Record<string, any>) {
  return request({
    url: data.id ? `dict/${data.id}` : 'dict',
    method: data.id ? 'put' : 'post',
    data,
  }) as unknown as Promise<ResponseBody>;
}

/**
 * 删除字典
 *
 * @param id 字典 id
 * @returns 删除结果
 */
export function destroy(id: string | number) {
  return request.delete(`dict/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 更改字典状态
 *
 * @param id 字典 id
 * @returns 修改结果
 */
export function changeStatus(id: string | number) {
  return request.post(`dict/changeStatus/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 更新字典缓存
 *
 * @returns 更新结果
 */
export function updateCache() {
  return request.post('dict/updateCache') as unknown as Promise<ResponseBody>;
}

/**
 * 更新字典排序
 *
 * @param data 排序数组
 * @returns 更新结果
 */
export function updateSort(data: Record<string, any>[]) {
  return request.post('dict/updateSort', data) as unknown as Promise<ResponseBody>;
}
