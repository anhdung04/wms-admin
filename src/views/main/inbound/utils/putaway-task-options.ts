import { QcStatus, PutawayTaskStatus } from '~/api/inbound/types';
import type { PutawayTaskType } from '~/api/inbound/types';

export const getPendingQcTasks = (tasks?: PutawayTaskType[]) =>
  (tasks ?? []).filter(task => task.qcStatus === QcStatus.PENDING);

export const getReadyPutawayTasks = (tasks?: PutawayTaskType[]) =>
  (tasks ?? []).filter(
    task =>
      task.qcStatus === QcStatus.PASSED && task.status === PutawayTaskStatus.PENDING,
  );

export const formatPutawayTaskLabel = (task: PutawayTaskType) => {
  const lpn = task.lpn?.lpnNumber ?? task.lpnId.slice(0, 8);
  const product = task.inboundItem?.product
    ? `${task.inboundItem.product.sku} - ${task.inboundItem.product.name}`
    : task.inboundItemId.slice(0, 8);
  return `${lpn} · ${product} · ${task.quantity}`;
};
