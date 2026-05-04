import { useEffect, useRef } from 'react';

export const useWebSocket = (url) => {
  const ws = useRef(null);

  useEffect(() => {
    if (!url) return;
    ws.current = new WebSocket(url);
    ws.current.onopen = () => console.log('WebSocket connected');
    ws.current.onclose = () => console.log('WebSocket disconnected');
    return () => {
      ws.current.close();
    };
  }, [url]);

  return ws.current;
};