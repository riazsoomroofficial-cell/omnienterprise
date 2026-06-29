import React, { useState, useEffect } from 'react';

interface DashboardData {
  todaySales: number;
  totalRevenue: string;
  totalCustomers: number;
  totalProducts: number;
  pendingOrders: number;
  recentSales: any[];
}

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [metricsRes, reportsRes] = await Promise.all([
        fetch('http://localhost:3000/api/monitoring/metrics'),
        fetch('http://localhost:3000/api/advanced-reports/dashboard'),
      ]);

      const metrics = await metricsRes.json();
      const reports = await reportsRes.json();

      setData({
        todaySales: metrics.todaySales || 0,
        totalRevenue: reports.today?.revenue || '0',
        totalCustomers: metrics.activeUsers || 0,
        totalProducts: metrics.totalProducts || 0,
        pendingOrders: metrics.pendingSyncs || 0,
        recentSales: [],
      });
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 20 }}>Loading dashboard...</div>;
  }

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif' }}>
      <h1>OmniEnterprise Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 20 }}>
        <div style={cardStyle}>
          <h3>Today's Sales</h3>
          <p style={bigNumberStyle}>{data?.todaySales || 0}</p>
        </div>
        <div style={cardStyle}>
          <h3>Revenue</h3>
          <p style={bigNumberStyle}>${data?.totalRevenue || '0.00'}</p>
        </div>
        <div style={cardStyle}>
          <h3>Customers</h3>
          <p style={bigNumberStyle}>{data?.totalCustomers || 0}</p>
        </div>
        <div style={cardStyle}>
          <h3>Products</h3>
          <p style={bigNumberStyle}>{data?.totalProducts || 0}</p>
        </div>
      </div>

      <div style={{ marginTop: 30 }}>
        <h2>Quick Actions</h2>
        <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
          <button style={buttonStyle} onClick={() => window.open('http://localhost:3000/api/docs')}>
            API Documentation
          </button>
          <button style={buttonStyle} onClick={() => alert('POS Terminal opened')}>
            Open POS Terminal
          </button>
          <button style={buttonStyle} onClick={() => alert('Reports opened')}>
            View Reports
          </button>
        </div>
      </div>
    </div>
  );
};

const cardStyle: React.CSSProperties = {
  backgroundColor: '#fff',
  padding: 20,
  borderRadius: 8,
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  textAlign: 'center',
};

const bigNumberStyle: React.CSSProperties = {
  fontSize: 36,
  fontWeight: 'bold',
  color: '#1B4F72',
  margin: '10px 0',
};

const buttonStyle: React.CSSProperties = {
  padding: '12px 24px',
  backgroundColor: '#1B4F72',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontSize: 14,
};

export default Dashboard;