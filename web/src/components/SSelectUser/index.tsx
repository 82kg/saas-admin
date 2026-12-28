import { CloseCircleOutlined, DownOutlined, SearchOutlined } from '@ant-design/icons';
import { Avatar, Button, Col, Input, Modal, Row, Table, Tree, message } from 'antd';
import React, { useEffect, useState } from 'react';
import { getActiveUsers, getUserById } from '@/api/system/user';
import { getDeptList } from '@/api/system/department';

export interface UserRecord {
  id: string | number;
  realname: string;
  department_name?: string;
  avatar?: string;
  [key: string]: any;
}

interface SSelectUserProps {
  /** 选中的用户 id（逗号分隔字符串） */
  value?: string | number;
  onChange?: (value: string) => void;
  /** 是否多选 */
  multiple?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * 用户选择组件：点击输入框弹出用户选择弹窗（含部门树与用户表格）
 *
 * @param props 组件属性
 * @returns 用户选择组件
 */
const SSelectUser: React.FC<SSelectUserProps> = ({
  value,
  onChange,
  multiple = false,
  placeholder = '请选择人员',
  disabled,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [valueText, setValueText] = useState('');
  const [selectedRows, setSelectedRows] = useState<UserRecord[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);

  // 弹窗内数据
  const [deptTree, setDeptTree] = useState<any[]>([]);
  const [deptKey, setDeptKey] = useState<any>(undefined);
  const [keyword, setKeyword] = useState('');
  const [list, setList] = useState<UserRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);

  // 外部值变化时回显用户名
  useEffect(() => {
    if (!value) {
      setValueText('');
      setSelectedRows([]);
      return;
    }
    getUserById(value)
      .then((res) => {
        if (res?.code === 1 && Array.isArray(res.data)) {
          setValueText(res.data.map((item: any) => item.realname).join(','));
          setSelectedRows(res.data);
        }
      })
      .catch(() => {});
  }, [value]);

  /**
   * 加载部门树
   *
   * @returns void
   */
  const loadDeptTree = () => {
    getDeptList()
      .then((res) => {
        if (res?.code === 1) {
          const mapTree = (nodes: any[]): any[] =>
            (nodes || []).map(node => ({
              ...node,
              key: node.id,
              title: node.name,
              children: node.children ? mapTree(node.children) : undefined,
            }));
          setDeptTree(mapTree(res.data || []));
        }
      })
      .catch(() => {});
  };

  /**
   * 加载用户列表
   *
   * @param nextPage 页码
   * @param nextPageSize 每页数量
   * @returns void
   */
  const loadUsers = (nextPage = page, nextPageSize = pageSize) => {
    setLoading(true);
    const params: Record<string, any> = {
      page: nextPage,
      pageSize: nextPageSize,
    };
    if (keyword) params.key = keyword;
    if (deptKey) params.dept_id = deptKey;
    getActiveUsers(params)
      .then((res) => {
        if (res?.code === 1 && res.data) {
          setList(res.data.data || []);
          setTotal(res.data.total || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  /**
   * 打开选择弹窗
   *
   * @returns void
   */
  const openModal = () => {
    if (disabled) return;
    setModalOpen(true);
    setSelectedRowKeys(selectedRows.map(item => item.id));
    loadDeptTree();
    setPage(1);
    loadUsers(1, pageSize);
  };

  /**
   * 确认选择
   *
   * @returns void
   */
  const handleOk = () => {
    if (selectedRows.length === 0) {
      message.error('请选择人员');
      return;
    }
    setValueText(selectedRows.map(item => item.realname).join(','));
    onChange?.(selectedRows.map(item => item.id).join(','));
    setModalOpen(false);
  };

  /**
   * 处理单选（点击行）
   *
   * @param record 用户记录
   * @returns void
   */
  const handleSelectRow = (record: UserRecord) => {
    if (multiple) {
      const exists = selectedRows.some(item => item.id === record.id);
      const nextRows = exists
        ? selectedRows.filter(item => item.id !== record.id)
        : [...selectedRows, record];
      setSelectedRows(nextRows);
      setSelectedRowKeys(nextRows.map(item => item.id));
    } else {
      setSelectedRows([record]);
      setSelectedRowKeys([record.id]);
      setValueText(record.realname);
      onChange?.(String(record.id));
      setModalOpen(false);
    }
  };

  return (
    <div style={{ display: 'inline-flex', width: '100%' }}>
      <Input
        readOnly
        value={valueText}
        placeholder={placeholder}
        disabled={disabled}
        onClick={openModal}
        style={{ cursor: 'pointer' }}
        suffix={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {valueText && (
              <CloseCircleOutlined
                style={{ color: 'rgba(0,0,0,0.25)', cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setValueText('');
                  setSelectedRows([]);
                  onChange?.('');
                }}
              />
            )}
            <DownOutlined style={{ fontSize: 12, color: 'rgba(0,0,0,0.25)' }} />
          </span>
        }
      />
      <Modal
        title="选择人员"
        open={modalOpen}
        width={800}
        destroyOnHidden
        onOk={handleOk}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <div style={{ padding: '8px 0', display: 'flex', gap: 8, alignItems: 'center' }}>
          <span>关键字</span>
          <Input
            allowClear
            placeholder="请输入姓名、拼音搜索"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={() => {
              setPage(1);
              loadUsers(1, pageSize);
            }}
            style={{ width: 220 }}
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={() => {
              setPage(1);
              loadUsers(1, pageSize);
            }}
          />
          <Button
            onClick={() => {
              setKeyword('');
              setDeptKey(undefined);
              setPage(1);
              loadUsers(1, pageSize);
            }}
          >
            重置
          </Button>
        </div>
        <Row style={{ height: 430, overflow: 'hidden' }}>
          <Col span={5} style={{ borderRight: '1px solid #f0f0f0', overflowY: 'auto' }}>
            <Tree
              blockNode
              defaultExpandAll
              treeData={deptTree}
              selectedKeys={deptKey ? [deptKey] : []}
              onSelect={(keys) => {
                const key = keys[0];
                setDeptKey(key);
                setPage(1);
                // 部门变化后使用新的部门条件重新查询
                setTimeout(() => {
                  setLoading(true);
                  const params: Record<string, any> = { page: 1, pageSize };
                  if (keyword) params.key = keyword;
                  if (key) params.dept_id = key;
                  getActiveUsers(params)
                    .then((res) => {
                      if (res?.code === 1 && res.data) {
                        setList(res.data.data || []);
                        setTotal(res.data.total || 0);
                      }
                    })
                    .finally(() => setLoading(false));
                }, 0);
              }}
            />
          </Col>
          <Col span={19} style={{ paddingLeft: 8 }}>
            <Table<UserRecord>
              size="small"
              rowKey="id"
              loading={loading}
              dataSource={list}
              scroll={{ y: 330 }}
              pagination={{
                current: page,
                pageSize,
                total,
                size: 'small',
                showSizeChanger: false,
                onChange: (p, ps) => {
                  setPage(p);
                  setPageSize(ps);
                  loadUsers(p, ps);
                },
              }}
              onRow={(record) => ({
                onClick: () => handleSelectRow(record),
                style: { cursor: 'pointer' },
              })}
              rowSelection={
                multiple
                  ? {
                      selectedRowKeys,
                      onChange: (keys, rows) => {
                        setSelectedRowKeys(keys);
                        setSelectedRows(rows as UserRecord[]);
                      },
                    }
                  : undefined
              }
              columns={[
                {
                  title: '头像',
                  dataIndex: 'avatar',
                  width: 80,
                  render: (value: string, record: UserRecord) =>
                    value ? <Avatar src={value} /> : <Avatar style={{ background: '#1890ff' }}>{record.realname?.slice(0, 1)}</Avatar>,
                },
                { title: '姓名', dataIndex: 'realname' },
                { title: '部门', dataIndex: 'department_name' },
              ]}
            />
          </Col>
        </Row>
      </Modal>
    </div>
  );
};

export default SSelectUser;
