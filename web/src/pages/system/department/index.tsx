import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Input, Modal, Space, message } from 'antd';
import React, { useRef, useState } from 'react';
import { destroy, getDeptList } from '@/api/system/department';
import { treeEach } from '@/utils';
import DepartmentForm from './form';

/**
 * 高亮匹配文本
 *
 * @param text 文本内容
 * @param keyword 搜索关键词
 * @returns 带高亮标签的 HTML
 */
function highlightText(text: string, keyword: string): string {
  if (!keyword || !text) return text;
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  return text.replace(regex, '<span style="color:#ff5500">$1</span>');
}

/**
 * 部门管理页：树形表格、搜索高亮、增删改
 *
 * @returns 页面元素
 */
const DepartmentPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const [treeData, setTreeData] = useState<any[]>([]);
  const [expandedRowKeys, setExpandedRowKeys] = useState<any[]>([]);
  const [searchText, setSearchText] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [formRecord, setFormRecord] = useState<any>(null);

  /**
   * 删除部门
   *
   * @param id 部门 id
   * @returns void
   */
  const handleDelete = (id: string | number) => {
    Modal.confirm({
      title: '确认要删除吗?',
      onOk: async () => {
        const res = await destroy(id);
        if (res.code === 1) {
          message.success(res.msg);
          actionRef.current?.reload();
        } else {
          message.error(res.msg);
        }
      },
    });
  };

  const columns: ProColumns<any>[] = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => {
        const html = searchText ? highlightText(record.name || '', searchText) : record.name;
        return <span dangerouslySetInnerHTML={{ __html: html }} />;
      },
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="搜索 名称"
            value={selectedKeys[0] as string}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => {
              confirm();
              setSearchText((selectedKeys[0] as string) || '');
            }}
          />
          <Space>
            <Button
              type="primary"
              size="small"
              onClick={() => {
                confirm();
                setSearchText((selectedKeys[0] as string) || '');
              }}
            >
              搜索
            </Button>
            <Button
              size="small"
              onClick={() => {
                clearFilters?.();
                confirm();
                setSearchText('');
              }}
            >
              重置
            </Button>
          </Space>
        </div>
      ),
      filterIcon: (filtered: boolean) => (
        <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />
      ),
    },
    { title: '排序', dataIndex: 'sort', search: false },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 200,
      render: (_, record) => (
        <Space size={8}>
          <a onClick={() => { setFormRecord({ parent_id: record.id }); setFormOpen(true); }}>添加</a>
          <a onClick={() => { setFormRecord(record); setFormOpen(true); }}>修改</a>
          <a style={{ color: 'red' }} onClick={() => handleDelete(record.id)}>删除</a>
        </Space>
      ),
    },
  ];

  return (
    <>
      <ProTable<any>
        headerTitle="部门管理"
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        search={false}
        pagination={false}
        expandable={{
          expandedRowKeys,
          onExpandedRowsChange: (keys) => setExpandedRowKeys(keys as any[]),
        }}
        request={async () => {
          try {
            const res = await getDeptList();
            if (res?.code === 1) {
              setTreeData(res.data || []);
              // 默认展开全部节点
              const ids: any[] = [];
              treeEach(res.data || [], (item: any) => {
                if (item.id !== undefined) ids.push(item.id);
              });
              setExpandedRowKeys(ids);
              return { data: res.data || [], success: true };
            }
            return { data: [], success: false };
          } catch {
            return { data: [], success: false };
          }
        }}
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setFormRecord({});
              setFormOpen(true);
            }}
          >
            新增
          </Button>,
        ]}
      />
      <DepartmentForm
        open={formOpen}
        record={formRecord}
        treeData={treeData}
        onCancel={() => setFormOpen(false)}
        onSuccess={() => {
          setFormOpen(false);
          actionRef.current?.reload();
        }}
      />
    </>
  );
};

export default DepartmentPage;
