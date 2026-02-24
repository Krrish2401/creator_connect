export interface UploadResult {
    success: boolean;
    message?: string;
    error?: string;
    data?: {
        filename: string;
        originalName: string;
        size: number;
        mimetype: string;
        url: string;
    };
}

export interface UploadedFile {
    name: string;
    type: string;
    size: number;
}

export interface ImageMetadata {
    id: string;
    filename: string;
    originalName: string;
    size: number;
    mimetype: string;
    url: string;
    title: string;
    description: string;
    uploadedAt: string;
    publisherId: string;
    publisherName: string;
}
