import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../api/axios';

// Types
export interface UploadedImage {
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

export interface UploadState {
    images: UploadedImage[];
    isUploading: boolean;
    isFetching: boolean;
    uploadError: string | null;
    fetchError: string | null;
}

// Initial state
const initialState: UploadState = {
    images: [],
    isUploading: false,
    isFetching: false,
    uploadError: null,
    fetchError: null
};

// Async thunk for fetching images
export const fetchImagesAsync = createAsyncThunk(
    'upload/fetchImages',
    async (_, { rejectWithValue }) => {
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
                    uploadedAt: img.uploadedAt,
                    publisherId: img.publisherId || '',
                    publisherName: img.publisherName || 'Unknown',
                }));
                return fetchedImages;
            } else {
                return rejectWithValue('Failed to fetch images');
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error ? error.message : 'Failed to fetch images'
            );
        }
    }
);

// Async thunk for uploading image
export const uploadImageAsync = createAsyncThunk(
    'upload/uploadImage',
    async (
        { file, title, description, publisherId, publisherName }: { 
            file: File; 
            title: string; 
            description: string;
            publisherId: string;
            publisherName: string;
        },
        { rejectWithValue, dispatch }
    ) => {
        try {
            const formData = new FormData();
            formData.append('picture', file);
            formData.append('title', title);
            formData.append('description', description);
            formData.append('publisherId', publisherId);
            formData.append('publisherName', publisherName);

            const response = await api.post('/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                // Automatically fetch images after successful upload
                dispatch(fetchImagesAsync());
                return response.data.data;
            } else {
                return rejectWithValue(response.data.error || 'Upload failed');
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error ? error.message : 'Failed to upload image'
            );
        }
    }
);

// Upload slice
const uploadSlice = createSlice({
    name: 'upload',
    initialState,
    reducers: {
        // Synchronous actions
        clearUploadError: (state) => {
            state.uploadError = null;
        },
        clearFetchError: (state) => {
            state.fetchError = null;
        },
        clearImages: (state) => {
            state.images = [];
        },
        addImageLocally: (state, action: PayloadAction<UploadedImage>) => {
            state.images.unshift(action.payload);
        },
        removeImageLocally: (state, action: PayloadAction<string>) => {
            state.images = state.images.filter(img => img.id !== action.payload);
        }
    },
    extraReducers: (builder) => {
        builder
            // Handle fetchImagesAsync lifecycle
            .addCase(fetchImagesAsync.pending, (state) => {
                state.isFetching = true;
                state.fetchError = null;
            })
            .addCase(fetchImagesAsync.fulfilled, (state, action) => {
                state.isFetching = false;
                state.images = action.payload;
                state.fetchError = null;
            })
            .addCase(fetchImagesAsync.rejected, (state, action) => {
                state.isFetching = false;
                state.fetchError = action.payload as string;
            })
            // Handle uploadImageAsync lifecycle
            .addCase(uploadImageAsync.pending, (state) => {
                state.isUploading = true;
                state.uploadError = null;
            })
            .addCase(uploadImageAsync.fulfilled, (state) => {
                state.isUploading = false;
                state.uploadError = null;
            })
            .addCase(uploadImageAsync.rejected, (state, action) => {
                state.isUploading = false;
                state.uploadError = action.payload as string;
            });
    }
});

// Export actions
export const {
    clearUploadError,
    clearFetchError,
    clearImages,
    addImageLocally,
    removeImageLocally
} = uploadSlice.actions;

// Selectors
export const selectImages = (state: { upload: UploadState }) => state.upload.images;
export const selectIsUploading = (state: { upload: UploadState }) => state.upload.isUploading;
export const selectIsFetching = (state: { upload: UploadState }) => state.upload.isFetching;
export const selectUploadError = (state: { upload: UploadState }) => state.upload.uploadError;
export const selectFetchError = (state: { upload: UploadState }) => state.upload.fetchError;

// Export reducer
export default uploadSlice.reducer;
