import React from 'react';
import { useUpload } from '../context/UploadContext';
import { useChat } from '../context/ChatContext';

export const PictureGallery: React.FC = () => {
    const { images } = useUpload();
    const { openChatWith, currentUserId } = useChat();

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
