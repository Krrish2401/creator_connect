export interface Plan {
    id: string;
    name: string;
    price: number;
    currency: string;
    features: string[];
    duration: string;
}

export interface CreateOrderRequest {
    planId: string;
    userId?: string;
}

export interface CreateOrderResponse {
    success: boolean;
    orderId?: string;
    amount?: number;
    currency?: string;
    key?: string;
    error?: string;
}

export interface VerifyPaymentRequest {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    planId: string;
    userId?: string;
}

export interface VerifyPaymentResponse {
    success: boolean;
    message?: string;
    error?: string;
    paymentId?: string;
}

export interface Order {
    id: string;
    razorpayOrderId: string;
    planId: string;
    amount: number;
    currency: string;
    status: 'created' | 'paid' | 'failed';
    userId?: string;
    createdAt: number;
}

export interface Payment {
    id: string;
    orderId: string;
    razorpayPaymentId: string;
    razorpayOrderId: string;
    planId: string;
    amount: number;
    currency: string;
    status: 'success' | 'failed';
    userId?: string;
    paidAt: number;
}
