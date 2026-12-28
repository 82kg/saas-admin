import request from '@/utils/request';
import { getRefreshToken } from '@/utils/auth';

/**
 * 获取租户信息（登录页展示名称/Logo）
 *
 * @param code 企业编码
 * @returns 租户名称与 Logo
 */
export function getTenantInfo(code: string) {
  return request.get('tenant/info', { params: { code } }) as unknown as Promise<ResponseBody>;
}

/**
 * 登录
 *
 * @param data 登录表单（tenant_code、username、password）
 * @returns 访问令牌与刷新令牌
 */
export function login(data: Record<string, any>) {
  return request.post('login', data) as unknown as Promise<ResponseBody>;
}

/**
 * 退出登录
 *
 * @returns 退出结果
 */
export function logout() {
  return request.post('logout', { refreshToken: getRefreshToken() }) as unknown as Promise<ResponseBody>;
}

/**
 * 获取当前登录用户信息
 *
 * @returns 用户信息、角色与权限节点
 */
export function getUserInfo() {
  return request.get('getUserInfo') as unknown as Promise<ResponseBody<API.CurrentUser>>;
}

/**
 * 获取当前用户菜单路由
 *
 * @returns 菜单树
 */
export function getRouter() {
  return request.get('getRouter') as unknown as Promise<ResponseBody<API.RouterMenu[]>>;
}
