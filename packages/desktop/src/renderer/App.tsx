import React from 'react';

export const App: React.FC = () => {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>OmniEnterprise</h1>
      <p>Enterprise Business Management Platform</p>
      <hr />
      <h2>Quick Links</h2>
      <ul>
        <li><a href="http://localhost:3000/api/health" target="_blank">API Health Check</a></li>
        <li><a href="http://localhost:3000/api/docs" target="_blank">API Documentation</a></li>
      </ul>
    </div>
  );
};