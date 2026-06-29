import React from 'react';

export const PricingPage: React.FC = () => {
  const plans = [
    {
      name: 'Starter',
      price: '$49',
      period: '/month',
      description: 'Perfect for small businesses',
      features: [
        '1 Store Location',
        'Up to 5 Users',
        'Basic POS Features',
        'Inventory Management',
        'Email Support',
        '1,000 Products',
      ],
      color: '#1B4F72',
      cta: 'Start Free Trial',
    },
    {
      name: 'Professional',
      price: '$149',
      period: '/month',
      description: 'For growing businesses',
      features: [
        'Up to 10 Locations',
        'Unlimited Users',
        'Advanced POS + KDS',
        'Loyalty & Gift Cards',
        'Priority Support',
        'API Access',
        'E-commerce Integration',
        '50,000 Products',
      ],
      color: '#27ae60',
      cta: 'Start Free Trial',
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For large organizations',
      features: [
        'Unlimited Locations',
        'Unlimited Users',
        'All Features Included',
        'White-Label Option',
        'Dedicated Support',
        'Custom Integrations',
        'SLA Guarantee',
        'Unlimited Products',
        'On-Premise Option',
      ],
      color: '#8e44ad',
      cta: 'Contact Sales',
    },
  ];

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", padding: '80px 40px', backgroundColor: '#f8f9fa' }}>
      <div style={{ textAlign: 'center', marginBottom: 60 }}>
        <h1 style={{ fontSize: 42, fontWeight: 800, color: '#1a1a2e' }}>
          Simple, Transparent Pricing
        </h1>
        <p style={{ fontSize: 18, color: '#666', marginTop: 12 }}>
          Choose the plan that fits your business. No hidden fees.
        </p>
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 32, maxWidth: 1100, margin: '0 auto',
      }}>
        {plans.map((plan, i) => (
          <div key={i} style={{
            backgroundColor: '#fff',
            borderRadius: 16,
            padding: '40px 32px',
            boxShadow: plan.popular ? '0 8px 32px rgba(39,174,96,0.2)' : '0 2px 8px rgba(0,0,0,0.06)',
            border: plan.popular ? '2px solid #27ae60' : '1px solid #eee',
            position: 'relative',
          }}>
            {plan.popular && (
              <div style={{
                position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                backgroundColor: '#27ae60', color: '#fff', padding: '4px 20px',
                borderRadius: 20, fontSize: 14, fontWeight: 600,
              }}>
                Most Popular
              </div>
            )}
            <h3 style={{ fontSize: 22, fontWeight: 700, color: plan.color }}>{plan.name}</h3>
            <div style={{ marginTop: 16 }}>
              <span style={{ fontSize: 48, fontWeight: 800 }}>{plan.price}</span>
              <span style={{ fontSize: 18, color: '#999' }}>{plan.period}</span>
            </div>
            <p style={{ color: '#666', marginTop: 8 }}>{plan.description}</p>
            <ul style={{ listStyle: 'none', padding: 0, marginTop: 32 }}>
              {plan.features.map((feature, j) => (
                <li key={j} style={{
                  padding: '8px 0', borderBottom: '1px solid #f0f0f0',
                  fontSize: 14, color: '#333',
                }}>
                  ✅ {feature}
                </li>
              ))}
            </ul>
            <button style={{
              width: '100%', marginTop: 32,
              backgroundColor: plan.popular ? '#27ae60' : plan.color,
              color: '#fff', border: 'none',
              padding: '14px', borderRadius: 8, fontSize: 16,
              fontWeight: 600, cursor: 'pointer',
            }}>
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PricingPage;