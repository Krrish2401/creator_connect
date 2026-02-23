import { emailService } from './src/services/email.service';
import { uploadService } from './src/services/upload.service';
import { join } from 'path';

const server = Bun.serve({
    port: 3000,
    async fetch(req) {
        const url = new URL(req.url);

        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        };

        if (req.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        if (url.pathname === '/api/health') {
            return new Response(JSON.stringify({ status: 'ok' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        if (url.pathname === '/api/email' && req.method === 'POST') {
            try {
                const body = await req.json();
                const { to, subject, text } = body;

                if (!to || !subject || !text) {
                    return new Response(
                        JSON.stringify({
                            success: false,
                            error: 'Missing required fields: to, subject, text'
                        }),
                        {
                            status: 400,
                            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                        }
                    );
                }

                const result = await emailService.sendEmail({ to, subject, text });

                return new Response(JSON.stringify(result), {
                    status: result.success ? 200 : 500,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            } catch (error) {
                return new Response(
                    JSON.stringify({
                        success: false,
                        error: error instanceof Error ? error.message : 'Failed to send email'
                    }),
                    {
                        status: 500,
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                    }
                );
            }
        }

        if (url.pathname === '/api/upload' && req.method === 'POST') {
            try {
                const formData = await req.formData();
                const file = formData.get('picture') as File;
                const title = formData.get('title') as string;
                const description = formData.get('description') as string;

                if (!file) {
                    return new Response(
                        JSON.stringify({
                            success: false,
                            error: 'No file provided'
                        }),
                        {
                            status: 400,
                            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                        }
                    );
                }

                if (!title || !description) {
                    return new Response(
                        JSON.stringify({
                            success: false,
                            error: 'Title and description are required'
                        }),
                        {
                            status: 400,
                            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                        }
                    );
                }

                const result = await uploadService.saveFile(file, title, description);

                return new Response(JSON.stringify(result), {
                    status: result.success ? 200 : 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            } catch (error) {
                return new Response(
                    JSON.stringify({
                        success: false,
                        error: error instanceof Error ? error.message : 'Failed to upload file'
                    }),
                    {
                        status: 500,
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                    }
                );
            }
        }

        // Get all uploaded images
        if (url.pathname === '/api/images' && req.method === 'GET') {
            try {
                const images = await uploadService.getAllImages();
                return new Response(
                    JSON.stringify({
                        success: true,
                        data: images
                    }),
                    {
                        status: 200,
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                    }
                );
            } catch (error) {
                return new Response(
                    JSON.stringify({
                        success: false,
                        error: error instanceof Error ? error.message : 'Failed to retrieve images'
                    }),
                    {
                        status: 500,
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                    }
                );
            }
        }

        // Serve uploaded files
        if (url.pathname.startsWith('/uploads/')) {
            try {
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
                    headers: corsHeaders
                });
            } catch (error) {
                return new Response('Error serving file', {
                    status: 500,
                    headers: corsHeaders
                });
            }
        }

        return new Response('Not Found', {
            status: 404,
            headers: corsHeaders
        });
    },
});

console.log(`🚀 Backend API server running at http://localhost:${server.port}`);
console.log(`📧 Email endpoint: http://localhost:${server.port}/api/email`);
console.log(`📷 Upload endpoint: http://localhost:${server.port}/api/upload`);