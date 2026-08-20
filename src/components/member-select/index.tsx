import { useTranslation } from 'react-i18next';
import { BaseSelect } from '~/components';
import { useMember } from '~/hooks/use-master-data/use-member';

interface MemberSelectProps {
  onChange?: (value: any, item?: any) => void;
  isDisable?: boolean;
  value?: any;
  placeholder?: string;
  allStatus?: boolean;
}

const MemberSelect = ({ onChange, isDisable = false, value, placeholder, allStatus = false }: MemberSelectProps) => {
  const { t } = useTranslation();
  const { data, isLoading, hasMore, loadMore, searchData } = useMember(allStatus);

  return (
    <BaseSelect
      data={data}
      isLoading={isLoading}
      hasMore={hasMore}
      onLoadMore={loadMore}
      onSearch={searchData}
      displayFormatter={(item: any) => item.fullName}
      valueField="id"
      value={value}
      onChange={onChange}
      isDisable={isDisable}
      placeholder={placeholder || t('common.memberSelect.placeholder')}
      notFoundContent={isLoading ? t('common.memberSelect.loading') : t('common.memberSelect.noData')}
      showSearch
    />
  );
};

export { MemberSelect };
export default MemberSelect;
