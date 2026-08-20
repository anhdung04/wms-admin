import { Button, Popconfirm, Tooltip } from 'antd';
import type { ButtonType } from 'antd/es/button';
import React from 'react';

interface BaseButtonProps {
  icon?: React.ReactNode;
  buttonIcon?: React.ReactNode;
  tooltip?: string;
  type?: ButtonType;
  danger?: boolean;
  children?: React.ReactNode;
  shape?: 'circle' | 'round';
  htmlType?: 'submit' | 'reset' | 'button';
  loading?: boolean;
  confirmTitle?: string;
  onConfirm: () => void;
  size?: 'large' | 'middle' | 'small';
  showChildren?: boolean;
  style?: React.CSSProperties;
}

const BaseButton: React.FC<BaseButtonProps> = ({
  icon,
  buttonIcon,
  tooltip = '',
  type = 'text',
  danger = false,
  children,
  loading,
  confirmTitle = '',
  onConfirm,
  size = 'small',
  showChildren = false,
  style,
}) => {
  const resolvedButtonIcon = buttonIcon ?? icon;

  const BtnComponent = (
    <Popconfirm title={confirmTitle} onConfirm={onConfirm}>
      <Button type={type} icon={resolvedButtonIcon} danger={danger} loading={loading} size={size} style={style}>
        {showChildren || !resolvedButtonIcon ? children : null}
      </Button>
    </Popconfirm>
  );

  return tooltip ? <Tooltip title={tooltip}>{BtnComponent}</Tooltip> : BtnComponent;
};

export default BaseButton;
