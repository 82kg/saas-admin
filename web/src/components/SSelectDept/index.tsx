import React, { useEffect, useState } from 'react';
import { TreeSelect } from 'antd';
import { getDeptList } from '@/api/system/department';

interface SSelectDeptProps {
  /** 选中值（单选 id 或多选 id 数组） */
  value?: string | number | Array<string | number>;
  onChange?: (value: any) => void;
  /** 是否多选（树形勾选） */
  treeCheckable?: boolean;
  /** 自定义树数据，不传则自动加载部门树 */
  treeData?: any[];
  placeholder?: string;
  multiple?: boolean;
  allowClear?: boolean;
  disabled?: boolean;
  maxTagCount?: number;
  style?: React.CSSProperties;
}

/**
 * 部门树选择组件
 *
 * @param props 组件属性
 * @returns 树选择组件
 */
const SSelectDept: React.FC<SSelectDeptProps> = ({
  value,
  onChange,
  treeCheckable = false,
  treeData: externalTreeData,
  placeholder = '请选择部门',
  multiple = false,
  allowClear = true,
  disabled,
  maxTagCount = 3,
  style,
}) => {
  const [treeData, setTreeData] = useState<any[]>([]);

  // 未传入 treeData 时自动加载部门树
  useEffect(() => {
    if (externalTreeData && externalTreeData.length > 0) {
      setTreeData(externalTreeData);
      return;
    }
    getDeptList()
      .then((res) => {
        if (res?.code === 1) setTreeData(res.data || []);
      })
      .catch(() => {});
  }, [externalTreeData]);

  return (
    <TreeSelect
      value={value}
      onChange={onChange}
      treeData={treeData}
      treeCheckable={treeCheckable}
      multiple={multiple || treeCheckable}
      placeholder={placeholder}
      allowClear={allowClear}
      disabled={disabled}
      showCheckedStrategy={TreeSelect.SHOW_ALL}
      maxTagCount={maxTagCount}
      fieldNames={{ label: 'name', value: 'id', children: 'children' }}
      treeNodeFilterProp="name"
      showSearch
      style={{ width: '100%', ...style }}
      dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
    />
  );
};

export default SSelectDept;
