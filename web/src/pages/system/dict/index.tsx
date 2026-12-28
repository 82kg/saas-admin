import {
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  FormOutlined,
  MenuOutlined,
  PlusOutlined,
  StopOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { Button, Divider, Input, List, Modal, Table, Tag, Tooltip, message } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import Sortable from 'sortablejs';
import {
  changeStatus,
  destroy,
  getDictList,
  updateCache,
  updateSort,
} from '@/api/system/dict';
import DictForm from './form';

const DICT_TYPE_KEY = 'dict_type';

/**
 * 字典管理页：左侧字典分类列表 + 右侧字典项表格（支持拖拽排序）
 *
 * @returns 页面元素
 */
const DictPage: React.FC = () => {
  const [dictTypes, setDictTypes] = useState<API.DictItem[]>([]);
  const [currentType, setCurrentType] = useState<API.DictItem | null>(null);
  const [searchText, setSearchText] = useState('');
  const [items, setItems] = useState<API.DictItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formRecord, setFormRecord] = useState<any>(null);
  const tbodyRef = useRef<HTMLElement | null>(null);
  const sortableRef = useRef<Sortable | null>(null);
  const requestIdRef = useRef(0);

  /**
   * 加载字典分类列表
   *
   * @param init 是否初始化选中第一个分类
   * @returns Promise<void>
   */
  const loadDictTypes = async (init = false) => {
    setSpinning(true);
    try {
      const res = await getDictList({ type: DICT_TYPE_KEY });
      if (res?.code === 1) {
        const list = res.data || [];
        setDictTypes(list);
        if (init) setCurrentType(list[0] || null);
      }
    } finally {
      setSpinning(false);
    }
  };

  /**
   * 加载当前分类的字典项并绑定拖拽排序
   *
   * @param type 字典类型值
   * @returns Promise<void>
   */
  const loadItems = async (type: string) => {
    const requestId = ++requestIdRef.current;
    destroyDrag();
    setLoading(true);
    setItems([]);
    try {
      const res = await getDictList({ type });
      if (requestId !== requestIdRef.current) return;
      setItems(res?.code === 1 ? res.data || [] : []);
      setTimeout(() => {
        if (requestId === requestIdRef.current) initDrag();
      }, 50);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  };

  /**
   * 销毁拖拽实例
   *
   * @returns void
   */
  const destroyDrag = () => {
    sortableRef.current?.destroy();
    sortableRef.current = null;
  };

  /**
   * 初始化拖拽排序
   *
   * @returns void
   */
  const initDrag = () => {
    const tbody = document.querySelector('.dict-table .ant-table-tbody') as HTMLElement | null;
    if (!tbody) return;
    destroyDrag();
    sortableRef.current = Sortable.create(tbody, {
      handle: '.move-icon',
      draggable: '.ant-table-row',
      animation: 300,
      onEnd: async (evt) => {
        const { oldIndex, newIndex } = evt;
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
        const ordered = [...items];
        const [moved] = ordered.splice(oldIndex, 1);
        if (!moved) return;
        ordered.splice(newIndex, 0, moved);
        ordered.forEach((item, index) => {
          item.sort = index + 1;
        });
        setItems(ordered);
        try {
          const res = await updateSort(ordered.map(item => ({ id: item.id, sort: item.sort })));
          if (res.code === 1) message.success('排序更新成功');
          else message.error(res.msg || '排序更新失败');
        } catch {
          message.error('排序更新失败');
        }
      },
    });
  };

  // 首次加载分类
  useEffect(() => {
    loadDictTypes(true);
    return () => destroyDrag();
  }, []);

  // 当前分类变化时加载字典项
  useEffect(() => {
    if (currentType?.value) {
      loadItems(currentType.value);
    }
  }, [currentType?.value]);

  /**
   * 刷新数据（保存成功后调用）
   *
   * @param model 保存的表单数据
   * @returns Promise<void>
   */
  const refresh = async (model: Record<string, any>) => {
    if (model?.type == DICT_TYPE_KEY) {
      await loadDictTypes();
      if (model.id) {
        // 编辑分类后保持当前选中
        setCurrentType(prev => prev);
      } else {
        // 新增分类后选中最新的分类
        const res = await getDictList({ type: DICT_TYPE_KEY });
        const list = res?.code === 1 ? res.data || [] : [];
        setDictTypes(list);
        setCurrentType(list[list.length - 1] || null);
      }
    } else if (currentType?.value) {
      await loadItems(currentType.value);
    }
  };

  /**
   * 删除字典
   *
   * @param data 字典项
   * @returns void
   */
  const handleDelete = (data: API.DictItem) => {
    const isDictType = data.type === DICT_TYPE_KEY;
    const isActiveKey = currentType?.id === data.id;
    Modal.confirm({
      title: '提示',
      content: `确定要删除「${data.name}」字典吗?`,
      centered: true,
      onOk: async () => {
        const res = await destroy(data.id);
        if (res.code === 1) {
          message.success(res.msg);
          if (isDictType) {
            await loadDictTypes();
            if (isActiveKey) setCurrentType(null);
          } else if (currentType?.value) {
            await loadItems(currentType.value);
          }
        } else {
          message.error(res.msg);
        }
      },
    });
  };

  /**
   * 启用/禁用字典
   *
   * @param data 字典项
   * @returns void
   */
  const handleChangeStatus = (data: API.DictItem) => {
    const isDictType = data.type === DICT_TYPE_KEY;
    const actionText = data.status == 2 ? '启用' : '禁用';
    Modal.confirm({
      title: '提示',
      content: `确定要${actionText}「${data.name}」字典吗?`,
      centered: true,
      onOk: async () => {
        const res = await changeStatus(data.id);
        if (res.code === 1) {
          message.success(res.msg);
          if (isDictType) {
            await loadDictTypes();
          } else if (currentType?.value) {
            await loadItems(currentType.value);
          }
        } else {
          message.error(res.msg);
        }
      },
    });
  };

  /**
   * 手动更新字典缓存
   *
   * @returns void
   */
  const handleUpdateCache = async () => {
    const hide = message.loading('缓存更新中...', 0);
    try {
      const res = await updateCache();
      if (res.code === 1) message.success(res.msg);
      else message.error(res.msg);
    } finally {
      hide();
    }
  };

  // 左侧搜索过滤
  const filteredTypes = dictTypes.filter(
    item => !searchText || item.name.indexOf(searchText) !== -1,
  );

  return (
    <div style={{ display: 'flex', background: '#fff', borderRadius: 8, minHeight: 'calc(100vh - 140px)' }}>
      {/* 左侧分类面板 */}
      <div
        style={{
          width: 300,
          flexShrink: 0,
          borderRight: '1px solid #f0f0f0',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ padding: 12 }}>
          <Input.Search
            allowClear
            placeholder="请输入字典名称搜索"
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
          <List
            size="small"
            loading={spinning}
            dataSource={filteredTypes}
            renderItem={(item) => (
              <List.Item
                onClick={() => setCurrentType(item)}
                style={{
                  cursor: 'pointer',
                  padding: '8px 12px',
                  background: currentType?.id === item.id ? '#e6f4ff' : undefined,
                  borderRadius: 4,
                }}
                actions={[
                  <Tooltip key="edit" title="编辑">
                    <EditOutlined
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormRecord(item);
                        setFormOpen(true);
                      }}
                    />
                  </Tooltip>,
                  <Tooltip key="status" title={item.status == 2 ? '启用' : '禁用'}>
                    {item.status == 2 ? (
                      <CheckCircleOutlined
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChangeStatus(item);
                        }}
                      />
                    ) : (
                      <StopOutlined
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChangeStatus(item);
                        }}
                      />
                    )}
                  </Tooltip>,
                  <Tooltip key="delete" title="删除">
                    <DeleteOutlined
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item);
                      }}
                    />
                  </Tooltip>,
                ]}
              >
                <div style={{ width: '100%' }}>
                  <div>
                    {item.name}
                    {item.status == 2 && (
                      <span style={{ color: '#f62d51', fontSize: 12, marginLeft: 4 }}>(已禁用)</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: '#999' }}>{item.value}</div>
                </div>
              </List.Item>
            )}
          />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            padding: 12,
            borderTop: '1px solid #f0f0f0',
          }}
        >
          <Button icon={<SyncOutlined />} onClick={handleUpdateCache}>
            更新缓存
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setFormRecord({ type: DICT_TYPE_KEY });
              setFormOpen(true);
            }}
          >
            添加字典
          </Button>
        </div>
      </div>

      {/* 右侧字典项面板 */}
      <div style={{ flex: 1, padding: 16, overflow: 'hidden' }}>
        {currentType && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 500 }}>
              {currentType.name}
              <Tag color="purple" style={{ marginLeft: 10 }}>
                {currentType.value}
              </Tag>
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setFormRecord({ type: currentType.value });
                setFormOpen(true);
              }}
            >
              添加
            </Button>
          </div>
        )}
        <Divider style={{ margin: '12px 0' }} />
        <Table<API.DictItem>
          className="dict-table"
          rowKey="id"
          size="middle"
          loading={loading}
          dataSource={items}
          pagination={false}
          tableLayout="fixed"
          columns={[
            { title: 'ID', dataIndex: 'id', width: 60 },
            { title: '字典名称', dataIndex: 'name', width: 120 },
            { title: '字典类型', dataIndex: 'type' },
            {
              title: '字典值',
              dataIndex: 'value',
              width: 80,
              render: (text: string) => <a>{text}</a>,
            },
            {
              title: '状态',
              dataIndex: 'status',
              width: 100,
              render: (_: any, record) =>
                record.status == 1 ? <Tag color="success">启用</Tag> : <Tag color="error">禁用</Tag>,
            },
            { title: '备注', dataIndex: 'note', ellipsis: true },
            {
              title: '操作',
              dataIndex: 'action',
              width: 160,
              render: (_: any, record) => (
                <>
                  <Tooltip title="编辑">
                    <FormOutlined
                      style={{ color: '#1677ff', cursor: 'pointer' }}
                      onClick={() => {
                        setFormRecord(record);
                        setFormOpen(true);
                      }}
                    />
                  </Tooltip>
                  <Divider type="vertical" />
                  <Tooltip title={record.status == 2 ? '启用' : '禁用'}>
                    {record.status == 2 ? (
                      <CheckCircleOutlined
                        style={{ color: '#1677ff', cursor: 'pointer' }}
                        onClick={() => handleChangeStatus(record)}
                      />
                    ) : (
                      <StopOutlined
                        style={{ color: '#1677ff', cursor: 'pointer' }}
                        onClick={() => handleChangeStatus(record)}
                      />
                    )}
                  </Tooltip>
                  <Divider type="vertical" />
                  <Tooltip title="删除">
                    <DeleteOutlined
                      style={{ color: '#1677ff', cursor: 'pointer' }}
                      onClick={() => handleDelete(record)}
                    />
                  </Tooltip>
                  <Divider type="vertical" />
                  <Tooltip title="按住拖动排序">
                    <MenuOutlined className="move-icon" style={{ color: '#1677ff', cursor: 'move' }} />
                  </Tooltip>
                </>
              ),
            },
          ]}
        />
      </div>

      <DictForm
        open={formOpen}
        record={formRecord}
        onCancel={() => setFormOpen(false)}
        onSuccess={(model) => {
          setFormOpen(false);
          refresh(model);
        }}
      />
    </div>
  );
};

export default DictPage;
