import React from 'react';
import { useUpload } from '../context/UploadContext';

export const PictureGallery: React.FC = () => {
    const { images } = useUpload();

    if (images.length === 0) {
        return (
            <div className="gallery-container">
                <h2>🖼️ Uploaded Pictures</h2>
                <p className="empty-message">No images uploaded yet</p>
            </div>
        );
    }

    return (
        <div className="gallery-container">
            <h2>🖼️ Uploaded Pictures</h2>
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
        </div>
    );
};
