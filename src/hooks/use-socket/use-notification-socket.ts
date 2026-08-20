import { useSocket } from './use-socket';

/**
 * Hook dùng chung cho việc kết nối WebSocket (Socket.IO).
 * Hỗ trợ dynamic import socket.io-client để tránh lỗi build khi chưa cài thư viện.
 *
 * @param options Cấu hình socket bao gồm namespace, query, events.
 */

type Handler = (payload: any) => void;

/**
 * Hook chuyên biệt cho Notification (Dùng chung cho mọi project)
 * Giữ nguyên input signature cũ để không leak lỗi logic ở các component đang dùng.
 */
export function useNotificationSocket({
  enabled = true,
  userName,
  onMessage,
}: {
  enabled?: boolean;
  userName?: string;
  onMessage: Handler;
}) {
  return useSocket({
    enabled: enabled && !!userName,
    namespace: 'notification',
    query: { userName },
    events: {
      'notification:new': onMessage,
    },
  });
}
