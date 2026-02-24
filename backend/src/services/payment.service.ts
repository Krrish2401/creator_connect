import type { Plan, Order, Payment, CreateOrderResponse, VerifyPaymentResponse } from '../types/payment.types';
import razorpayConfig from '../config/razorpay.config';

const plans: Plan[] = [
    {
        id: 'basic',
        name: 'Basic Plan',
        price: 29900, // ₹299
        currency: 'INR',
        duration: '1 Month',
        features: [
            '10 Uploads per month',
            'Basic Analytics',
            'Email Support',
            'Standard Quality'
        ]
    },
    {
        id: 'pro',
        name: 'Pro Plan',
        price: 59900, // ₹599
        currency: 'INR',
        duration: '1 Month',
        features: [
            '50 Uploads per month',
            'Advanced Analytics',
            'Priority Support',
            'HD Quality',
            'Custom Branding'
        ]
    },
    {
        id: 'premium',
        name: 'Premium Plan',
        price: 99900, // ₹999
        currency: 'INR',
        duration: '1 Month',
        features: [
            'Unlimited Uploads',
            'Real-time Analytics',
            '24/7 Support',
            '4K Quality',
            'Custom Branding',
            'API Access',
            'Team Collaboration'
        ]
    }
];

// In-memory storage for demo
const orders: Map<string, Order> = new Map();
const payments: Map<string, Payment> = new Map();

class PaymentService {
    getPlans(): Plan[] {
        return plans;
    }

    getPlanById(planId: string): Plan | undefined {
        return plans.find(p => p.id === planId);
    }

    async createOrder(planId: string, userId?: string): Promise<CreateOrderResponse> {
        const plan = this.getPlanById(planId);
        
        if (!plan) {
            return { success: false, error: 'Plan not found' };
        }

        try {
            // Create Razorpay order using fetch API
            const auth = Buffer.from(`${razorpayConfig.keyId}:${razorpayConfig.keySecret}`).toString('base64');
            
            const response = await fetch('https://api.razorpay.com/v1/orders', {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    amount: plan.price,
                    currency: plan.currency,
                    receipt: `receipt_${Date.now()}`,
                    notes: {
                        planId: plan.id,
                        planName: plan.name,
                        userId: userId || 'anonymous'
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Razorpay order creation failed:', errorData);
                return { success: false, error: 'Failed to create order' };
            }

            const razorpayOrder = await response.json() as { id: string };
            
            // Store order locally
            const order: Order = {
                id: crypto.randomUUID(),
                razorpayOrderId: razorpayOrder.id,
                planId: plan.id,
                amount: plan.price,
                currency: plan.currency,
                status: 'created',
                userId,
                createdAt: Date.now()
            };
            
            orders.set(razorpayOrder.id, order);

            return {
                success: true,
                orderId: razorpayOrder.id,
                amount: plan.price,
                currency: plan.currency,
                key: razorpayConfig.keyId
            };

        } catch (error) {
            console.error('Error creating order:', error);
            return { success: false, error: 'Failed to create order' };
        }
    }

    async verifyPayment(
        razorpayOrderId: string,
        razorpayPaymentId: string,
        razorpaySignature: string,
        planId: string,
        userId?: string
    ): Promise<VerifyPaymentResponse> {
        try {
            // Verify signature
            const text = `${razorpayOrderId}|${razorpayPaymentId}`;
            const encoder = new TextEncoder();
            const keyData = encoder.encode(razorpayConfig.keySecret);
            const msgData = encoder.encode(text);
            
            // Import key for HMAC
            const cryptoKey = await crypto.subtle.importKey(
                'raw',
                keyData,
                { name: 'HMAC', hash: 'SHA-256' },
                false,
                ['sign']
            );
            
            // Generate signature
            const signature = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
            const generatedSignature = Array.from(new Uint8Array(signature))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');

            if (generatedSignature !== razorpaySignature) {
                console.error('Signature verification failed');
                return { success: false, error: 'Payment verification failed' };
            }

            // Update order status
            const order = orders.get(razorpayOrderId);
            if (order) {
                order.status = 'paid';
            }

            // Store payment
            const payment: Payment = {
                id: crypto.randomUUID(),
                orderId: razorpayOrderId,
                razorpayPaymentId,
                razorpayOrderId,
                planId,
                amount: order?.amount || 0,
                currency: order?.currency || 'INR',
                status: 'success',
                userId,
                paidAt: Date.now()
            };
            
            payments.set(razorpayPaymentId, payment);

            console.log(`Payment successful! Payment ID: ${razorpayPaymentId}`);

            return {
                success: true,
                message: 'Payment verified successfully',
                paymentId: razorpayPaymentId
            };

        } catch (error) {
            console.error('Payment verification error:', error);
            return { success: false, error: 'Payment verification failed' };
        }
    }

    getPaymentHistory(userId?: string): Payment[] {
        const allPayments = Array.from(payments.values());
        if (userId) {
            return allPayments.filter(p => p.userId === userId);
        }
        return allPayments;
    }

    getOrder(orderId: string): Order | undefined {
        return orders.get(orderId);
    }
}

export const paymentService = new PaymentService();
