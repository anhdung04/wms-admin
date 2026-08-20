import { CheckOutlined, CloseOutlined, FileOutlined } from '@ant-design/icons';
import { Descriptions, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { ICustomAttribute } from '~/api/custom-attribute/types';
import { NSCustomAttribute } from '~/common/enums';

const { Link } = Typography;

interface ExtraDataDisplayProps {
  /**
   * Dữ liệu extra data - object chứa các giá trị động
   */
  extraData?: Record<string, any>;

  /**
   * Cấu hình các thuộc tính extra data
   */
  extraDataConfig?: ICustomAttribute[];

  /**
   * Số cột hiển thị (1, 2, 3, 4)
   */
  column?: number;

  /**
   * Kích thước của Descriptions
   */
  size?: 'default' | 'middle' | 'small';

  /**
   * Có hiển thị border không
   */
  bordered?: boolean;

  /**
   * Có hiển thị colon không
   */
  colon?: boolean;

  /**
   * Layout của label
   */
  layout?: 'horizontal' | 'vertical';
}

export const ExtraDataDisplay = ({
  extraData = {},
  extraDataConfig = [],
  column = 1,
  size = 'middle',
  bordered = true,
  colon = true,
  layout = 'horizontal',
}: ExtraDataDisplayProps) => {
  // Nếu không có config hoặc data, không hiển thị gì
  if (!extraDataConfig || extraDataConfig.length === 0) {
    return null;
  }

  // Sắp xếp theo sortOrder
  const sortedConfig = [...extraDataConfig].sort((a, b) => {
    const orderA = a.sortOrder ?? 999;
    const orderB = b.sortOrder ?? 999;
    return orderA - orderB;
  });

  /**
   * Render giá trị dựa trên dataType
   */
  const renderValue = (attributeCode: string, dataType: string) => {
    const value = extraData[attributeCode];

    // Nếu không có giá trị
    if (value === null || value === undefined || value === '') {
      return '-';
    }

    switch (dataType) {
      case NSCustomAttribute.EAttributeDataType.BOOLEAN:
        return value ? (
          <Tag icon={<CheckOutlined />} color="success">
            Có
          </Tag>
        ) : (
          <Tag icon={<CloseOutlined />} color="default">
            Không
          </Tag>
        );

      case NSCustomAttribute.EAttributeDataType.DATE:
        try {
          return dayjs(value).format('DD/MM/YYYY');
        } catch {
          return value;
        }

      case NSCustomAttribute.EAttributeDataType.NUMBER:
        return typeof value === 'number' ? value.toLocaleString('vi-VN') : value;

      case NSCustomAttribute.EAttributeDataType.FILE:
        // Nếu là string (URL hoặc path)
        if (typeof value === 'string') {
          return (
            <Link href={value} target="_blank">
              <FileOutlined />
{' '}
Xem file
            </Link>
          );
        }
        // Nếu là array (nhiều files)
        if (Array.isArray(value)) {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {value.map((file, index) => (
                <Link key={index} href={typeof file === 'string' ? file : file.url} target="_blank">
                  <FileOutlined />
{' '}
File
{index + 1}
                </Link>
              ))}
            </div>
          );
        }
        // Nếu là object có url
        if (value.url) {
          return (
            <Link href={value.url} target="_blank">
              <FileOutlined />
{' '}
{value.name || 'Xem file'}
            </Link>
          );
        }
        return '-';

      case NSCustomAttribute.EAttributeDataType.SELECT:
        return <Tag color="blue">{value}</Tag>;

      case NSCustomAttribute.EAttributeDataType.TEXT:
      default:
        return value;
    }
  };

  return (
    <Descriptions bordered={bordered} column={column} size={size} colon={colon} layout={layout}>
      {sortedConfig.map(config => {
        const attributeCode = config.attributeCode || config.code || '';
        const labelName = config.labelName || config.name || attributeCode;
        const dataType = config.dataType || NSCustomAttribute.EAttributeDataType.TEXT;

        return (
          <Descriptions.Item key={config.id} label={labelName}>
            {renderValue(attributeCode, dataType)}
          </Descriptions.Item>
        );
      })}
    </Descriptions>
  );
};

export default ExtraDataDisplay;
