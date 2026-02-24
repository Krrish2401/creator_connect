import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../api/axios';
import { useChat } from './ChatContext';

interface UploadedImage {
    id: string;
    filename: string;
    originalName: string;
    size: number;
    mimetype: string;
    url: string;
    title: string;
    description: string;
    uploadedAt: Date;
    publisherId: string;
    publisherName: string;
}

interface UploadContextType {
    images: UploadedImage[];
    uploadImage: (file: File, title: string, description: string) => Promise<void>;
    fetchImages: () => Promise<void>;
    isUploading: boolean;
    uploadError: string | null;
}

const UploadContext = createContext<UploadContextType | undefined>(undefined);

export const UploadProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [images, setImages] = useState<UploadedImage[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const { currentUserId, currentUsername } = useChat();

    const fetchImages = async () => {
        try {
            const response = await api.get('/images');
            if (response.data.success) {
                const fetchedImages: UploadedImage[] = response.data.data.map((img: any) => ({
                    id: img.id,
                    filename: img.filename,
                    originalName: img.originalName,
                    size: img.size,
                    mimetype: img.mimetype,
                    url: `http://localhost:3000${img.url}`,
                    title: img.title,
                    description: img.description,
                    uploadedAt: new Date(img.uploadedAt),
                    publisherId: img.publisherId || '',
                    publisherName: img.publisherName || 'Unknown',
                }));
                setImages(fetchedImages);
            }
        } catch (error) {
            console.error('Error fetching images:', error);
        }
    };

    useEffect(() => {
        fetchImages();
    }, []);

    const uploadImage = async (file: File, title: string, description: string) => {
        setIsUploading(true);
        setUploadError(null);

        try {
            const formData = new FormData();
            formData.append('picture', file);
            formData.append('title', title);
            formData.append('description', description);
            formData.append('publisherId', currentUserId);
            formData.append('publisherName', currentUsername || `User${currentUserId.slice(0, 4)}`);

            const response = await api.post('/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                // Refresh the images list to get the newly uploaded image
                await fetchImages();
            } else {
                setUploadError(response.data.error || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            setUploadError(
                error instanceof Error ? error.message : 'Failed to upload image'
            );
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <UploadContext.Provider value={{ images, uploadImage, fetchImages, isUploading, uploadError }}>
            {children}
        </UploadContext.Provider>
    );
};

export const useUpload = () => {
    const context = useContext(UploadContext);
    if (context === undefined) {
        throw new Error('useUpload must be used within an UploadProvider');
    }
    return context;
};
