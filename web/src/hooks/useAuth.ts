import { useModel } from '@umijs/max';

/**
 * 权限判断 Hook：读取当前用户权限节点 rules
 *
 * @returns 包含 hasAuth 判断函数与 rules 列表的对象
 */
export function useAuth() {
  const { initialState } = useModel('@@initialState');
  const rules: string[] = initialState?.currentUser?.rules || [];

  /**
   * 判断是否拥有指定权限节点
   *
   * @param code 权限节点（如 system:user:update）
   * @returns 是否拥有权限
   */
  const hasAuth = (code?: string): boolean => {
    if (!code) return true;
    return rules.includes(code);
  };

  return { rules, hasAuth };
}

export default useAuth;
