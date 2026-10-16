import { useSocket } from './use-socket';
import { useAuthStore } from '~/store';

type Handler = (payload: any) => void;

interface UseNotificationSocketOptions {
  enabled?: boolean;
  token?: string;
  userName?: string;
  onMessage: Handler;
}

/**
 * Hook chuyên biệt cho Notification Realtime (WebSocket Socket.IO)
 * Kết nối tới namespace `/notifications` trên wms_api kèm JWT auth token.
 */
export function useNotificationSocket({
  enabled = true,
  token,
  userName,
  onMessage,
}: UseNotificationSocketOptions) {
  const storeToken = useAuthStore(state => state.accessToken) || undefined;
  const authToken = token || storeToken;

  return useSocket({
    enabled: enabled && Boolean(authToken || userName),
    namespace: 'notifications',
    auth: authToken ? { token: authToken } : undefined,
    query: userName ? { userName } : undefined,
    events: {
      'notification:new': onMessage,
    },
  });
}
