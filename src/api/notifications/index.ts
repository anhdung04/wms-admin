import type { NotificationItem } from '~/api/notifications/types';
import { fakeApiConnector } from '~/connectors';

const ENDPOINT = {
  LIST: 'api/notifications',
  UNREAD_COUNT: 'api/notifications/unread-count',
};

class NotificationApi {
  list(params?: any) {
    return fakeApiConnector.get<NotificationItem[]>(ENDPOINT.LIST);
  }

  unreadCount() {
    return fakeApiConnector.get<{ count: number }>(ENDPOINT.UNREAD_COUNT);
  }
}

export const notificationApi = new NotificationApi();
