import { PlusOutlined, EditOutlined, DeleteOutlined, PlusSquareOutlined, DownSquareOutlined, UpSquareOutlined, MenuOutlined, SearchOutlined } from '@ant-design/icons';
import { ActionType, ProColumns, ProTable } from '@ant-design/pro-components';
import { Button, Input, Modal, Space, Tooltip, message } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import Sortable from 'sortablejs';
import { destroy, getMenuList, updateSort } from '@/api/system/menu';
import SIcon from '@/components/SIcon';
import DictLabel from '@/components/DictLabel';
import { treeEach } from '@/utils';
import MenuForm from './form';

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
 * 菜单管理页：树形表格、同级拖拽排序、关键字过滤高亮
 *
 * @returns 页面元素
 */
const MenuPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const [dataSource, setDataSource] = useState<any[]>([]);
  const [treeData, setTreeData] = useState<any[]>([]);
  const [expandedRowKeys, setExpandedRowKeys] = useState<any[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [formRecord, setFormRecord] = useState<any>(null);
  const [searchText, setSearchText] = useState('');
  const tbodyRef = useRef<HTMLElement | null>(null);
  const sortableRef = useRef<Sortable | null>(null);

  /**
   * 构建虚拟根节点（顶级菜单）供表单父级选择
   *
   * @param data 菜单树
   * @returns 带虚拟根节点的树
   */
  const buildTreeData = (data: any[]) => {
    const root = {
      id: 0,
      value: 0,
      pid: 0,
      title: '顶级菜单',
      children: data,
    };
    return [root];
  };

  /**
   * 绑定表格同级拖拽排序
   *
   * @returns void
   */
  const initDrag = () => {
    const tbody = document.querySelector('.menu-table .ant-table-tbody') as HTMLElement | null;
    if (!tbody) return;
    sortableRef.current?.destroy();
    sortableRef.current = Sortable.create(tbody, {
      draggable: 'tr.ant-table-row',
      handle: '.move-icon',
      animation: 300,
      onEnd: async (evt) => {
        const { oldIndex, newIndex } = evt;
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
        // 仅处理同一层级兄弟节点的排序
        const rows = Array.from(tbody.querySelectorAll('tr.ant-table-row'));
        const draggedRow = rows[oldIndex] as HTMLElement | undefined;
        const targetRow = rows[newIndex] as HTMLElement | undefined;
        const draggedKey = draggedRow?.dataset.rowKey;
        const targetKey = targetRow?.dataset.rowKey;
        if (!draggedKey || !targetKey) return;
        const updates: Array<{ id: any; sort: number }> = [];
        const newList = [...dataSource];
        // 通过递归查找同层兄弟节点并调整 sort
        const rearrange = (nodes: any[]): any[] => {
          const idx = nodes.findIndex(n => String(n.id) === String(draggedKey));
          if (idx > -1) {
            const targetIdx = nodes.findIndex(n => String(n.id) === String(targetKey));
            if (targetIdx > -1) {
              const copy = [...nodes];
              const [moved] = copy.splice(idx, 1);
              copy.splice(targetIdx, 0, moved);
              copy.forEach((node, index) => {
                node.sort = index + 1;
                updates.push({ id: node.id, sort: node.sort });
              });
              return copy;
            }
          }
          return nodes.map(node =>
            node.children?.length ? { ...node, children: rearrange(node.children) } : node,
          );
        };
        const next = rearrange(newList);
        setDataSource(next);
        setTreeData(buildTreeData(next));
        if (updates.length > 0) {
          try {
            const res = await updateSort(updates);
            if (res.code === 1) message.success('排序更新成功');
            else message.error(res.msg || '排序更新失败');
          } catch {
            message.error('排序更新失败');
          }
        }
      },
    });
  };

  // 卸载时销毁拖拽实例
  useEffect(() => {
    return () => {
      sortableRef.current?.destroy();
    };
  }, []);

  /**
   * 删除菜单
   *
   * @param id 菜单 id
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
   * 展开全部
   *
   * @returns void
   */
  const expandAll = () => {
    const ids: any[] = [];
    treeEach(dataSource, (item: any) => {
      if (item.id !== undefined) ids.push(item.id);
    });
    setExpandedRowKeys(ids);
  };

  /**
   * 折叠全部
   *
   * @returns void
   */
  const collapseAll = () => setExpandedRowKeys([]);

  const columns: ProColumns<any>[] = [
    {
      title: '菜单名称',
      dataIndex: 'title',
      key: 'title',
      render: (_, record) => {
        const html = searchText ? highlightText(record.title || '', searchText) : record.title;
        return <span dangerouslySetInnerHTML={{ __html: html }} />;
      },
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="搜索 菜单名称"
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
    {
      title: '图标',
      dataIndex: 'icon',
      search: false,
      render: (_, record) => <SIcon type={record.icon || 'appstore-outlined'} />,
    },
    { title: '路由地址', dataIndex: 'path', search: false },
    { title: '路由组件', dataIndex: 'component', search: false },
    {
      title: '菜单类型',
      dataIndex: 'type_text',
      search: false,
      render: (_, record) => <DictLabel dict={record.type_text} />,
    },
    { title: '权限节点', dataIndex: 'rules', search: false },
    {
      title: '菜单状态',
      dataIndex: 'status',
      search: false,
      render: (_, record) =>
        record.status === '隐藏' ? <span style={{ color: 'red' }}>{record.status}</span> : record.status,
    },
    { title: '排序', dataIndex: 'sort', search: false, width: 80 },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 220,
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="按住拖动排序">
            <MenuOutlined className="move-icon" style={{ cursor: 'move', color: '#1677ff', fontSize: 16 }} />
          </Tooltip>
          <Tooltip title="新增子级">
            <a onClick={() => { setFormRecord({ pid: record.id }); setFormOpen(true); }}>
              <PlusSquareOutlined />
            </a>
          </Tooltip>
          <Tooltip title="编辑">
            <a onClick={() => { setFormRecord(record); setFormOpen(true); }}>
              <EditOutlined />
            </a>
          </Tooltip>
          <Tooltip title="删除">
            <a onClick={() => handleDelete(record.id)} style={{ color: 'red' }}>
              <DeleteOutlined />
            </a>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <>
      <ProTable<any>
        className="menu-table"
        headerTitle="菜单管理"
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
            const res = await getMenuList();
            if (res?.code === 1) {
              // 过滤与搜索高亮在客户端完成，这里保存完整树
              setDataSource(res.data || []);
              setTreeData(buildTreeData(res.data || []));
              setTimeout(initDrag, 100);
              return { data: res.data || [], success: true };
            }
            return { data: [], success: false };
          } catch {
            return { data: [], success: false };
          }
        }}
        toolBarRender={() => [
          <Button key="add" type="primary" icon={<PlusOutlined />} onClick={() => { setFormRecord({}); setFormOpen(true); }}>
            新增
          </Button>,
          <Button key="expand" icon={<DownSquareOutlined />} onClick={expandAll}>
            展开
          </Button>,
          <Button key="collapse" icon={<UpSquareOutlined />} onClick={collapseAll}>
            折叠
          </Button>,
        ]}
      />
      <MenuForm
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

export default MenuPage;
