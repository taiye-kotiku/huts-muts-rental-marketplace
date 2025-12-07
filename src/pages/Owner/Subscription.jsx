import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function OwnerSubscription() {
  const [planSelected, setPlanSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      listings: 3,
      features: ['Up to 3 listings', 'SMS notifications', 'Email support']
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 29,
      listings: 20,
      features: ['Up to 20 listings', 'SMS + Email notifications', 'Priority support', 'Advanced analytics']
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 99,
      listings: 'Unlimited',
      features: ['Unlimited listings', 'SMS + Email notifications', 'Dedicated support', 'Custom integrations']
    }
  ];

  const handleSubscribe = async (plan) => {
    setLoading(true);
    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      // In production, call your backend to create Stripe session
      // For now, just update the subscription status
      const { error } = await supabase
        .from('owners')
        .update({ subscription_status: plan === 'free' ? 'inactive' : 'active' })
        .eq('id', userId);

      if (error) throw error;
      setPlanSelected(plan);
      alert(`Successfully subscribed to ${plan} plan!`);
    } catch (error) {
      console.error('Error subscribing:', error);
      alert('Subscription failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Subscription Plans</h1>

      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-2xl font-bold mb-2">{plan.name}</h2>
            <p className="text-4xl font-bold text-blue-600 mb-6">
              ${plan.price}<span className="text-lg text-gray-600">/mo</span>
            </p>
            <ul className="mb-8 space-y-2">
              {plan.features.map((feature, idx) => (
                <li key={idx} className="text-gray-700 flex items-center">
                  <span className="text-green-500 mr-2">✓</span> {feature}
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleSubscribe(plan.id)}
              disabled={loading || planSelected === plan.id}
              className={`w-full py-2 rounded font-semibold text-white ${
                planSelected === plan.id
                  ? 'bg-green-500'
                  : 'bg-blue-500 hover:bg-blue-600'
              } disabled:opacity-50`}
            >
              {planSelected === plan.id ? 'Current Plan' : 'Choose Plan'}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-12 bg-blue-50 p-8 rounded-lg">
        <h3 className="text-2xl font-semibold mb-4">Billing Details</h3>
        <p className="text-gray-700">
          Your subscription will be billed monthly to your Stripe account. You can upgrade or downgrade your plan at any time.
        </p>
      </div>
    </div>
  );
}
