import { Select } from 'antd';
import { useCallback, useEffect, useState } from 'react';

interface ISelectOption {
  value: any;
  name: string;
  [key: string]: any;
}

interface EnhancedSelectProps {
  placeholder?: string;
  value?: any;
  onChange?: (value: any) => void;
  disabled?: boolean;
  showSearch?: boolean;
  style?: React.CSSProperties;
  allowClear?: boolean;
  size?: 'small' | 'middle' | 'large';
  dropdownMatchSelectWidth?: boolean;
  listHeight?: number;
  notFoundContent?: React.ReactNode;
  optionFilterProp?: string;
  filterOption?: boolean | ((input: string, option: any) => boolean);
  // Enhanced features
  data: ISelectOption[];
  isLoading: boolean;
  hasMore: boolean;
  onSearch?: (search: string) => void;
  onLoadMore?: () => void;
  searchValue?: string;
  displayField?: string;
  valueField?: string;
}

const EnhancedSelect = ({
  placeholder = 'Chọn dữ liệu',
  value,
  onChange,
  disabled,
  showSearch = true,
  style,
  allowClear = true,
  size = 'middle',
  dropdownMatchSelectWidth = false,
  listHeight = 256,
  notFoundContent,
  optionFilterProp = 'children',
  filterOption = false,
  // Enhanced features
  data,
  isLoading,
  hasMore,
  onSearch,
  onLoadMore,
  searchValue = '',
  displayField = 'name',
  valueField = 'value',
}: EnhancedSelectProps) => {
  const [internalSearchValue, setInternalSearchValue] = useState(searchValue);

  const handleSearch = useCallback(
    (search: string) => {
      setInternalSearchValue(search);
      onSearch?.(search);
    },
    [onSearch],
  );

  const handlePopupScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { target } = e;
      const element = target as HTMLDivElement;

      // Check if scrolled to bottom (use tolerance for pixel rounding)
      const nearBottom = element.scrollTop + element.offsetHeight >= element.scrollHeight - 8;
      if (nearBottom && hasMore && !isLoading && onLoadMore) {
        onLoadMore();
      }
    },
    [hasMore, isLoading, onLoadMore],
  );

  // Sync external search value
  useEffect(() => {
    if (searchValue !== internalSearchValue) {
      setInternalSearchValue(searchValue);
    }
  }, [searchValue, internalSearchValue]);

  const getDisplayText = useCallback(
    (item: ISelectOption) => {
      if (typeof displayField === 'string') {
        return item[displayField] || item.name || item.value;
      }
      return item.name || item.value;
    },
    [displayField],
  );

  const getValue = useCallback(
    (item: ISelectOption) => {
      if (typeof valueField === 'string') {
        return item[valueField] || item.value;
      }
      return item.value;
    },
    [valueField],
  );

  return (
    <Select
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      loading={isLoading}
      disabled={disabled}
      showSearch={showSearch}
      style={style}
      allowClear={allowClear}
      size={size}
      dropdownMatchSelectWidth={dropdownMatchSelectWidth}
      listHeight={listHeight}
      onSearch={handleSearch}
      onPopupScroll={handlePopupScroll}
      searchValue={internalSearchValue}
      notFoundContent={notFoundContent || (isLoading ? 'Đang tải...' : 'Không tìm thấy dữ liệu')}
      optionFilterProp={optionFilterProp}
      filterOption={filterOption}
    >
      {data.map((item, index) => (
        <Select.Option key={`${getValue(item)}-${index}`} value={getValue(item)}>
          {getDisplayText(item)}
        </Select.Option>
      ))}
    </Select>
  );
};

export default EnhancedSelect;
export { EnhancedSelect };
export type { EnhancedSelectProps, ISelectOption };
