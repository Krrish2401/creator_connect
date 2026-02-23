import React, { useRef, useState } from 'react';
import { useUpload } from '../context/UploadContext';

export const PictureUpload: React.FC = () => {
    const { uploadImage, isUploading, uploadError } = useUpload();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpload = async () => {
        if (selectedFile && title && description) {
            await uploadImage(selectedFile, title, description);
            // Reset form
            setSelectedFile(null);
            setPreview(null);
            setTitle('');
            setDescription('');
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleCancel = () => {
        setSelectedFile(null);
        setPreview(null);
        setTitle('');
        setDescription('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="upload-container">
            <h2>📷 Upload Picture</h2>
            
            <div className="upload-form">
                <div className="file-input-wrapper">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        disabled={isUploading}
                        id="file-input"
                    />
                    <label htmlFor="file-input" className="file-input-label">
                        Choose Image
                    </label>
                </div>

                {selectedFile && (
                    <>
                        <div className="form-group">
                            <label htmlFor="title">Title *</label>
                            <input
                                type="text"
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter image title"
                                disabled={isUploading}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Description *</label>
                            <textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Enter image description"
                                disabled={isUploading}
                                rows={3}
                                required
                            />
                        </div>
                    </>
                )}

                {preview && (
                    <div className="preview-container">
                        <img src={preview} alt="Preview" className="image-preview" />
                        <div className="file-info">
                            <p><strong>File:</strong> {selectedFile?.name}</p>
                            <p><strong>Size:</strong> {(selectedFile?.size || 0 / 1024).toFixed(2)} KB</p>
                        </div>
                    </div>
                )}

                {selectedFile && (
                    <div className="button-group">
                        <button
                            onClick={handleUpload}
                            disabled={isUploading || !title || !description}
                            className="btn btn-primary"
                        >
                            {isUploading ? 'Uploading...' : 'Upload'}
                        </button>
                        <button
                            onClick={handleCancel}
                            disabled={isUploading}
                            className="btn btn-secondary"
                        >
                            Cancel
                        </button>
                    </div>
                )}

                {uploadError && (
                    <div className="error-message">
                        ❌ {uploadError}
                    </div>
                )}
            </div>
        </div>
    );
};
