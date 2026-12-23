<template>
  <page-view>
    <s-table @register="register">
      <template #toolbar>
        <s-button type="primary" icon="plus-outlined" @click="openModal(true, {})">开通租户</s-button>
      </template>
      <template #bodyCell="{ column, record }">
        <template v-if="column?.dataIndex === 'status'">
          <a-tag :color="record.status == 1 ? 'green' : 'red'">
            {{ record.status == 1 ? "启用" : "停用" }}
          </a-tag>
        </template>
        <template v-if="column?.dataIndex === 'expire_time'">
          {{ record.expire_text || (record.expire_time ? record.expire_time : "永久") }}
        </template>
        <template v-if="column?.dataIndex === 'action'">
          <a @click="openModal(true, record.id)">修改</a>
          <a-divider type="vertical" />
          <s-confirm-button label="重置密码" title="确认重置租户管理员密码吗?" @confirm="handleResetPwd(record.id)" />
          <a-divider type="vertical" />
          <s-confirm-button label="删除" title="确认要删除吗?" @confirm="handleDelete(record.id)" />
        </template>
      </template>
    </s-table>
    <tenant-form @register="registerModal" @save-success="search" />
  </page-view>
</template>
<script setup lang="ts">
import { useTable } from "@/components/Table";
import { useModal } from "@/components/Modal";
import { getTenantList, destroyTenant, resetTenantPassword } from "@/api/platform/tenant";
import tenantForm from "./form.vue";

const searchForm = ref([
  {
    title: "关键词",
    dataIndex: "keyword",
    props: {
      placeholder: "请输入租户名称或编码搜索"
    }
  }
]);

const columns = [
  { title: "ID", dataIndex: "id" },
  { title: "租户编码", dataIndex: "code" },
  { title: "租户名称", dataIndex: "name" },
  { title: "状态", dataIndex: "status" },
  { title: "到期时间", dataIndex: "expire_time" },
  { title: "联系人", dataIndex: "contact_name" },
  { title: "操作", dataIndex: "action" }
];

const [register, { search, handleDelete }] = useTable({
  columns,
  searchForm,
  listApi: getTenantList,
  deleteApi: destroyTenant
});

const [registerModal, { openModal }] = useModal();

/**
 * 重置租户管理员密码
 *
 * @param id 租户id
 * @return void
 */
const handleResetPwd = (id: string | number) => {
  const { message } = useMessage();
  resetTenantPassword(id).then((res: ResponseBody) => {
    if (res.code == 1) {
      message.success(`密码已重置为：${res.data?.password || ""}`);
    }
  });
};
</script>
