<template>
  <a-layout class="platform-layout">
    <a-layout-sider theme="dark" :width="200">
      <div class="platform-logo">平台管理后台</div>
      <a-menu
        theme="dark"
        mode="inline"
        :selectedKeys="selectedKeys"
        @click="onMenuClick"
      >
        <a-menu-item key="/platform/tenant">
          <s-icon type="apartment-outlined" />
          <span>租户管理</span>
        </a-menu-item>
        <a-menu-item key="/platform/generator">
          <s-icon type="snippets-outlined" />
          <span>代码生成器</span>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <a-layout-header class="platform-header">
        <div class="platform-header-title">{{ currentTitle }}</div>
        <a-button type="link" @click="onLogout">退出登录</a-button>
      </a-layout-header>
      <a-layout-content class="platform-content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>
<script setup lang="ts">
import { useRouter, useRoute } from "vue-router";
import platformRequest from "@/utils/platformRequest";
import { getPlatformRefreshToken, clearPlatformToken } from "@/utils/platformAuth";

const router = useRouter();
const route = useRoute();

const selectedKeys = computed(() => {
  // 生成器编辑页 /platform/generator/:id 也高亮生成器菜单
  return [route.path.startsWith("/platform/generator") ? "/platform/generator" : route.path];
});

const currentTitle = computed(() => (route.meta.title as string) || "");

/**
 * 点击侧边菜单跳转
 *
 * @param info 菜单点击信息
 * @return void
 */
const onMenuClick = (info: { key: string | number }) => {
  router.push({ path: String(info.key) });
};

/**
 * 退出平台登录
 *
 * @return void
 */
const onLogout = async () => {
  try {
    await platformRequest.post("platform/logout", {
      refreshToken: getPlatformRefreshToken()
    });
  } catch {
    // 忽略退出接口异常，直接清理本地令牌
  } finally {
    clearPlatformToken();
    router.push("/platform/login");
  }
};
</script>
<style scoped lang="less">
.platform-layout {
  min-height: 100vh;
}
.platform-logo {
  height: 48px;
  line-height: 48px;
  text-align: center;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
}
.platform-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}
.platform-header-title {
  font-size: 16px;
  font-weight: 500;
}
.platform-content {
  padding: 16px;
  background: #f5f5f5;
}
</style>
