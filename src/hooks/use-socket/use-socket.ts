import { useEffect, useRef } from 'react';

/**
 * Hook dùng chung cho việc kết nối WebSocket (Socket.IO).
 * Hỗ trợ dynamic import socket.io-client để tránh lỗi build khi chưa cài thư viện.
 *
 * @param options Cấu hình socket bao gồm namespace, query, events.
 */

type Handler = (payload: any) => void;

export interface UseSocketOptions {
  /** Cho phép/Tắt kết nối */
  enabled?: boolean;
  /** Namespace (Path) của websocket backend. Ví dụ: 'notifications', 'chat'. */
  namespace?: string;
  /** Các tham số truyền vào qua handshake auth (token, v.v.) */
  auth?: Record<string, any>;
  /** Các tham số truyền vào qua query string (auth, v.v.) */
  query?: Record<string, any>;
  /** Danh sách các event cần lắng nghe: { [eventName]: handler } */
  events?: Record<string, Handler>;
  /** Callback khi connect thành công */
  onConnect?: () => void;
  /** Callback khi disconnect */
  onDisconnect?: () => void;
}

/**
 * Hook tổng quát cho WebSocket
 */
export function useSocket({
  enabled = true,
  namespace = '',
  auth,
  query = {},
  events = {},
  onConnect,
  onDisconnect,
}: UseSocketOptions) {
  const socketRef = useRef<any>(null);

  useEffect(() => {
    if (!enabled) return;
    let mounted = true;

    // Sử dụng dynamic import để bảo đảm frontend vẫn chạy nếu môi trường dev chưa cài socket.io-client
    (async () => {
      try {
        const mod: any = await import(/* @vite-ignore */ 'socket.io-client');
        if (!mounted) return;
        const io = mod.io || mod.default;

        // Lấy base url từ env (ưu tiên VITE_ROOT_API_BASE_URL -> VITE_API_BASE_URL -> origin)
        const env = (import.meta as any).env;
        const base = env?.VITE_ROOT_API_BASE_URL;

        // Chuẩn hóa namespace (key trong bản cũ)
        const ns = namespace ? (namespace.startsWith('/') ? namespace : `/${namespace}`) : '';
        const url = `${base}${ns}`;

        const socket = io(url, {
          auth,
          query,
          transports: ['websocket'],
          autoConnect: true,
          reconnection: true,
        });

        socket.on('connect', () => {
          onConnect?.();
        });

        socket.on('disconnect', () => {
          onDisconnect?.();
        });

        // Đăng ký toàn bộ event được truyền vào
        Object.entries(events).forEach(([event, handler]) => {
          socket.on(event, handler);
        });

        socketRef.current = socket;
      } catch (err) {
        // Fallback im lặng nếu chưa cài thư viện socket.io-client
        console.warn(`[socket] socket.io-client not found or failed for namespace: ${namespace}.`, err);
      }
    })();

    return () => {
      mounted = false;
      if (socketRef.current) {
        // Hủy đăng ký toàn bộ event trước khi đóng kết nối
        Object.keys(events).forEach(event => {
          socketRef.current.off(event);
        });
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, namespace, JSON.stringify(query)]); // Monitor changes qua query stringified

  return socketRef.current;
}
