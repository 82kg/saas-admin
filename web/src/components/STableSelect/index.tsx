import { CloseCircleOutlined, DownOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Input, Popover, Table, Tag } from 'antd';
import React, { useEffect, useState } from 'react';
import { normalizeQueryParams } from '@/utils/table';

interface STableSelectProps {
  /** 选中值（单选为 id，多选为逗号分隔字符串） */
  value?: string | number;
  onChange?: (value: any) => void;
  /** 列表接口函数或接口路径字符串 */
  api: ((params: Record<string, any>) => Promise<any>) | string;
  /** 表格列配置 */
  columns: any[];
  /** 显示字段 */
  labelField?: string;
  /** 值字段 */
  valueField?: string;
  /** 是否多选 */
  multiple?: boolean;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  /** 额外查询参数 */
  queryParam?: Record<string, any>;
  /** 选中行数据（用于回显标签） */
  rows?: any;
  onUpdateRows?: (rows: any) => void;
  width?: number;
  /** 表格行点击或其他 */
  style?: React.CSSProperties;
}

/**
 * 表格选择器组件：点击输入框弹出带搜索和分页的表格，选择后回显标签
 *
 * @param props 组件属性
 * @returns 表格选择器元素
 */
const STableSelect: React.FC<STableSelectProps> = ({
  value,
  onChange,
  api,
  columns,
  labelField = 'name',
  valueField = 'id',
  multiple = false,
  placeholder = '请选择',
  allowClear = true,
  disabled,
  queryParam = {},
  rows,
  onUpdateRows,
  width = 600,
  style,
}) => {
  const [visible, setVisible] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);

  const requestFn = async (params: Record<string, any>) => {
    if (typeof api === 'string') {
      const request = (await import('@/utils/request')).default;
      return request.get(api, { params });
    }
    return api(params);
  };

  /**
   * 加载表格数据
   *
   * @param nextPage 页码
   * @param nextPageSize 每页数量
   * @returns void
   */
  const loadData = (nextPage = page, nextPageSize = pageSize) => {
    setLoading(true);
    const params = normalizeQueryParams({
      current: nextPage,
      pageSize: nextPageSize,
      key: searchValue,
      ...queryParam,
    });
    requestFn(params)
      .then((res) => {
        if (res?.code === 1 && res.data) {
          setList(res.data.data || []);
          setTotal(res.data.total || 0);
        } else if (Array.isArray(res?.data)) {
          setList(res.data);
          setTotal(res.data.length);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  // 外部值清空时同步
  useEffect(() => {
    if (!value) {
      setSelectedRows([]);
      setSelectedRowKeys([]);
    }
  }, [value]);

  // 外部 rows 回显
  useEffect(() => {
    if (!rows) return;
    const rowList = Array.isArray(rows) ? rows : [rows];
    if (rowList.length > 0 && rowList[0]) {
      setSelectedRows(rowList);
      setSelectedRowKeys(rowList.map(item => item[valueField]));
    }
  }, [rows]);

  /**
   * 触发值变更
   *
   * @param nextRows 选中行
   * @returns void
   */
  const emitValue = (nextRows: any[]) => {
    const nextValue = multiple
      ? nextRows.map(item => item[valueField]).join(',')
      : nextRows[0]?.[valueField] ?? '';
    onChange?.(nextValue);
    onUpdateRows?.(multiple ? nextRows : nextRows[0]);
  };

  /**
   * 处理行选中（单选/多选）
   *
   * @param record 行数据
   * @returns void
   */
  const handleSelectRow = (record: any) => {
    if (disabled) return;
    if (multiple) {
      const exists = selectedRows.some(item => item[valueField] === record[valueField]);
      const nextRows = exists
        ? selectedRows.filter(item => item[valueField] !== record[valueField])
        : [...selectedRows, record];
      setSelectedRows(nextRows);
      setSelectedRowKeys(nextRows.map(item => item[valueField]));
      emitValue(nextRows);
    } else {
      setSelectedRows([record]);
      setSelectedRowKeys([record[valueField]]);
      emitValue([record]);
      setVisible(false);
    }
  };

  /**
   * 移除多选标签
   *
   * @param record 行数据
   * @returns void
   */
  const handleRemove = (record: any) => {
    const nextRows = selectedRows.filter(item => item[valueField] !== record[valueField]);
    setSelectedRows(nextRows);
    setSelectedRowKeys(nextRows.map(item => item[valueField]));
    emitValue(nextRows);
  };

  /**
   * 清空选择
   *
   * @returns void
   */
  const handleClear = () => {
    setSelectedRows([]);
    setSelectedRowKeys([]);
    onChange?.('');
    onUpdateRows?.(multiple ? [] : undefined);
  };

  // 弹出层内容
  const content = (
    <div style={{ width }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <Input.Search
          allowClear
          style={{ width: 220 }}
          placeholder="请输入关键词搜索"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onSearch={() => {
            setPage(1);
            loadData(1, pageSize);
          }}
        />
        <Button
          icon={<ReloadOutlined />}
          onClick={() => {
            setSearchValue('');
            setPage(1);
            loadData(1, pageSize);
          }}
        />
      </div>
      <Table
        size="small"
        rowKey={valueField}
        loading={loading}
        columns={columns}
        dataSource={list}
        scroll={{ x: width, y: 300 }}
        pagination={{
          current: page,
          pageSize,
          total,
          size: 'small',
          showSizeChanger: false,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
            loadData(p, ps);
          },
        }}
        onRow={(record) => ({
          onClick: () => handleSelectRow(record),
          style: { cursor: 'pointer' },
        })}
        rowClassName={(record) =>
          selectedRowKeys.includes(record[valueField]) ? 'ant-table-row-selected' : ''
        }
      />
    </div>
  );

  return (
    <div style={{ display: 'inline-block', width: '100%', ...style }}>
      <Popover
        trigger="click"
        placement="bottom"
        open={visible}
        onOpenChange={(open) => {
          if (disabled) return;
          setVisible(open);
          if (open && list.length === 0) {
            loadData();
          }
        }}
        content={content}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            minHeight: 32,
            padding: '2px 8px',
            border: '1px solid #d9d9d9',
            borderRadius: 6,
            cursor: disabled ? 'not-allowed' : 'pointer',
            background: disabled ? '#f5f5f5' : '#fff',
            position: 'relative',
          }}
        >
          {selectedRows.length === 0 && (
            <span style={{ color: '#bfbfbf', fontSize: 14 }}>{placeholder}</span>
          )}
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4, flex: 1 }}>
            {selectedRows.map((item: any) => (
              <Tag
                key={item[valueField]}
                closable={multiple}
                onClose={(e) => {
                  e.preventDefault();
                  handleRemove(item);
                }}
              >
                {item[labelField]}
              </Tag>
            ))}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {allowClear && selectedRows.length > 0 && (
              <CloseCircleOutlined
                style={{ color: 'rgba(0,0,0,0.25)' }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
              />
            )}
            <DownOutlined style={{ fontSize: 12, color: 'rgba(0,0,0,0.25)' }} />
          </span>
        </div>
      </Popover>
    </div>
  );
};

export default STableSelect;
