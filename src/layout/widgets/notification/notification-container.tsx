import type { ButtonProps } from 'antd';
import type { NotificationItem } from '~/api/notifications/types';
import { useCallback, useEffect, useState } from 'react';
import { NotificationPopup } from './index';
import { notificationApi } from '~/api/notifications';
import { useNotificationSocket } from '~/hooks/use-socket/use-notification-socket';

export function NotificationContainer({ ...restProps }: ButtonProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await notificationApi.list({ pageIndex: 1, pageSize: 20 });
      const items = Array.isArray(res) ? res : res?.data ?? [];
      const mapped = items.map(item => ({
        ...item,
        message: item.message || item.body || '',
        date: item.date || (item.createdDate ? new Date(item.createdDate).toLocaleTimeString() : ''),
        isRead: item.isRead ?? Boolean(item.readAt),
      }));
      setNotifications(mapped);
    } catch {
      // silent on network error
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    // Polling fallback mỗi 30s
    const timer = setInterval(loadNotifications, 30_000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  // Lắng nghe realtime qua WebSocket
  useNotificationSocket({
    onMessage: (payload: any) => {
      const newItem: NotificationItem = {
        id: payload.id,
        title: payload.title,
        message: payload.body,
        body: payload.body,
        date: new Date().toLocaleTimeString(),
        isRead: false,
      };
      setNotifications(prev => [newItem, ...prev.filter(n => n.id !== newItem.id)]);
    },
  });

  const handleEventChange = async (event: string, item?: NotificationItem) => {
    if (event === 'makeAll') {
      try {
        await notificationApi.markAllRead();
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      } catch (err) {
        console.error('Failed to mark all as read', err);
      }
    } else if (event === 'read' && item?.id) {
      try {
        await notificationApi.markRead([item.id]);
        setNotifications(prev =>
          prev.map(n => (n.id === item.id ? { ...n, isRead: true } : n)),
        );
      } catch (err) {
        console.error('Failed to mark notification as read', err);
      }
    }
  };

  return (
    <NotificationPopup
      notifications={notifications}
      onEventChange={handleEventChange}
      {...restProps}
    />
  );
}
