import React from 'react';
import { Card, Typography, Space, Row, Col, Progress, Divider, Skeleton, Tag } from 'antd';
import { EnvironmentOutlined, InboxOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export type CapacityProps = {
  key: string; // ex. "area", "volume"
  label: string; // ex. "Diện tích (m²)"
  used: number;
  total: number;
  unit?: string; // ex. "m²", "m³", "kg", "tấn", ...
  color?: string;
};

export type WarehouseCardProps = {
  code: string; // "WH01"
  name: string; // "Kho hàng trung tâm Hà Nội"
  address?: string; // "Số 10, đường ABC, quận Hoàn Kiếm, Hà Nội"
  capacity: CapacityProps[];
  loading?: boolean;
  compact?: boolean;
  onClick?: () => void;
  bordered?: boolean;
};

function formatNumber(n: number) {
  return new Intl.NumberFormat().format(n);
}

const CapacityRow: React.FC<{ item: CapacityProps; compact?: boolean }> = ({ item, compact }) => {
  const percent = item.total > 0 ? Math.min(100, Math.round((item.used / item.total) * 100)) : 0;

  return (
    <Row gutter={[12, compact ? 8 : 12]} align="middle" wrap>
      <Col xs={10} sm={8} md={7} lg={6}>
        <Text strong>{item.label}</Text>
      </Col>

      <Col xs={14} sm={10} md={9} lg={8}>
        <Progress
          percent={percent}
          size={compact ? 'small' : 'default'}
          strokeColor={item.color}
          status={percent >= 100 ? 'exception' : 'active'}
          showInfo={false}
        />
      </Col>

      <Col xs={24} sm={6} md={8} lg={10}>
        <Space size={8} wrap>
          <Tag icon={<InboxOutlined />} color={percent >= 100 ? 'error' : 'default'}>
            {formatNumber(item.used)}
{' '}
/
{formatNumber(item.total)}
            {item.unit ? ` ${item.unit}` : ''}
          </Tag>
          <Text type={percent >= 90 ? 'danger' : 'secondary'}>
            (
{percent}
            %)
          </Text>
        </Space>
      </Col>
    </Row>
  );
};

const WarehouseCard: React.FC<WarehouseCardProps> = ({
  code,
  name,
  address,
  capacity,
  loading,
  compact,
  onClick,
  bordered = true,
}) => {
  return (
    <Card
      bordered={bordered}
      hoverable={!!onClick}
      onClick={onClick}
      style={{ width: '100%' }}
      bodyStyle={{ padding: compact ? 16 : 20 }}
    >
      {loading ? (
        <Skeleton active paragraph={{ rows: 4 }} />
      ) : (
        <Space direction="vertical" size={compact ? 8 : 12} style={{ width: '100%' }}>
          <Space align="baseline" wrap>
            <Tag color="blue">{code}</Tag>
            <Title level={5} style={{ margin: 0 }}>
              {name}
            </Title>
          </Space>

          {address && (
            <Text type="secondary">
              <EnvironmentOutlined />
{' '}
{address}
            </Text>
          )}

          <Divider style={{ margin: compact ? '8px 0' : '12px 0' }}>Năng lực kho</Divider>

          <Space direction="vertical" size={compact ? 4 : 8} style={{ width: '100%' }}>
            {capacity.map(it => (
              <CapacityRow key={it.key} item={it} compact={compact} />
            ))}
          </Space>
        </Space>
      )}
    </Card>
  );
};

export default WarehouseCard;
