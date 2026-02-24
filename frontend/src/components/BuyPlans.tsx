import React, { useState, useEffect } from 'react';
import { api } from '../api/axios';

declare global {
    interface Window {
        Razorpay: any;
    }
}

interface Plan {
    id: string;
    name: string;
    price: number;
    currency: string;
    features: string[];
    duration: string;
}

interface BuyPlansProps {
    onBack: () => void;
}

export const BuyPlans: React.FC<BuyPlansProps> = ({ onBack }) => {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingPlan, setProcessingPlan] = useState<string | null>(null);
    const [paymentStatus, setPaymentStatus] = useState<{
        type: 'success' | 'error' | null;
        message: string;
    }>({ type: null, message: '' });

    useEffect(() => {
        fetchPlans();
        loadRazorpayScript();
    }, []);

    const loadRazorpayScript = () => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
    };

    const fetchPlans = async () => {
        try {
            const response = await api.get('/plans');
            if (response.data.success) {
                setPlans(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch plans:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price: number): string => {
        return `₹${(price / 100).toFixed(0)}`;
    };

    const handleBuyPlan = async (plan: Plan) => {
        setProcessingPlan(plan.id);
        setPaymentStatus({ type: null, message: '' });

        try {
            // Create order on backend
            const orderResponse = await api.post('/payment/create-order', {
                planId: plan.id,
                userId: 'user_' + Date.now() // Demo user ID
            });

            if (!orderResponse.data.success) {
                throw new Error(orderResponse.data.error || 'Failed to create order');
            }

            const { orderId, amount, currency, key } = orderResponse.data;

            // Open Razorpay checkout
            const options = {
                key: key,
                amount: amount,
                currency: currency,
                name: 'Creator Connect',
                description: `${plan.name} - ${plan.duration}`,
                order_id: orderId,
                handler: async function (response: any) {
                    // Verify payment on backend
                    try {
                        const verifyResponse = await api.post('/payment/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            planId: plan.id,
                            userId: 'user_' + Date.now()
                        });

                        if (verifyResponse.data.success) {
                            setPaymentStatus({
                                type: 'success',
                                message: `Payment successful! You have subscribed to ${plan.name}. Payment ID: ${response.razorpay_payment_id}`
                            });
                        } else {
                            setPaymentStatus({
                                type: 'error',
                                message: 'Payment verification failed. Please contact support.'
                            });
                        }
                    } catch (error) {
                        setPaymentStatus({
                            type: 'error',
                            message: 'Payment verification failed. Please contact support.'
                        });
                    }
                    setProcessingPlan(null);
                },
                prefill: {
                    name: 'Test User',
                    email: 'test@example.com',
                    contact: '9999999999'
                },
                notes: {
                    planId: plan.id,
                    planName: plan.name
                },
                theme: {
                    color: '#667eea'
                },
                modal: {
                    ondismiss: function () {
                        setProcessingPlan(null);
                        setPaymentStatus({
                            type: 'error',
                            message: 'Payment cancelled by user.'
                        });
                    }
                }
            };

            const razorpay = new window.Razorpay(options);
            razorpay.on('payment.failed', function (response: any) {
                setPaymentStatus({
                    type: 'error',
                    message: `Payment failed: ${response.error.description}`
                });
                setProcessingPlan(null);
            });
            razorpay.open();

        } catch (error: any) {
            console.error('Payment error:', error);
            setPaymentStatus({
                type: 'error',
                message: error.message || 'Failed to initiate payment. Please try again.'
            });
            setProcessingPlan(null);
        }
    };

    const getPlanBadge = (planId: string): string | null => {
        if (planId === 'pro') return 'POPULAR';
        if (planId === 'premium') return 'BEST VALUE';
        return null;
    };

    if (loading) {
        return (
            <div className="plans-loading">
                <div className="spinner"></div>
                <p>Loading plans...</p>
            </div>
        );
    }

    return (
        <div className="buy-plans-page">
            <button className="back-btn" onClick={onBack}>
                ← Back to Home
            </button>
            
            <div className="plans-header">
                <h1>Choose Your Plan</h1>
                <p className="plans-subtitle">
                    Select the perfect plan for your creative journey
                </p>
            </div>

            {paymentStatus.type && (
                <div className={`payment-status ${paymentStatus.type}`}>
                    <p>{paymentStatus.message}</p>
                </div>
            )}

            <div className="plans-grid">
                {plans.map((plan) => (
                    <div 
                        key={plan.id} 
                        className={`plan-card ${plan.id === 'pro' ? 'featured' : ''}`}
                    >
                        {getPlanBadge(plan.id) && (
                            <div className="plan-badge">{getPlanBadge(plan.id)}</div>
                        )}
                        <div className="plan-header">
                            <h2>{plan.name}</h2>
                            <div className="plan-price">
                                <span className="price">{formatPrice(plan.price)}</span>
                                <span className="duration">/{plan.duration}</span>
                            </div>
                        </div>
                        <ul className="plan-features">
                            {plan.features.map((feature, index) => (
                                <li key={index}>
                                    <span className="check-icon">✓</span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                        <button
                            className={`plan-buy-btn ${plan.id === 'pro' ? 'featured-btn' : ''}`}
                            onClick={() => handleBuyPlan(plan)}
                            disabled={processingPlan !== null}
                        >
                            {processingPlan === plan.id ? (
                                <>
                                    <span className="btn-spinner"></span>
                                    Processing...
                                </>
                            ) : (
                                `Get ${plan.name}`
                            )}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
