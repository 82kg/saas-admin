import platformRequest from "@/utils/platformRequest";

/**
 * 获取租户列表
 * @param params 分页与搜索参数
 */
export function getTenantList(params: Recordable) {
  return platformRequest.get("platform/tenant", { params });
}

/**
 * 获取租户详情
 * @param id 租户id
 */
export function getTenantRead(id: string | number) {
  return platformRequest.get(`platform/tenant/${id}`);
}

/**
 * 保存租户（有 id 走 PUT，无 id 走 POST 开通）
 * @param data 租户数据
 */
export function saveTenant(data: Recordable) {
  return platformRequest({
    url: data.id ? `platform/tenant/${data.id}` : "platform/tenant",
    method: data.id ? "put" : "post",
    data: data
  });
}

/**
 * 删除租户
 * @param id 租户id
 */
export function destroyTenant(id: string | number) {
  return platformRequest.delete(`platform/tenant/${id}`);
}

/**
 * 重置租户管理员密码
 * @param id 租户id
 * @param password 新密码
 */
export function resetTenantPassword(id: string | number, password = "") {
  return platformRequest.post(`platform/tenant/resetPassword/${id}`, { password });
}
