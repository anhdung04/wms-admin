import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Dropdown, List, Space } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { notificationApi } from '~/api/notifications';
import { NotificationItem } from '~/api/notifications/types';
import { useNotificationSocket } from '~/hooks/use-socket/use-notification-socket';

const NOTIFICATION_LIST_PATH = '/notifications';

/**
 * Notification bell hiển thị trong header.
 * Poll unread-count mỗi 30s. Khi có WebSocket gateway hoàn thiện ở BE,
 * chuyển sang subscribe realtime để bỏ polling.
 */
export function NotificationBell() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);

  const loadCount = async () => {
    try {
      const res = await notificationApi.unreadCount();
      setCount(res?.count ?? 0);
    } catch {
      // silent
    }
  };

  const loadPreview = async () => {
    try {
      const res = await notificationApi.list({ pageIndex: 1, pageSize: 5, unreadOnly: true });
      setItems((res as any) ?? []);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadCount();
    // Polling fallback — khi WebSocket không connect được vẫn đảm bảo eventual consistency.
    const t = setInterval(loadCount, 30_000);
    return () => clearInterval(t);
  }, []);

  // Realtime subscription (ưu tiên hơn polling).
  const userName = localStorage.getItem('userName') || undefined;
  useNotificationSocket({
    enabled: !!userName,
    userName,
    onMessage: () => {
      setCount(c => c + 1);
    },
  });

  const dropdownContent = (
    <div style={{ width: 360, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.15)', borderRadius: 8 }}>
      <List
        dataSource={items}
        locale={{ emptyText: t('alert.empty') }}
        renderItem={it => (
          <List.Item style={{ padding: 12, cursor: 'pointer' }} onClick={() => navigate(NOTIFICATION_LIST_PATH)}>
            <List.Item.Meta title={it.title} description={it.message} />
          </List.Item>
        )}
      />
      <div style={{ padding: 12, textAlign: 'center', borderTop: '1px solid #f0f0f0' }}>
        <Button type="link" onClick={() => navigate(NOTIFICATION_LIST_PATH)}>
          {t('alert.viewAll')}
        </Button>
      </div>
    </div>
  );

  return (
    <Dropdown
      trigger={['click']}
      onOpenChange={open => {
        if (open) loadPreview();
      }}
      popupRender={() => dropdownContent}
    >
      <Space>
        <Badge count={count} size="small">
          <Button type="text" icon={<BellOutlined />} />
        </Badge>
      </Space>
    </Dropdown>
  );
}

export default NotificationBell;
