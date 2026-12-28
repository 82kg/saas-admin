import { FileOutlined } from '@ant-design/icons';
import { Button, Card, Spin, Tree, message } from 'antd';
import { history, useLocation, useParams } from '@umijs/max';
import React, { useEffect, useState } from 'react';
import { getTreeAuth, saveAuth as saveAuthApi } from '@/api/system/role';

interface AuthNode {
  id: string | number;
  title: string;
  children?: AuthNode[];
}

/**
 * 角色权限设置页
 *
 * @returns 页面元素
 */
const RoleAuthPage: React.FC = () => {
  const params = useParams<{ id: string }>();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const roleName = searchParams.get('name') || '';
  const roleId = params.id as string;

  const [treeData, setTreeData] = useState<AuthNode[]>([]);
  const [checkedKeys, setCheckedKeys] = useState<any[]>([]);
  const [halfCheckedKeys, setHalfCheckedKeys] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<any[]>([]);

  /**
   * 收集所有叶子节点 id
   *
   * @param nodes 树节点
   * @returns 叶子节点 id 数组
   */
  const getAllLeaf = (nodes: AuthNode[]): any[] => {
    const ids: any[] = [];
    const traverse = (items: AuthNode[]) => {
      items.forEach(item => {
        if (!item.children?.length) ids.push(item.id);
        else traverse(item.children);
      });
    };
    traverse(nodes);
    return ids;
  };

  // 加载权限树
  useEffect(() => {
    if (!roleId) return;
    setLoading(true);
    getTreeAuth(roleId)
      .then((res) => {
        if (res?.code === 1 && res.data) {
          const nodes: AuthNode[] = res.data.authNode || [];
          const checkedAll: any[] = res.data.checked || [];
          setTreeData(nodes);
          const leaves = getAllLeaf(nodes);
          const checkedLeaves = leaves.filter(id => checkedAll.includes(id));
          setCheckedKeys(checkedLeaves);
          setHalfCheckedKeys(checkedAll.filter(id => !checkedLeaves.includes(id)));
          // 默认展开全部
          const allKeys: any[] = [];
          const walk = (list: AuthNode[]) => {
            list.forEach(n => {
              allKeys.push(n.id);
              if (n.children) walk(n.children);
            });
          };
          walk(nodes);
          setExpandedKeys(allKeys);
        }
      })
      .finally(() => setLoading(false));
  }, [roleId]);

  /**
   * 保存权限
   *
   * @returns Promise<void>
   */
  const handleSave = async () => {
    setSaving(true);
    try {
      const menuId = [...checkedKeys, ...halfCheckedKeys];
      const res = await saveAuthApi({ role_id: roleId, menu_id: menuId });
      if (res.code === 1) message.success(res.msg);
      else message.error(res.msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title={
        <span>
          <Button type="link" icon={<FileOutlined />} onClick={() => history.back()} style={{ paddingLeft: 0 }}>
            返回
          </Button>
          {roleName ? `${roleName}权限` : '权限设置'}
        </span>
      }
      extra={
        <Button type="primary" loading={saving} onClick={handleSave}>
          <FileOutlined /> 保存
        </Button>
      }
    >
      <Spin spinning={loading}>
        <Tree
          checkable
          treeData={treeData as any}
          checkStrictly
          checkedKeys={{ checked: checkedKeys, halfChecked: halfCheckedKeys }}
          expandedKeys={expandedKeys}
          onExpand={(keys) => setExpandedKeys(keys as any[])}
          onCheck={(checkedInfo: any) => {
            if (Array.isArray(checkedInfo)) {
              setCheckedKeys(checkedInfo);
            } else {
              setCheckedKeys(checkedInfo.checked || []);
              setHalfCheckedKeys(checkedInfo.halfChecked || []);
            }
          }}
        />
      </Spin>
    </Card>
  );
};

export default RoleAuthPage;
