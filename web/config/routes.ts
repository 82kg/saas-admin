/**
 * 前端静态路由配置
 *
 * 说明：租户后台的业务菜单由后端 /getRouter 动态下发，在运行时通过
 * patchClientRoutes 注入到 layout 容器下；这里仅声明无需动态菜单的页面。
 */
export default [
  {
    path: '/login',
    layout: false,
    component: './user/login',
  },
  {
    path: '/platform/login',
    layout: false,
    component: './platform/login',
  },
  {
    path: '/platform',
    layout: false,
    component: './platform/layout',
    routes: [
      { path: '/platform', redirect: '/platform/tenant' },
      { path: '/platform/tenant', component: './platform/tenant' },
      { path: '/platform/generator', component: './system/generator' },
      { path: '/platform/generator/:id', component: './system/generator/edit' },
    ],
  },
  {
    path: '/home',
    component: './home',
  },
  {
    path: '/account/center',
    component: './account/center',
  },
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/*',
    layout: false,
    component: './exception/404',
  },
];
