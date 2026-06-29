import React, { useState, useEffect } from 'react';

export const LandingPage: React.FC = () => {
  const [animateStats, setAnimateStats] = useState(false);

  useEffect(() => {
    setTimeout(() => setAnimateStats(true), 500);
  }, []);

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", color: '#1a1a2e' }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1B4F72 0%, #0d2137 100%)',
        color: '#fff',
        padding: '80px 40px',
        textAlign: 'center',
      }}>
        <h1 style={{ fontSize: 48, fontWeight: 800, margin: 0 }}>
          OmniEnterprise
        </h1>
        <p style={{ fontSize: 22, marginTop: 16, opacity: 0.9 }}>
          The World's Most Advanced Enterprise POS Platform
        </p>
        <p style={{ fontSize: 16, marginTop: 8, opacity: 0.7, maxWidth: 600, margin: '16px auto' }}>
          Powering 20+ industries with AI-driven insights, offline-first architecture, 
          and enterprise-grade security. One platform, unlimited possibilities.
        </p>
        <div style={{ marginTop: 32, display: 'flex', gap: 16, justifyContent: 'center' }}>
          <button style={{
            backgroundColor: '#27ae60', color: '#fff', border: 'none',
            padding: '14px 32px', borderRadius: 8, fontSize: 16,
            fontWeight: 600, cursor: 'pointer',
          }}>
            Start Free Trial
          </button>
          <button style={{
            backgroundColor: 'transparent', color: '#fff', border: '2px solid #fff',
            padding: '14px 32px', borderRadius: 8, fontSize: 16,
            fontWeight: 600, cursor: 'pointer',
          }}>
            Watch Demo
          </button>
        </div>
      </div>

      {/* Stats Section */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 24, padding: '60px 40px', maxWidth: 1200, margin: '0 auto',
      }}>
        {[
          { label: 'Industries Supported', value: '20+' },
          { label: 'API Endpoints', value: '50+' },
          { label: 'Languages', value: '10' },
          { label: 'Uptime SLA', value: '99.95%' },
        ].map((stat, i) => (
          <div key={i} style={{
            textAlign: 'center', padding: 24,
            backgroundColor: '#f8f9fa', borderRadius: 12,
          }}>
            <div style={{
              fontSize: animateStats ? 42 : 0,
              fontWeight: 800, color: '#1B4F72',
              transition: 'all 0.5s ease',
              overflow: 'hidden',
            }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 14, color: '#666', marginTop: 8 }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Features Grid */}
      <div style={{ backgroundColor: '#f8f9fa', padding: '80px 40px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 700, marginBottom: 48 }}>
          Everything You Need to Run Your Business
        </h2>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 24, maxWidth: 1200, margin: '0 auto',
        }}>
          {[
            { icon: '🛒', title: 'Advanced POS', desc: 'Lightning-fast checkout with discounts, coupons, loyalty points, and gift cards.' },
            { icon: '📦', title: 'Inventory Control', desc: 'Multi-warehouse tracking, stock alerts, purchase orders, and batch management.' },
            { icon: '👥', title: 'Customer CRM', desc: 'Customer profiles, purchase history, loyalty tiers, and targeted marketing.' },
            { icon: '📊', title: 'AI Analytics', desc: 'Sales predictions, anomaly detection, customer segmentation, and health scores.' },
            { icon: '🍽️', title: 'Kitchen Display', desc: 'Real-time KDS with order status tracking and preparation timing.' },
            { icon: '🔄', title: 'Offline Sync', desc: 'Work without internet. Auto-syncs when connection restores.' },
            { icon: '🔌', title: 'Plugin Marketplace', desc: 'Extend functionality with third-party plugins and integrations.' },
            { icon: '🌍', title: 'Multi-Language', desc: '10 languages supported. Add custom translations easily.' },
            { icon: '🔒', title: 'Enterprise Security', desc: 'JWT, RBAC, AES-256 encryption, audit logs, and compliance ready.' },
          ].map((feature, i) => (
            <div key={i} style={{
              backgroundColor: '#fff', padding: 32, borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}>
              <div style={{ fontSize: 36 }}>{feature.icon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginTop: 16 }}>{feature.title}</h3>
              <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6, marginTop: 8 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Industries Section */}
      <div style={{ padding: '80px 40px', maxWidth: 1200, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 700, marginBottom: 48 }}>
          Trusted Across 20+ Industries
        </h2>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 16, textAlign: 'center',
        }}>
          {[
            'Retail', 'Restaurant', 'Pharmacy', 'Supermarket', 'Electronics',
            'Garments', 'Salon & Spa', 'Hotel', 'Fuel Station', 'Hospital',
            'Bakery & Café', 'Manufacturing', 'Wholesale', 'Repair Center', 'Rental',
          ].map((industry, i) => (
            <div key={i} style={{
              padding: '20px 12px', backgroundColor: '#f8f9fa',
              borderRadius: 8, fontSize: 14, fontWeight: 500,
            }}>
              {industry}
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1B4F72 0%, #0d2137 100%)',
        color: '#fff', padding: '80px 40px', textAlign: 'center',
      }}>
        <h2 style={{ fontSize: 36, fontWeight: 700 }}>
          Ready to Transform Your Business?
        </h2>
        <p style={{ fontSize: 18, opacity: 0.8, marginTop: 12, maxWidth: 500, margin: '12px auto' }}>
          Join thousands of businesses using OmniEnterprise to streamline operations and boost revenue.
        </p>
        <div style={{ marginTop: 32, display: 'flex', gap: 16, justifyContent: 'center' }}>
          <button style={{
            backgroundColor: '#27ae60', color: '#fff', border: 'none',
            padding: '16px 40px', borderRadius: 8, fontSize: 18,
            fontWeight: 600, cursor: 'pointer',
          }}>
            Get Started Free
          </button>
          <button style={{
            backgroundColor: 'transparent', color: '#fff', border: '2px solid #fff',
            padding: '16px 40px', borderRadius: 8, fontSize: 18,
            fontWeight: 600, cursor: 'pointer',
          }}>
            Schedule Demo
          </button>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        backgroundColor: '#0d2137', color: '#fff',
        padding: '40px', textAlign: 'center', fontSize: 14, opacity: 0.7,
      }}>
        <p>© 2026 OmniEnterprise. All rights reserved.</p>
        <p style={{ marginTop: 8 }}>
          contact@omnienterprise.com | +1 (555) 000-0000
        </p>
      </div>
    </div>
  );
};

export default LandingPage;