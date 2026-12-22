<template>
  <div class="flex h-screen w-full items-center justify-center bg-[#f0f2f5]">
    <a-card class="w-[400px]" :bordered="false">
      <div class="mb-2 text-2xl font-semibold">平台管理后台</div>
      <p class="mb-6 text-sm text-gray-500">请输入平台账号密码登录</p>
      <a-form :model="state.form" :rules="state.rules" @finish="submitForm">
        <a-form-item name="username">
          <a-input size="large" allowClear v-model:value="state.form.username" placeholder="请输入平台用户名" />
        </a-form-item>
        <a-form-item name="password">
          <a-input-password size="large" v-model:value="state.form.password" placeholder="请输入密码" />
        </a-form-item>
        <a-button :loading="state.loading" type="primary" size="large" htmlType="submit" class="mb-4 w-full">
          登录
        </a-button>
      </a-form>
    </a-card>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from "vue-router";
import platformRequest from "@/utils/platformRequest";
import { setPlatformAccessToken, setPlatformRefreshToken } from "@/utils/platformAuth";

const { message } = useMessage();
const router = useRouter();

const state = reactive({
  form: {
    username: "",
    password: ""
  },
  rules: {
    username: [{ required: true, message: "请输入平台用户名" }],
    password: [{ required: true, message: "请输入密码" }]
  },
  loading: false
});

/**
 * 提交平台登录
 *
 * @return void
 */
const submitForm = () => {
  state.loading = true;
  platformRequest
    .post("platform/login", state.form)
    .then((res: ResponseBody) => {
      state.loading = false;
      if (res.code == 1 && res.data) {
        setPlatformAccessToken(res.data.access_token);
        setPlatformRefreshToken(res.data.refresh_token);
        router.push({ path: "/platform/tenant" });
      } else {
        message.error(res.msg || "登录失败");
      }
    })
    .catch(() => {
      state.loading = false;
    });
};
</script>
