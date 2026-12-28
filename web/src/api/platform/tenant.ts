import platformRequest from '@/utils/platformRequest';

/**
 * 获取租户列表
 *
 * @param params 分页与搜索参数
 * @returns 平台端分页数据
 */
export function getTenantList(params: Record<string, any>) {
  return platformRequest.get('platform/tenant', { params }) as unknown as Promise<
    ResponseBody<PlatformPageResult>
  >;
}

/**
 * 获取租户详情
 *
 * @param id 租户 id
 * @returns 租户详情
 */
export function getTenantRead(id: string | number) {
  return platformRequest.get(`platform/tenant/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 保存租户（有 id 走 PUT，无 id 走 POST 开通）
 *
 * @param data 租户数据
 * @returns 保存结果
 */
export function saveTenant(data: Record<string, any>) {
  return platformRequest({
    url: data.id ? `platform/tenant/${data.id}` : 'platform/tenant',
    method: data.id ? 'put' : 'post',
    data,
  }) as unknown as Promise<ResponseBody>;
}

/**
 * 删除租户
 *
 * @param id 租户 id
 * @returns 删除结果
 */
export function destroyTenant(id: string | number) {
  return platformRequest.delete(`platform/tenant/${id}`) as unknown as Promise<ResponseBody>;
}

/**
 * 重置租户管理员密码
 *
 * @param id 租户 id
 * @param password 新密码，留空使用默认密码
 * @returns 包含新密码的结果
 */
export function resetTenantPassword(id: string | number, password = '') {
  return platformRequest.post(`platform/tenant/resetPassword/${id}`, { password }) as unknown as Promise<
    ResponseBody<{ password?: string }>
  >;
}
