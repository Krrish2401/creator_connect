import { uploadService } from './src/services/upload.service';
import { chatService } from './src/services/chat.service';
import { paymentService } from './src/services/payment.service';
import { join } from 'path';
import type { ServerWebSocket } from 'bun';

const wsUserMap = new WeakMap<ServerWebSocket, string>();
console.log("starting")


Bun.serve({
    port: 3000,
    async fetch(req, server) {
        const url = new URL(req.url);
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        };
        if (req.method === 'OPTIONS') {
            return new Response(null, { status: 204, headers: corsHeaders });
        }
        if (url.pathname.startsWith('/uploads/')) {
            const filename = url.pathname.replace('/uploads/', '');
            const filepath = join(uploadService.getUploadDir(), filename);
            const file = Bun.file(filepath);
            if (await file.exists()) {
                return new Response(file, {
                    headers: {
                        ...corsHeaders,
                        'Content-Type': file.type,
                    }
                });
            }
            return new Response('File not found', {
                status: 404,
                headers: corsHeaders,
            });
        }

        if (url.pathname === '/api/images' && req.method === 'GET') {
            const images = await uploadService.getAllImages();
            return new Response(JSON.stringify({ success: true, data: images }), {
                status: 200,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        if (url.pathname === '/api/upload' && req.method === 'POST') {
            try {
                const formData = await req.formData();
                const file = formData.get('picture');
                const title = formData.get('title');
                const description = formData.get('description');
                const publisherId = formData.get('publisherId');
                const publisherName = formData.get('publisherName');
                if (!file || !(file instanceof File)) {
                    return new Response(JSON.stringify({ success: false, error: 'No file uploaded' }), {
                        status: 400,
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                    });
                }
                const result = await uploadService.saveFile(
                    file,
                    typeof title === 'string' ? title : '',
                    typeof description === 'string' ? description : '',
                    typeof publisherId === 'string' ? publisherId : '',
                    typeof publisherName === 'string' ? publisherName : ''
                );
                return new Response(JSON.stringify(result), {
                    status: result.success ? 200 : 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            } catch (error) {
                return new Response(JSON.stringify({ success: false, error: 'Upload failed' }), {
                    status: 500,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }
        }

        if (
            server.upgrade &&
            url.pathname === '/api/chat' &&
            req.headers.get('upgrade')?.toLowerCase() === 'websocket'
        ) {
            if (server.upgrade(req)) {
                return;
            }
            return new Response('WebSocket upgrade failed', { status: 500 });
        }

        // Payment Routes
        // Get all plans
        if (url.pathname === '/api/plans' && req.method === 'GET') {
            const plans = paymentService.getPlans();
            return new Response(JSON.stringify({ success: true, data: plans }), {
                status: 200,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        // Create order
        if (url.pathname === '/api/payment/create-order' && req.method === 'POST') {
            try {
                const body = await req.json() as { planId?: string; userId?: string };
                const { planId, userId } = body;
                
                if (!planId) {
                    return new Response(JSON.stringify({ success: false, error: 'Plan ID is required' }), {
                        status: 400,
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                    });
                }

                const result = await paymentService.createOrder(planId, userId);
                return new Response(JSON.stringify(result), {
                    status: result.success ? 200 : 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            } catch (error) {
                console.error('Create order error:', error);
                return new Response(JSON.stringify({ success: false, error: 'Failed to create order' }), {
                    status: 500,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }
        }

        // Verify payment
        if (url.pathname === '/api/payment/verify' && req.method === 'POST') {
            try {
                const body = await req.json() as { 
                    razorpay_order_id?: string; 
                    razorpay_payment_id?: string; 
                    razorpay_signature?: string; 
                    planId?: string; 
                    userId?: string 
                };
                const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId, userId } = body;
                
                if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !planId) {
                    return new Response(JSON.stringify({ success: false, error: 'Missing payment details' }), {
                        status: 400,
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                    });
                }

                const result = await paymentService.verifyPayment(
                    razorpay_order_id,
                    razorpay_payment_id,
                    razorpay_signature,
                    planId,
                    userId
                );
                
                return new Response(JSON.stringify(result), {
                    status: result.success ? 200 : 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            } catch (error) {
                console.error('Verify payment error:', error);
                return new Response(JSON.stringify({ success: false, error: 'Payment verification failed' }), {
                    status: 500,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }
        }

        // Get payment history
        if (url.pathname === '/api/payment/history' && req.method === 'GET') {
            const userId = url.searchParams.get('userId') || undefined;
            const history = paymentService.getPaymentHistory(userId);
            return new Response(JSON.stringify({ success: true, data: history }), {
                status: 200,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        return new Response('Not found', { status: 404, headers: corsHeaders });
    },
    websocket: {
        open(ws) {
            console.log('🔌 WebSocket connection opened');
        },
        message(ws, message) {
            try {
                const data = JSON.parse(message.toString());
                if (data.type === 'join') {
                    const userId = data.userId;
                    const username = data.username || `User${userId.slice(0, 4)}`;
                    wsUserMap.set(ws, userId);
                    chatService.addUser({ id: userId, username }, ws);
                    ws.send(JSON.stringify({
                        type: 'joined',
                        payload: { userId, username }
                    }));
                    console.log(`👤 User connected: ${username} (${userId})`);
                } else if (data.type === 'join_room') {
                    const userId = wsUserMap.get(ws);
                    const { targetUserId } = data;
                    if (!userId) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            payload: { error: 'Please send join message first.' }
                        }));
                        return;
                    }
                    const user = chatService.getUser(userId);
                    if (!user) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            payload: { error: 'User not found. Please reconnect.' }
                        }));
                        return;
                    }
                    const roomId = chatService.createRoomId(userId, targetUserId);
                    chatService.joinRoom(userId, roomId);
                    ws.send(JSON.stringify({
                        type: 'room_history',
                        payload: {
                            roomId,
                            messages: chatService.getRoomMessages(roomId)
                        }
                    }));
                    console.log(`🚪 User ${user.username} joined room ${roomId}`);
                } else if (data.type === 'message') {
                    // Handle chat message
                    const userId = wsUserMap.get(ws);
                    const { targetUserId, message: msgText } = data;
                    if (!userId || !targetUserId || typeof msgText !== 'string' || !msgText.trim()) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            payload: { error: 'Invalid message payload.' }
                        }));
                        return;
                    }
                    const user = chatService.getUser(userId);
                    if (!user) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            payload: { error: 'User not found. Please reconnect.' }
                        }));
                        return;
                    }
                    const roomId = chatService.createRoomId(userId, targetUserId);
                    const chatMsg = {
                        id: crypto.randomUUID(),
                        userId,
                        username: user.username,
                        message: msgText,
                        timestamp: Date.now(),
                        roomId
                    };
                    chatService.addMessage(chatMsg);
                    chatService.broadcastToRoom(roomId, { type: 'message', payload: chatMsg });
                }
            } catch (error) {
                console.error('WebSocket message error:', error);
            }
        },
        close(ws) {
            const userId = wsUserMap.get(ws);
            if (userId) {
                const removedUser = chatService.removeUser(userId, ws);
                if (removedUser) {
                    console.log(` User disconnected: ${removedUser.username}`);
                }
                wsUserMap.delete(ws);
            }
        },
    },
});

console.log("server booted on 3000");