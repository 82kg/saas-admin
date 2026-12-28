/**
 * 权限计算：根据当前登录用户的 rules（权限节点）生成权限布尔映射
 *
 * @param initialState 全局初始状态
 * @returns 权限映射对象
 */
export default function access(initialState: { currentUser?: API.CurrentUser } | undefined) {
  const { currentUser } = initialState ?? {};
  const rules = currentUser?.rules ?? [];
  return {
    // 是否已登录
    isLogin: !!currentUser,
    // 超级管理员
    isAdmin: Number(currentUser?.is_admin) === 1,
    // 是否拥有指定权限节点
    hasAuth: (code?: string) => {
      if (!code) return true;
      return rules.includes(code);
    },
  };
}
