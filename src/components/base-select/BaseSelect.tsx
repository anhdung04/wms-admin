import { Select } from 'antd';
import { useCallback, useMemo } from 'react';

export interface IBaseSelectProps<T = any> {
  // Data & loading
  data: T[];
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onSearch: (search: string) => void;

  // Display & value
  displayFormatter?: (item: T) => React.ReactNode;
  displayField?: string; // fallback if displayFormatter not provided
  valueField?: string; // default: 'id'

  // Select behavior
  value?: any;
  onChange?: (value: any, item?: T) => void;
  isDisable?: boolean;
  placeholder?: string;
  notFoundContent?: React.ReactNode;
  allowClear?: boolean;
  showSearch?: boolean;
  size?: 'large' | 'middle' | 'small';
  mode?: 'multiple' | 'tags' | undefined;
  style?: React.CSSProperties;

  // Fallback options (for existing data that might not be in paginated list)
  fallbackOptions?: T[];

  // Custom scroll handler (for testing or special cases)
  onPopupScroll?: React.UIEventHandler<HTMLDivElement>;
}

/**
 * BaseSelect component - Generic, reusable select with pagination, search, and custom display
 *
 * Replaces duplicate logic in master data select components (Warehouse, Product, Location, etc.)
 *
 * Features:
 * - Infinite scroll pagination (detects scroll to bottom)
 * - Server-side search
 * - Custom display formatting (simple, composite, hierarchical)
 * - Fallback options (for pre-selected values not in paginated list)
 * - Type-safe with generics
 *
 * @example
 * ```tsx
 * const { data, isLoading, hasMore, loadMore, searchData } = useWarehouse(allStatus);
 *
 * <BaseSelect
 *   data={data}
 *   isLoading={isLoading}
 *   hasMore={hasMore}
 *   onLoadMore={loadMore}
 *   onSearch={searchData}
 *   displayFormatter={(item) => item.name}
 *   valueField="id"
 *   value={selectedId}
 *   onChange={handleChange}
 *   placeholder="Select warehouse..."
 * />
 * ```
 */
const BaseSelect = <T extends Record<string, any> = any>({
  // Data & loading
  data,
  isLoading,
  hasMore,
  onLoadMore,
  onSearch,

  // Display & value
  displayFormatter,
  displayField = 'name',
  valueField = 'id',

  // Select behavior
  value,
  onChange,
  isDisable = false,
  placeholder = 'Chọn dữ liệu',
  notFoundContent,
  allowClear = true,
  showSearch = true,
  mode,
  style = { width: '100%' },
  fallbackOptions = [],
  onPopupScroll: customOnPopupScroll,
}: IBaseSelectProps<T>) => {
  // Default scroll handler - memoized to prevent re-renders
  const defaultHandlePopupScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const target = e.currentTarget as HTMLDivElement;
      const nearBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 4;

      if (nearBottom && !isLoading && hasMore) {
        onLoadMore();
      }
    },
    [isLoading, hasMore, onLoadMore],
  );

  const handlePopupScroll = customOnPopupScroll || defaultHandlePopupScroll;

  const handleSearch = useCallback(
    (search: string) => {
      onSearch(search);
    },
    [onSearch],
  );

  const handleChange = useCallback(
    (selectValue: any) => {
      // Find the full item for reference
      const allOptions = [...fallbackOptions, ...data];
      const selectedItem = allOptions.find((item: T) => (item as any)[valueField] === selectValue);
      onChange?.(selectValue, selectedItem);
    },
    [data, fallbackOptions, valueField, onChange],
  );

  const getDisplayText = useCallback(
    (item: T) => {
      if (displayFormatter) {
        return displayFormatter(item);
      }
      return (item as any)[displayField] || (item as any).name || (item as any).value;
    },
    [displayFormatter, displayField],
  );

  const getValue = useCallback(
    (item: T) => {
      return (item as any)[valueField] || (item as any).id;
    },
    [valueField],
  );

  // Merge fallback options with paginated data - memoized to prevent unnecessary re-renders
  const allOptions = useMemo(() => {
    return [...fallbackOptions, ...data];
  }, [fallbackOptions, data]);

  return (
    <Select
      showSearch={showSearch}
      placeholder={placeholder}
      onChange={handleChange}
      disabled={isDisable}
      value={value}
      allowClear={allowClear}
      loading={isLoading}
      onPopupScroll={handlePopupScroll}
      onSearch={handleSearch}
      filterOption={false}
      notFoundContent={notFoundContent || (isLoading ? 'Đang tải...' : 'Không tìm thấy dữ liệu')}
      style={style}
      mode={mode}
    >
      {allOptions.map((item: T) => (
        <Select.Option key={`${getValue(item)}`} value={getValue(item)}>
          {getDisplayText(item)}
        </Select.Option>
      ))}
    </Select>
  );
};

export default BaseSelect;
export { BaseSelect };
