import type {
  ListNotificationParams,
  NotificationListResponse,
} from './types';
import { rootApiConnector } from '~/connectors';

const BASE = 'api/client/notifications';

const ENDPOINT = {
  LIST: BASE,
  UNREAD_COUNT: `${BASE}/unread-count`,
  READ: `${BASE}/read`,
  READ_ALL: `${BASE}/read-all`,
  TEST_EMIT: `${BASE}/test-emit`,
};

class NotificationApi {
  list(params?: ListNotificationParams) {
    return rootApiConnector.get<NotificationListResponse>(ENDPOINT.LIST, {
      params,
    });
  }

  unreadCount() {
    return rootApiConnector.post<{ count: number }>(ENDPOINT.UNREAD_COUNT);
  }

  markRead(ids: string[]) {
    return rootApiConnector.post<{ success: boolean }>(ENDPOINT.READ, { ids });
  }

  markAllRead() {
    return rootApiConnector.post<{ success: boolean }>(ENDPOINT.READ_ALL);
  }

  testEmit(data: { title: string; body: string; recipientUserId?: string }) {
    return rootApiConnector.post(ENDPOINT.TEST_EMIT, data);
  }
}

export const notificationApi = new NotificationApi();
