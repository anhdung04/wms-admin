export interface NotificationItem {
  id?: string;
  title: string;
  message?: string;
  body?: string;
  avatar?: string;
  date?: string;
  createdDate?: string;
  isRead?: boolean;
  readAt?: string;
  referenceType?: string;
  referenceId?: string;
  channels?: string[];
}

export interface ListNotificationParams {
  pageIndex?: number;
  pageSize?: number;
  unreadOnly?: boolean;
}

export interface NotificationListResponse {
  data: NotificationItem[];
  total: number;
}
