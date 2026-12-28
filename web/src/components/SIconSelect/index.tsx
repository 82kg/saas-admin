import { CloseCircleFilled, CloseOutlined } from '@ant-design/icons';
import { Input, Modal, Tabs } from 'antd';
import React, { useEffect, useState } from 'react';
import SIcon from '@/components/SIcon';
import icons from '@/constants/icons';

interface SIconSelectProps {
  /** 图标名称（kebab-case） */
  value?: string;
  onChange?: (value: string) => void;
  width?: string;
}

/**
 * 图标选择组件：输入框展示当前图标 + 弹窗按分类选择图标
 *
 * @param props 组件属性
 * @returns 图标选择组件
 */
const SIconSelect: React.FC<SIconSelectProps> = ({ value, onChange, width = '100%' }) => {
  const [current, setCurrent] = useState(value || '');
  const [visible, setVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('directional');

  // 外部值变化时同步
  useEffect(() => {
    setCurrent(value || '');
  }, [value]);

  /**
   * 选中图标
   *
   * @param icon 图标名称
   * @returns void
   */
  const handleSelect = (icon: string) => {
    setCurrent(icon);
    onChange?.(icon);
    setVisible(false);
  };

  return (
    <div style={{ width }}>
      <Input
        readOnly
        value={current}
        placeholder="请选择图标"
        allowClear
        prefix={<SIcon type={current || 'appstore-outlined'} />}
        suffix={
          <span
            style={{ cursor: 'pointer', fontSize: 12, color: '#8c8c8c' }}
            onClick={() => setVisible(true)}
          >
            选择
          </span>
        }
        onClick={() => setVisible(true)}
        onChange={() => {}}
      />
      <Modal
        title="选择图标"
        open={visible}
        width={800}
        footer={null}
        centered
        onCancel={() => setVisible(false)}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={(icons as Array<{ key: string; title: string; icons: string[] }>).map(group => ({
            key: group.key,
            label: group.title,
            children: (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  maxHeight: 360,
                  overflowY: 'auto',
                  padding: 8,
                }}
              >
                {group.icons.map((icon: string) => (
                  <div
                    key={`${group.key}-${icon}`}
                    title={icon}
                    style={{
                      width: 44,
                      height: 44,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 4,
                      cursor: 'pointer',
                      color: current === icon ? '#fff' : undefined,
                      background: current === icon ? '#4073fa' : undefined,
                    }}
                    onClick={() => handleSelect(icon)}
                  >
                    <SIcon type={icon} size={22} />
                  </div>
                ))}
              </div>
            ),
          }))}
        />
      </Modal>
    </div>
  );
};

export default SIconSelect;
