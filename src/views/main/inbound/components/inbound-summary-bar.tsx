import { Statistic } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { InboundType } from '~/api/inbound/types';
import { InboundStatus } from '~/api/inbound/types';

interface InboundSummaryBarProps {
  data: InboundType[];
  total: number;
}

export const InboundSummaryBar = ({ data, total }: InboundSummaryBarProps) => {
  const { t } = useTranslation();

  const counts = useMemo(() => {
    const initial = Object.values(InboundStatus).reduce(
      (acc, status) => {
        acc[status] = 0;
        return acc;
      },
      {} as Record<string, number>,
    );

    for (const row of data) {
      initial[row.status] = (initial[row.status] ?? 0) + 1;
    }
    return initial;
  }, [data]);

  return (
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
      <Statistic title={t('inbound.summary.total')} value={total} />
      {Object.values(InboundStatus).map(status => (
        <Statistic
          key={status}
          title={t(`inbound.status.${status}`)}
          value={counts[status] ?? 0}
        />
      ))}
    </div>
  );
};
