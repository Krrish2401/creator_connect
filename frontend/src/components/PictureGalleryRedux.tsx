import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
    fetchImagesAsync,
    selectImages,
    selectIsFetching,
    selectFetchError
} from '../redux/slices/uploadSlice';

/**
 * Redux-based Picture Gallery Component
 * 
 * Tutorial: This component demonstrates Redux state management for displaying data
 * Compare with PictureGallery.tsx which uses Context API
 * 
 * Key Redux concepts shown:
 * 1. useEffect with dispatch - fetch data when component mounts
 * 2. Multiple selectors - reading different pieces of state efficiently
 * 3. Loading states - handled automatically by Redux Toolkit async thunks
 * 4. Derived state - computing values from Redux state
 */
export const PictureGalleryRedux: React.FC = () => {
    const dispatch = useAppDispatch();
    
    // Redux selectors - read state from the store
    const images = useAppSelector(selectImages);
    const isFetching = useAppSelector(selectIsFetching);
    const fetchError = useAppSelector(selectFetchError);

    // Fetch images when component mounts
    useEffect(() => {
        dispatch(fetchImagesAsync());
    }, [dispatch]);

    // Loading state
    if (isFetching && images.length === 0) {
        return (
            <div className="gallery-container redux-component">
                <h2>🖼️ Uploaded Pictures (Redux)</h2>
                <div className="tech-badge">Using Redux Toolkit</div>
                <p className="loading-message">⏳ Loading images...</p>
            </div>
        );
    }

    // Error state
    if (fetchError && images.length === 0) {
        return (
            <div className="gallery-container redux-component">
                <h2>🖼️ Uploaded Pictures (Redux)</h2>
                <div className="tech-badge">Using Redux Toolkit</div>
                <div className="error-message">
                    ❌ {fetchError}
                </div>
                <button 
                    onClick={() => dispatch(fetchImagesAsync())}
                    className="btn-primary"
                >
                    Retry
                </button>
            </div>
        );
    }

    // Empty state
    if (images.length === 0) {
        return (
            <div className="gallery-container redux-component">
                <h2>🖼️ Uploaded Pictures (Redux)</h2>
                <div className="tech-badge">Using Redux Toolkit</div>
                <p className="empty-message">No images uploaded yet</p>
            </div>
        );
    }

    // Render gallery
    return (
        <div className="gallery-container redux-component">
            <h2>🖼️ Uploaded Pictures (Redux)</h2>
            <div className="tech-badge">Using Redux Toolkit</div>
            
            <div className="gallery-header">
                <p className="image-count">Total images: {images.length}</p>
                <button 
                    onClick={() => dispatch(fetchImagesAsync())}
                    disabled={isFetching}
                    className="btn-secondary"
                >
                    {isFetching ? '⏳ Refreshing...' : '🔄 Refresh'}
                </button>
            </div>

            <div className="gallery-grid">
                {images.map((image) => (
                    <div key={image.id} className="gallery-item">
                        <img src={image.url} alt={image.title} />
                        <div className="gallery-item-info">
                            <h3 className="image-title">{image.title}</h3>
                            <p className="image-description">{image.description}</p>
                            <p className="filename">{image.originalName}</p>
                            <p className="file-size">{(image.size / 1024).toFixed(2)} KB</p>
                            <p className="upload-time">
                                {new Date(image.uploadedAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tutorial info */}
            <div className="tutorial-note">
                <strong>Redux Pattern:</strong>
                <ul>
                    <li>All images stored in centralized Redux store</li>
                    <li> Auto-refresh after upload (via thunk chain)</li>
                    <li>Multiple components can access same data</li>
                    <li> No prop drilling needed</li>
                </ul>
            </div>
        </div>
    );
};
