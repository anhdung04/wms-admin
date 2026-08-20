import { Card, Col, DatePicker, Form, Input, InputNumber, Row, Select, Switch } from 'antd';
import { FormInstance } from 'antd/es/form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { customAttributeApi } from '~/api/custom-attribute';
import { ICustomAttribute } from '~/api/custom-attribute/types';
import { NSCustomAttribute } from '~/common/enums/custom-attribute.enum';
import { S3FileUpload } from '~/components/upload-file-s3';

interface CustomAttributeFieldsProps {
  form: FormInstance;
  entityType?: string; // Nếu có entityType, sẽ tự động load custom attributes
  customAttributes?: ICustomAttribute[]; // Hoặc truyền trực tiếp custom attributes
  fieldNamePrefix?: string; // Prefix cho field name, mặc định là 'customAttributes'
  colSpan?: number; // Span cho mỗi field, mặc định là 12
  showCard?: boolean; // Có hiển thị Card wrapper không, mặc định là true
  cardTitle?: string; // Title của Card, mặc định là 'Thuộc tính tùy chỉnh'
  onLoadComplete?: (attributes: ICustomAttribute[]) => void; // Callback khi load xong
}

export const CustomAttributeFields = ({
  form,
  entityType,
  customAttributes: propsCustomAttributes,
  fieldNamePrefix = 'customAttributes',
  colSpan = 12,
  showCard = true,
  cardTitle,
  onLoadComplete,
}: CustomAttributeFieldsProps) => {
  const { t: $t } = useTranslation();
  const [customAttributes, setCustomAttributes] = useState<ICustomAttribute[]>(propsCustomAttributes || []);
  const [isLoading, setIsLoading] = useState(false);
  const defaultCardTitle = cardTitle || $t('common.customAttribute.title');
  // Load custom attributes nếu có entityType
  useEffect(() => {
    const loadCustomAttributes = async () => {
      if (!entityType || propsCustomAttributes) return;

      setIsLoading(true);
      try {
        const attributes = await customAttributeApi.detailByEntityType({
          entityType,
        });
        setCustomAttributes(attributes);
        onLoadComplete?.(attributes);
      } catch (error) {
        console.error('Failed to load custom attributes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCustomAttributes();
  }, [entityType, propsCustomAttributes, onLoadComplete]);

  // Update khi propsCustomAttributes thay đổi
  useEffect(() => {
    if (propsCustomAttributes) {
      setCustomAttributes(propsCustomAttributes);
    }
  }, [propsCustomAttributes]);

  if (isLoading || customAttributes.length === 0) {
    return null;
  }

  const renderField = (attr: ICustomAttribute) => {
    const code = attr.attributeCode || attr.code || '';
    const label = attr.labelName || attr.name || '';
    const isRequired = attr.isNullable !== undefined ? !attr.isNullable : attr.isRequired || false;

    const fieldName = `${fieldNamePrefix}.${code}`;
    const rules = isRequired ? [{ required: true, message: $t('common.customAttribute.isRequired', { label }) }] : [];

    const getInitialValue = () => {
      if (attr.defaultValue !== undefined) {
        if (attr.dataType === NSCustomAttribute.EAttributeDataType.BOOLEAN) {
          return attr.defaultValue === 'true' || attr.defaultValue === '1';
        }
        if (attr.dataType === NSCustomAttribute.EAttributeDataType.NUMBER) {
          return Number(attr.defaultValue);
        }
        return attr.defaultValue;
      }
      return undefined;
    };

    return (
      <Col span={colSpan} key={attr.id} style={{ marginBottom: 16 }}>
        <Form.Item
          name={fieldName}
          label={label}
          rules={rules}
          required={isRequired}
          valuePropName={attr.dataType === NSCustomAttribute.EAttributeDataType.BOOLEAN ? 'checked' : 'value'}
          initialValue={getInitialValue()}
        >
          {attr.dataType === NSCustomAttribute.EAttributeDataType.TEXT && (
            <Input placeholder={$t('common.customAttribute.enterPlaceholder', { label: label?.toLowerCase() })} />
          )}
          {attr.dataType === NSCustomAttribute.EAttributeDataType.NUMBER && (
            <InputNumber
              style={{ width: '100%' }}
              placeholder={$t('common.customAttribute.enterPlaceholder', { label: label?.toLowerCase() })}
            />
          )}
          {attr.dataType === NSCustomAttribute.EAttributeDataType.DATE && (
            <DatePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder={$t('common.customAttribute.selectPlaceholder', { label: label?.toLowerCase() })}
            />
          )}
          {attr.dataType === NSCustomAttribute.EAttributeDataType.SELECT && (
            <Select
              placeholder={$t('common.customAttribute.selectPlaceholder', { label: label?.toLowerCase() })}
              options={attr.options?.map(opt => ({ value: opt, label: opt }))}
            />
          )}
          {attr.dataType === NSCustomAttribute.EAttributeDataType.BOOLEAN && <Switch />}
          {attr.dataType === NSCustomAttribute.EAttributeDataType.FILE && (
            <S3FileUpload
              accept="*"
              maxSize={50}
              listType="text"
              buttonText={$t('common.upload.uploadFileButton')}
              maxCount={5}
            />
          )}
        </Form.Item>
        {attr.description && (
          <div
            style={{
              fontSize: 12,
              color: '#999',
              marginTop: -8,
              marginBottom: 8,
            }}
          >
            {attr.description}
          </div>
        )}
      </Col>
    );
  };

  const content = <Row gutter={16}>{customAttributes.map(attr => renderField(attr))}</Row>;

  if (showCard) {
    return (
      <Col span={24}>
        <Card title={defaultCardTitle} size="small" style={{ marginBottom: 16 }}>
          {content}
        </Card>
      </Col>
    );
  }

  return <>{content}</>;
};

export default CustomAttributeFields;
