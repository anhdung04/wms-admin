import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Col, Collapse, DatePicker, Form, Input, Row, Select } from 'antd';
import { FC, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { enumData } from '~/common/enums/enumData';
import { EnhancedSelect } from '~/components';

interface ISelectOption {
  value: any;
  name: string;
}

export interface IFilter {
  key: string;
  name: string;
  type: string;
  selectOptions?: ISelectOption[];
  // Thêm validation rules
  validation?: {
    required?: boolean;
    pattern?: {
      value: RegExp;
      message?: string;
    };
    maxLength?: number;
    minLength?: number;
    whitelist?: RegExp; // Chỉ cho phép các ký tự khớp regex
    blacklist?: RegExp; // Loại bỏ các ký tự khớp regex
    custom?: (rule: any, value: any) => Promise<void>;
    transform?: (value: any) => any; // Transform giá trị trước khi submit
  };
  // Enhanced features for lazy loading
  lazyData?: {
    data: ISelectOption[];
    isLoading: boolean;
    hasMore: boolean;
    onSearch: (search: string) => void;
    onLoadMore: () => void;
    searchValue?: string;
    displayField?: string;
    valueField?: string;
  };
}

interface IProps {
  onFilter: (values: any) => void;
  onReset: () => void;
  isLoading: boolean;
  filters: IFilter[];
  styles?: React.CSSProperties;
  onFieldChange?: (fieldName: string, value: any) => void;
}

const { Panel } = Collapse;

const BaseFilter: FC<IProps> = (props: IProps) => {
  const { onFilter, onReset, isLoading, filters, styles, onFieldChange } = props;
  const { t } = useTranslation();
  const [form] = Form.useForm();

  // Helper function để convert validation config thành rules
  const getValidationRules = useCallback(
    (filter: IFilter) => {
      if (!filter.validation) return [];

      const rules: any[] = [];

      if (filter.validation.required) {
        rules.push({ required: true, message: `${t('common.baseFilter.validation.required')} ${filter.name}` });
      }

      if (filter.validation.pattern) {
        rules.push({
          pattern: filter.validation.pattern.value,
          message: filter.validation.pattern.message || `${filter.name} ${t('common.baseFilter.validation.invalid')}`,
        });
      }

      if (filter.validation.maxLength !== undefined) {
        rules.push({
          max: filter.validation.maxLength,
          message: `${t('common.baseFilter.validation.maxLength')} ${filter.validation.maxLength} ${t('common.baseFilter.validation.characters')}`,
        });
      }

      if (filter.validation.minLength !== undefined) {
        rules.push({
          min: filter.validation.minLength,
          message: `${t('common.baseFilter.validation.minLength')} ${filter.validation.minLength} ${t('common.baseFilter.validation.characters')}`,
        });
      }

      // Custom validator cho whitelist - chỉ cho phép ký tự khớp
      if (filter.validation.whitelist) {
        rules.push({
          validator: async (_: any, value: any) => {
            if (!value) return;
            const invalidChars: string[] = [];
            for (let i = 0; i < String(value).length; i++) {
              const char = String(value)[i];
              if (!filter.validation!.whitelist!.test(char)) {
                invalidChars.push(char);
              }
            }
            if (invalidChars.length > 0) {
              throw new Error(
                `${filter.name} ${t('common.baseFilter.validation.invalidChars')}: ${invalidChars.join(', ')}`,
              );
            }
          },
        });
      }

      if (filter.validation.custom) {
        rules.push({ validator: filter.validation.custom });
      }

      return rules;
    },
    [t],
  );

  const handleFilter = useCallback(() => {
    // Transform values nếu có
    const values = form.getFieldsValue();
    const transformedValues: any = {};

    filters.forEach(filter => {
      if (filter.validation?.transform && values[filter.key]) {
        transformedValues[filter.key] = filter.validation.transform(values[filter.key]);
      } else {
        transformedValues[filter.key] = values[filter.key];
      }
    });

    onFilter(transformedValues);
  }, [form, onFilter, filters]);

  const handleReset = useCallback(() => {
    form.resetFields();
    onReset();
  }, [form, onReset]);

  // Layout responsive cho từng field
  const colProps = {
    xs: 24,
    sm: 12,
    md: 8,
    lg: 6,
  } as const;

  // Style chung 100% width cho control
  const fullWidth = { width: '100%' } as const;

  // Handler để filter ký tự theo whitelist/blacklist trong real-time
  const getOnChangeHandler = (filter: IFilter) => {
    return (e: any) => {
      const value = e?.target?.value ?? e;

      if (!filter.validation) {
        return;
      }

      let newValue = value;

      // Loại bỏ ký tự không hợp lệ theo blacklist
      if (filter.validation.blacklist) {
        newValue = String(newValue).replace(filter.validation.blacklist, '');
      }

      // Chỉ giữ lại ký tự hợp lệ theo whitelist
      if (filter.validation.whitelist) {
        const allowedChars: string[] = [];
        for (let i = 0; i < String(newValue).length; i++) {
          const char = String(newValue)[i];
          if (filter.validation.whitelist!.test(char)) {
            allowedChars.push(char);
          }
        }
        newValue = allowedChars.join('');
      }

      // Nếu giá trị đã thay đổi, update vào form
      if (newValue !== value) {
        form.setFieldValue(filter.key, newValue);
      }
    };
  };

  return (
    <Collapse defaultActiveKey={[]} style={styles}>
      <Panel header={t('common.baseFilter.search')} key="0">
        <Form form={form} layout="vertical" size="middle">
          <Row gutter={[16, 8]}>
            {filters.map((filter, index) => {
              const rules = getValidationRules(filter);

              switch (filter.type) {
                case enumData.FILTER_TYPE.INPUT.key:
                  return (
                    <Col key={index} {...colProps}>
                      <Form.Item label={`${filter.name} :`} name={filter.key} rules={rules}>
                        <Input
                          size="middle"
                          allowClear
                          placeholder={`${t('common.baseFilter.enter')} ${filter.name}`}
                          style={fullWidth}
                          inputMode="text"
                          onChange={getOnChangeHandler(filter)}
                        />
                      </Form.Item>
                    </Col>
                  );

                case enumData.FILTER_TYPE.SELECT.key:
                  return (
                    <Col key={index} {...colProps}>
                      <Form.Item label={`${filter.name} :`} name={filter.key} rules={rules}>
                        <Select
                          size="middle"
                          placeholder={`${t('common.baseFilter.select')} ${filter.name}`}
                          allowClear
                          style={fullWidth}
                          dropdownMatchSelectWidth={false}
                          listHeight={256}
                        >
                          {filter.selectOptions?.map(item => (
                            <Select.Option key={item.value} value={item.value}>
                              {item.name}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  );

                case enumData.FILTER_TYPE.SELECT_LAZY.key:
                  return (
                    <Col key={index} {...colProps}>
                      <Form.Item
                        label={`${filter.name} :`}
                        name={filter.key}
                        rules={rules}
                        getValueFromEvent={value => value}
                        normalize={value => value}
                      >
                        <EnhancedSelect
                          placeholder={`${t('common.baseFilter.select')} ${filter.name}`}
                          allowClear
                          style={fullWidth}
                          size="middle"
                          dropdownMatchSelectWidth={false}
                          listHeight={256}
                          showSearch
                          data={filter.lazyData?.data || []}
                          isLoading={filter.lazyData?.isLoading || false}
                          hasMore={filter.lazyData?.hasMore || false}
                          onSearch={filter.lazyData?.onSearch}
                          onLoadMore={filter.lazyData?.onLoadMore}
                          searchValue={filter.lazyData?.searchValue}
                          displayField={filter.lazyData?.displayField}
                          valueField={filter.lazyData?.valueField}
                          onChange={(newValue: any) => {
                            // Gọi onFieldChange để notify real-time changes
                            onFieldChange?.(filter.key, newValue);
                          }}
                        />
                      </Form.Item>
                    </Col>
                  );

                case enumData.FILTER_TYPE.DATE.key:
                  return (
                    <Col key={index} {...colProps}>
                      <Form.Item label={`${filter.name} :`} name={filter.key} rules={rules}>
                        <DatePicker
                          size="middle"
                          placeholder={`${t('common.baseFilter.select')} ${filter.name}`}
                          format="YYYY-MM-DD"
                          style={fullWidth}
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                  );

                case enumData.FILTER_TYPE.DATE_RANGE.key:
                  return (
                    <Col key={index} {...colProps}>
                      <Form.Item label={`${filter.name} :`} name={filter.key} rules={rules}>
                        <DatePicker.RangePicker
                          size="middle"
                          placeholder={[t('common.baseFilter.fromDate'), t('common.baseFilter.toDate')]}
                          format="YYYY-MM-DD"
                          style={fullWidth}
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                  );

                default:
                  return null;
              }
            })}
          </Row>

          <Row gutter={[16, 8]} style={{ marginTop: 10, justifyContent: 'center' }}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Button
                type="primary"
                size="middle"
                htmlType="button"
                onClick={handleFilter}
                loading={isLoading}
                icon={<SearchOutlined />}
                style={{ width: '100%' }}
              >
                {t('common.baseFilter.search')}
              </Button>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Button
                type="default"
                size="middle"
                htmlType="button"
                onClick={handleReset}
                icon={<ReloadOutlined />}
                style={{ width: '100%' }}
              >
                {t('common.baseFilter.refresh')}
              </Button>
            </Col>
          </Row>
        </Form>
      </Panel>
    </Collapse>
  );
};

export default BaseFilter;
