import { useTranslation } from 'react-i18next';
import { useDepartment } from '~/hooks/use-master-data/use-department';
import { useCallback, useMemo } from 'react';
import { BaseSelect } from '~/components';

interface DepartmentSelectProps {
  onChange?: (value: string, item?: any) => void;
  isDisable?: boolean;
  value?: string;
  allStatus?: boolean;
  excludeId?: string | null;
  allowClear?: boolean;
  placeholder?: string;
  initialDepartment?: any;
}

const DepartmentSelect = ({
  onChange,
  isDisable = false,
  value,
  allStatus = false,
  excludeId,
  allowClear = true,
  placeholder,
  initialDepartment,
}: DepartmentSelectProps) => {
  const { t } = useTranslation();
  const { data, isLoading, hasMore, loadMore, searchData } = useDepartment(allStatus, initialDepartment);

  // Filter out excluded department
  const filteredData = useMemo(() => {
    return excludeId ? data.filter((item: any) => item.id !== excludeId) : data;
  }, [data, excludeId]);

  const handleSearch = useCallback(
    (search: string) => {
      searchData(search);
    },
    [searchData],
  );

  return (
    <BaseSelect
      data={filteredData}
      isLoading={isLoading}
      hasMore={hasMore}
      onLoadMore={loadMore}
      onSearch={handleSearch}
      displayFormatter={(item: any) => `${item.code} - ${item.name}`}
      valueField="id"
      value={value}
      onChange={onChange}
      isDisable={isDisable}
      placeholder={placeholder || t('common.departmentSelect.placeholder')}
      notFoundContent={isLoading ? t('common.departmentSelect.loading') : t('common.departmentSelect.noData')}
      allowClear={allowClear}
    />
  );
};

export default DepartmentSelect;
