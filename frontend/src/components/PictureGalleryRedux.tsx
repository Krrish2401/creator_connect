import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { useChat } from '../context/ChatContext';
import {
    fetchImagesAsync,
    selectImages,
    selectIsFetching,
    selectFetchError
} from '../redux/slices/uploadSlice';

export const PictureGalleryRedux: React.FC = () => {
    const dispatch = useAppDispatch();
    const { openChatWith, currentUserId } = useChat();
    
    const images = useAppSelector(selectImages);
    const isFetching = useAppSelector(selectIsFetching);
    const fetchError = useAppSelector(selectFetchError);

    useEffect(() => {
        dispatch(fetchImagesAsync());
    }, [dispatch]);

    if (isFetching && images.length === 0) {
        return (
            <div className="gallery-container">
                <p className="loading-message">Loading images...</p>
            </div>
        );
    }

    if (fetchError && images.length === 0) {
        return (
            <div className="gallery-container">
                <div className="error-message">
                    {fetchError}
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

    if (images.length === 0) {
        return (
            <div className="gallery-container">
                <p className="empty-message">No images uploaded yet</p>
            </div>
        );
    }

    return (
        <div className="gallery-container">
            <div className="gallery-grid">
                {images.map((image) => (
                    <div key={image.id} className="gallery-item">
                        <img src={image.url} alt={image.title} />
                        <div className="gallery-item-info">
                            <h3 className="image-title">{image.title}</h3>
                            <p className="image-description">{image.description}</p>
                            <p className="publisher-name">By: {image.publisherName}</p>
                            {image.publisherId !== currentUserId && (
                                <button 
                                    className="message-btn"
                                    onClick={() => openChatWith(image.publisherId, image.publisherName)}
                                >
                                    💬 Message
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
