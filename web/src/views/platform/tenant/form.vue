<template>
  <s-modal-form v-bind="getBindValue">
    <s-input label="租户编码" name="code" v-model="form.code" placeholder="字母、数字、下划线" />
    <s-input label="租户名称" name="name" v-model="form.name" placeholder="请输入租户名称" />
    <s-input label="联系人" name="contact_name" v-model="form.contact_name" placeholder="请输入联系人" />
    <s-input label="联系电话" name="contact_phone" v-model="form.contact_phone" placeholder="请输入联系电话" />
    <s-select
      label="状态"
      name="status"
      v-model="form.status"
      placeholder="请选择状态"
      :options="[
        { value: 1, label: '启用' },
        { value: 2, label: '停用' }
      ]"
    />
    <s-input-number
      label="用户上限"
      name="max_user"
      v-model="form.max_user"
      placeholder="0 为不限"
      :min="0"
    />
    <s-textarea label="备注" name="remark" v-model="form.remark" placeholder="请输入备注" />
  </s-modal-form>
</template>
<script lang="ts" setup>
import { saveTenant, getTenantRead } from "@/api/platform/tenant";

const form = reactive({
  id: undefined,
  code: "",
  name: "",
  contact_name: "",
  contact_phone: "",
  status: 1,
  max_user: 0,
  remark: ""
});

const rules = reactive({
  code: [{ required: true, message: "请输入租户编码" }],
  name: [{ required: true, message: "请输入租户名称" }]
});

const getBindValue = computed(() => {
  return {
    width: 540,
    title: "租户",
    model: form,
    saveApi: saveTenant,
    readApi: getTenantRead,
    rules: rules
  };
});
</script>
