import { Modal, Result } from 'antd';
import React, { useEffect, useRef, useState } from 'react';

interface ResetPwdProps {
  open: boolean;
  password?: string;
  onClose: () => void;
}

/**
 * 重置密码成功提示弹窗，倒计时 30 秒自动关闭
 *
 * @param props 组件属性
 * @returns 弹窗元素
 */
const ResetPwd: React.FC<ResetPwdProps> = ({ open, password, onClose }) => {
  const [time, setTime] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 打开时启动倒计时，关闭时清理
  useEffect(() => {
    if (open) {
      setTime(30);
      timerRef.current = setInterval(() => {
        setTime(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current as any);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [open]);

  // 倒计时到 0 时关闭
  useEffect(() => {
    if (open && time === 0) {
      onClose();
    }
  }, [time]);

  return (
    <Modal
      title="重置密码"
      open={open}
      width={470}
      footer={null}
      maskClosable={false}
      destroyOnHidden
      onCancel={onClose}
    >
      <Result
        status="success"
        title="密码重置成功"
        subTitle={`${time}秒后自动关闭`}
      >
        <div style={{ textAlign: 'center' }}>
          <p>新密码: {password}</p>
          <p>请您尽快更改密码，以免造成密码泄露</p>
        </div>
      </Result>
    </Modal>
  );
};

export default ResetPwd;
