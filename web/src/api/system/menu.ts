import request from '@/utils/request';

/**
 * 获取菜单列表
 *
 * @param params 查询参数
 * @returns 菜单树
 */
export function getMenuList(params?: Record<string, any>) {
  return request.get('menu', { params }) as unknown as Promise<ResponseBody<API.MenuRecord[]>>;
}

/**
 * 保存菜单（有 id 走 PUT，无 id 走 POST）
 *
 * @param data 菜单数据
 * @returns 保存结果
 */
export function save(data: Record<string, any>) {
  return request({
    url: data.id ? `menu/${data.id}` : 'menu',
    method: data.id ? 'put' : 'post',
    data,
  }) as unknown as Promise<ResponseBody>;
}

/**
 * 删除菜单
 *
 * @param id 菜单 id
 * @returns 删除结果
 */
export function destroy(id: string | number) {
  return request.delete(`menu/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 同层拖动排序 - 批量更新菜单 sort 字段
 *
 * @param data 排序数组 [{id, sort}]
 * @returns 更新结果
 */
export function updateSort(data: Record<string, any>[]) {
  return request.post('menu/updateSort', data) as unknown as Promise<ResponseBody>;
}
