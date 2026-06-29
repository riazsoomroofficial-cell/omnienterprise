import React, { useState, useEffect, useRef } from 'react';

interface SaleEvent {
  type: string;
  event: string;
  data: any;
  timestamp: string;
}

export const RealTimeDashboard: React.FC = () => {
  const [events, setEvents] = useState<SaleEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    connectWebSocket();
    return () => {
      wsRef.current?.close();
    };
  }, []);

  const connectWebSocket = () => {
    const ws = new WebSocket('ws://localhost:3000?tenantId=default&deviceId=dashboard');
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setEvents((prev) => [data, ...prev].slice(0, 50));
      } catch (error) {
        console.error('Invalid message:', error);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      setTimeout(connectWebSocket, 3000);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  };

  return (
    <div style={{ padding: 20, fontFamily: 'Arial' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Real-Time Dashboard</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 12, height: 12, borderRadius: '50%',
            backgroundColor: connected ? '#27ae60' : '#e74c3c',
          }} />
          <span>{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 20 }}>
        <div style={{ ...cardStyle, backgroundColor: '#e8f5e9' }}>
          <h3>Total Events</h3>
          <p style={{ fontSize: 36, fontWeight: 'bold', color: '#27ae60' }}>{events.length}</p>
        </div>
        <div style={{ ...cardStyle, backgroundColor: '#e3f2fd' }}>
          <h3>Connection</h3>
          <p style={{ fontSize: 24, fontWeight: 'bold', color: '#1B4F72' }}>
            {connected ? 'Active' : 'Offline'}
          </p>
        </div>
        <div style={{ ...cardStyle, backgroundColor: '#fff3e0' }}>
          <h3>Last Event</h3>
          <p style={{ fontSize: 14, color: '#f39c12' }}>
            {events[0]?.event || 'None'}
          </p>
        </div>
        <div style={{ ...cardStyle, backgroundColor: '#fce4ec' }}>
          <h3>Alerts</h3>
          <p style={{ fontSize: 24, fontWeight: 'bold', color: '#e74c3c' }}>0</p>
        </div>
      </div>

      <div style={{ marginTop: 30 }}>
        <h2>Live Event Feed</h2>
        <div style={{ maxHeight: 400, overflow: 'auto', backgroundColor: '#1a1a2e', borderRadius: 8, padding: 16 }}>
          {events.map((event, index) => (
            <div key={index} style={{
              padding: '8px 0', borderBottom: '1px solid #333',
              fontFamily: 'monospace', fontSize: 13, color: '#00ff88',
            }}>
              <span style={{ color: '#888' }}>{new Date(event.timestamp).toLocaleTimeString()}</span>
              {' '}
              <span style={{ color: '#ff6b6b' }}>[{event.event}]</span>
              {' '}
              <span style={{ color: '#ffd93d' }}>{JSON.stringify(event.data).substring(0, 80)}</span>
            </div>
          ))}
          {events.length === 0 && (
            <p style={{ color: '#888', textAlign: 'center' }}>Waiting for events...</p>
          )}
        </div>
      </div>
    </div>
  );
};

const cardStyle: React.CSSProperties = {
  padding: 20,
  borderRadius: 12,
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
};