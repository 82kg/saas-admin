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
    <a-form-item label="到期时间" name="expire_time" extra="留空表示永久有效">
      <a-date-picker
        class="w-full"
        v-model:value="form.expire_time"
        value-format="YYYY-MM-DD"
        placeholder="请选择到期时间（留空为永久）"
      />
    </a-form-item>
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
import dayjs from "dayjs";
import { saveTenant, getTenantRead } from "@/api/platform/tenant";

const form = reactive({
  id: undefined,
  code: "",
  name: "",
  contact_name: "",
  contact_phone: "",
  status: 1,
  expire_time: undefined as string | undefined,
  max_user: 0,
  remark: ""
});

const rules = reactive({
  code: [{ required: true, message: "请输入租户编码" }],
  name: [{ required: true, message: "请输入租户名称" }]
});

/**
 * 提交前把到期日期字符串转换为后端需要的秒级时间戳（留空则恢复为 0 表示永久）
 *
 * @param data 表单数据
 * @returns void
 */
const beforeSubmit = (data: Recordable) => {
  // 日期表单为 YYYY-MM-DD，按本地时区解析后转为秒级时间戳；空值还原为 0 表示永久
  data.expire_time = data.expire_time ? dayjs(data.expire_time).unix() : 0;
};

/**
 * 回填时将后端时间戳转换为 YYYY-MM-DD 字符串，0 表示永久留空
 *
 * @param data 详情数据
 * @returns 转换后的表单数据
 */
const beforeSetFormValue = (data: Recordable) => {
  const next = { ...data };
  next.expire_time = next.expire_time
    ? dayjs(Number(next.expire_time) * 1000).format("YYYY-MM-DD")
    : undefined;
  return next;
};

const getBindValue = computed(() => {
  return {
    width: 540,
    title: "租户",
    model: form,
    saveApi: saveTenant,
    readApi: getTenantRead,
    rules: rules,
    beforeSubmit: beforeSubmit,
    beforeSetFormValue: beforeSetFormValue
  };
});
</script>
