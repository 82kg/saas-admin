import { PlusOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Modal, message } from 'antd';
import { history } from '@umijs/max';
import React, { useRef, useState } from 'react';
import { destroy, getList, preview } from '@/api/system/generator';
import { createTableRequest } from '@/utils/table';
import DataTableModal from './components/DataTable';
import CodePreview from './components/CodePreview';
import useGenerator from './useGenerator';

/**
 * 代码生成器列表页
 *
 * @returns 页面元素
 */
const GeneratorPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const { generatorCode } = useGenerator();
  const [importOpen, setImportOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewCode, setPreviewCode] = useState<any[]>([]);

  /**
   * 删除生成记录
   *
   * @param id 记录 id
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

  /**
   * 预览生成代码
   *
   * @param id 记录 id
   * @returns Promise<void>
   */
  const handlePreview = async (id: string | number) => {
    const hide = message.loading('加载中...', 0);
    try {
      const res = await preview(id);
      hide();
      if (res.code === 1) {
        setPreviewCode(res.data || []);
        setPreviewOpen(true);
      } else {
        message.error(res.msg);
      }
    } catch {
      hide();
    }
  };

  const columns: ProColumns<any>[] = [
    { title: '表名称', dataIndex: 'table_name', search: false },
    { title: '表描述', dataIndex: 'table_comment', search: false },
    { title: '创建时间', dataIndex: 'create_time', search: false },
    { title: '更新时间', dataIndex: 'update_time', search: false },
    { title: '表名称', dataIndex: 'table_name', hideInTable: true },
    { title: '表描述', dataIndex: 'table_comment', hideInTable: true },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 260,
      render: (_, record) => [
        <a key="preview" onClick={() => handlePreview(record.id)}>
          预览
        </a>,
        <a key="config" onClick={() => history.push(`/platform/generator/${record.id}`)}>
          配置
        </a>,
        <a key="generate" onClick={() => generatorCode(record.id)}>
          生成代码
        </a>,
        <a key="delete" style={{ color: 'red' }} onClick={() => handleDelete(record.id)}>
          删除
        </a>,
      ],
    },
  ];

  return (
    <>
      <ProTable<any>
        headerTitle="代码生成器"
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        search={{ labelWidth: 'auto' }}
        pagination={{ defaultPageSize: 15, showSizeChanger: true }}
        request={createTableRequest(getList)}
        toolBarRender={() => [
          <Button key="import" type="primary" icon={<PlusOutlined />} onClick={() => setImportOpen(true)}>
            导入数据表
          </Button>,
        ]}
      />
      <DataTableModal
        open={importOpen}
        onCancel={() => setImportOpen(false)}
        onSuccess={() => actionRef.current?.reload()}
      />
      <CodePreview open={previewOpen} code={previewCode} onClose={() => setPreviewOpen(false)} />
    </>
  );
};

export default GeneratorPage;
