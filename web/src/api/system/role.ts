import request from '@/utils/request';

/**
 * 获取角色列表
 *
 * @param params 分页与搜索参数
 * @returns 分页数据
 */
export function getRoleList(params: Record<string, any>) {
  return request.get('role', { params }) as unknown as Promise<ResponseBody<PageResult>>;
}

/**
 * 获取所有角色
 *
 * @returns 角色数组
 */
export function getRoleAll() {
  return request.get('role/all') as unknown as Promise<ResponseBody>;
}

/**
 * 获取角色权限树
 *
 * @param id 角色 id
 * @returns 权限节点树与已选节点
 */
export function getTreeAuth(id: string | number) {
  return request.get('authAccess', { params: { id } }) as unknown as Promise<ResponseBody>;
}

/**
 * 保存角色权限
 *
 * @param data 角色权限数据
 * @returns 保存结果
 */
export function saveAuth(data: Record<string, any>) {
  return request.post('authAccess', data) as unknown as Promise<ResponseBody>;
}

/**
 * 保存角色（有 id 走 PUT，无 id 走 POST）
 *
 * @param data 角色数据
 * @returns 保存结果
 */
export function save(data: Record<string, any>) {
  return request({
    url: data.id ? `role/${data.id}` : 'role',
    method: data.id ? 'put' : 'post',
    data,
  }) as unknown as Promise<ResponseBody>;
}

/**
 * 删除角色
 *
 * @param id 角色 id
 * @returns 删除结果
 */
export function destroy(id: string | number) {
  return request.delete(`role/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 获取修改的数据
 *
 * @param id 角色 id
 * @returns 角色详情
 */
export function getEdit(id: string | number) {
  return request.get(`role/${id}/edit`) as unknown as Promise<ResponseBody>;
}
