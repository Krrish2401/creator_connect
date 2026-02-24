import type { UploadResult, ImageMetadata } from '../types/upload.types';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

class UploadService {
    private uploadDir = join(process.cwd(), 'uploads');
    private metadataFile = join(process.cwd(), 'uploads', 'metadata.json');

    constructor() {
        if (!existsSync(this.uploadDir)) {
            mkdirSync(this.uploadDir, { recursive: true });
        }
    }
    
    async init(){
        if (!existsSync(this.metadataFile)) {
            Bun.write(this.metadataFile, JSON.stringify([]));
        }
    }
    async saveFile(file: File, title: string, description: string, publisherId: string, publisherName: string): Promise<UploadResult> {
        try {
            if (!file) {
                return {
                    success: false,
                    error: 'No file provided'
                };
            }

            if (!title || !description) {
                return {
                    success: false,
                    error: 'Title and description are required'
                };
            }

            if (!publisherId || !publisherName) {
                return {
                    success: false,
                    error: 'Publisher information is required'
                };
            }

            if (!file.type.startsWith('image/')) {
                return {
                    success: false,
                    error: 'Only image files are allowed'
                };
            }

            const maxSize = 5 * 1024 * 1024
            if (file.size > maxSize) {
                return {
                    success: false,
                    error: 'File size exceeds 5MB limit'
                };
            }

            const timestamp = Date.now();
            const randomString = Math.random().toString(36).substring(7);
            const extension = file.name.split('.').pop() || 'jpg';
            const filename = `${timestamp}-${randomString}.${extension}`;
            const filepath = join(this.uploadDir, filename);

            const buffer = await file.arrayBuffer();
            await Bun.write(filepath, buffer);

            // Save metadata
            const metadata: ImageMetadata = {
                id: timestamp.toString(),
                filename,
                originalName: file.name,
                size: file.size,
                mimetype: file.type,
                url: `/uploads/${filename}`,
                title,
                description,
                uploadedAt: new Date().toISOString(),
                publisherId,
                publisherName
            };

            await this.saveMetadata(metadata);

            return {
                success: true,
                message: 'File uploaded successfully',
                data: {
                    filename,
                    originalName: file.name,
                    size: file.size,
                    mimetype: file.type,
                    url: `/uploads/${filename}`
                }
            };
        } catch (error) {
            console.error('Upload error:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to upload file'
            };
        }
    }

    private async saveMetadata(metadata: ImageMetadata): Promise<void> {
        try {
            const existingData = await this.getAllImages();
            existingData.unshift(metadata);
            await Bun.write(this.metadataFile, JSON.stringify(existingData, null, 2));
        } catch (error) {
            console.error('Error saving metadata:', error);
        }
    }

    async getAllImages(): Promise<ImageMetadata[]> {
        try {
            const file = Bun.file(this.metadataFile);
            const content = await file.text();
            return JSON.parse(content);
        } catch (error) {
            console.error('Error reading metadata:', error);
            return [];
        }
    }

    getUploadDir(): string {
        return this.uploadDir;
    }
}

export const uploadService = new UploadService();
await uploadService.init();
