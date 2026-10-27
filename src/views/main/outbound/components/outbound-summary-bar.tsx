import { Statistic } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { OutboundType } from '~/api/outbound/types';
import { OutboundStatus } from '~/api/outbound/types';

interface OutboundSummaryBarProps {
  data: OutboundType[];
  total: number;
}

export const OutboundSummaryBar = ({ data, total }: OutboundSummaryBarProps) => {
  const { t } = useTranslation();

  const counts = useMemo(() => {
    const initial: Record<string, number> = {
      [OutboundStatus.PENDING]: 0,
      [OutboundStatus.ALLOCATED]: 0,
      [OutboundStatus.PICKED]: 0,
      [OutboundStatus.PACKED]: 0,
      [OutboundStatus.SHIPPED]: 0,
      [OutboundStatus.CANCELLED]: 0,
    };

    for (const row of data) {
      if (initial[row.status] !== undefined) {
        initial[row.status] += 1;
      }
    }
    return initial;
  }, [data]);

  return (
    <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7">
      <Statistic title={t('outbound.summary.total')} value={total} />
      <Statistic
        title={t('outbound.summary.pending')}
        value={counts[OutboundStatus.PENDING] ?? 0}
        valueStyle={{ color: '#d48806' }}
      />
      <Statistic
        title={t('outbound.summary.allocated')}
        value={counts[OutboundStatus.ALLOCATED] ?? 0}
        valueStyle={{ color: '#1677ff' }}
      />
      <Statistic
        title={t('outbound.summary.picked')}
        value={counts[OutboundStatus.PICKED] ?? 0}
        valueStyle={{ color: '#722ed1' }}
      />
      <Statistic
        title={t('outbound.summary.packed')}
        value={counts[OutboundStatus.PACKED] ?? 0}
        valueStyle={{ color: '#13c2c2' }}
      />
      <Statistic
        title={t('outbound.summary.shipped')}
        value={counts[OutboundStatus.SHIPPED] ?? 0}
        valueStyle={{ color: '#52c41a' }}
      />
      <Statistic
        title={t('outbound.summary.cancelled')}
        value={counts[OutboundStatus.CANCELLED] ?? 0}
        valueStyle={{ color: '#ff4d4f' }}
      />
    </div>
  );
};
