import request from '@/utils/request';

/**
 * 获取用户列表
 *
 * @param params 分页与搜索参数
 * @returns 分页数据
 */
export function getUserList(params: Record<string, any>) {
  return request.get('user', { params }) as unknown as Promise<ResponseBody<PageResult>>;
}

/**
 * 获取激活的用户
 *
 * @param params 分页与搜索参数
 * @returns 分页数据
 */
export function getActiveUsers(params: Record<string, any>) {
  return request.get('user/getActiveUsers', { params }) as unknown as Promise<ResponseBody<PageResult>>;
}

/**
 * 根据 id 获取用户
 *
 * @param id 用户 id（支持逗号分隔的字符串或数组）
 * @returns 用户精简信息
 */
export function getUserById(id: string | number | string[] | number[]) {
  return request.get('user/getUserById', { params: { id } }) as unknown as Promise<ResponseBody>;
}

/**
 * 保存用户（有 id 走 PUT，无 id 走 POST）
 *
 * @param data 用户数据
 * @returns 保存结果
 */
export function save(data: Record<string, any>) {
  const url = data.id ? `user/${data.id}` : 'user';
  const method = data.id ? 'put' : 'post';
  return request[method](url, data) as unknown as Promise<ResponseBody>;
}

/**
 * 获取修改的数据
 *
 * @param id 用户 id
 * @returns 用户详情
 */
export function getEdit(id: string | number) {
  return request.get(`user/${id}/edit`) as unknown as Promise<ResponseBody>;
}

/**
 * 修改用户状态
 *
 * @param id 用户 id
 * @returns 修改结果
 */
export function changeStatus(id: string | number) {
  return request.put(`user/changeStatus/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 重置密码
 *
 * @param id 用户 id
 * @returns 包含新密码的结果
 */
export function resetPassword(id: string | number) {
  return request.put(`user/resetPassword/${id}`) as unknown as Promise<ResponseBody<{ password?: string }>>;
}

/**
 * 更新个人信息
 *
 * @param data 个人信息
 * @returns 更新结果
 */
export function updateInfo(data: Record<string, any>) {
  return request.put('user/updateInfo', data) as unknown as Promise<ResponseBody>;
}

/**
 * 修改密码
 *
 * @param data 密码表单
 * @returns 修改结果
 */
export function changePassword(data: Record<string, any>) {
  return request.put('user/changePassword', data) as unknown as Promise<ResponseBody>;
}
