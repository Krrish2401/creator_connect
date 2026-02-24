import React, { useRef, useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { useChat } from '../context/ChatContext';
import {
    uploadImageAsync,
    selectIsUploading,
    selectUploadError,
    clearUploadError
} from '../redux/slices/uploadSlice';

export const PictureUploadRedux: React.FC = () => {
    const dispatch = useAppDispatch();
    const isUploading = useAppSelector(selectIsUploading);
    const uploadError = useAppSelector(selectUploadError);
    const { currentUserId, currentUsername } = useChat();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        return () => {
            dispatch(clearUploadError());
        };
    }, [dispatch]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpload = async () => {
        if (selectedFile && title && description) {
            const result = await dispatch(
                uploadImageAsync({ 
                    file: selectedFile, 
                    title, 
                    description,
                    publisherId: currentUserId,
                    publisherName: currentUsername || `User${currentUserId.slice(0, 4)}`
                })
            );
            
            if (uploadImageAsync.fulfilled.match(result)) {
                setSelectedFile(null);
                setPreview(null);
                setTitle('');
                setDescription('');
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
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
        dispatch(clearUploadError());
    };

    return (
        <div className="upload-container">
            <div className="upload-form">\n                <div className="file-input-wrapper">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        disabled={isUploading}
                        id="file-input-redux"
                    />
                    <label htmlFor="file-input-redux" className="file-input-label">
                        Choose Image
                    </label>
                </div>

                {selectedFile && (
                    <>
                        <div className="form-group">
                            <label htmlFor="title-redux">Title</label>
                            <input
                                type="text"
                                id="title-redux"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter image title"
                                disabled={isUploading}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="description-redux">Description</label>
                            <textarea
                                id="description-redux"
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
                    </div>
                )}

                {uploadError && (
                    <div className="error-message">
                        {uploadError}
                    </div>
                )}

                {selectedFile && (
                    <div className="button-group">
                        <button
                            onClick={handleUpload}
                            disabled={isUploading || !title || !description}
                            className="btn-primary"
                        >
                            {isUploading ? 'Uploading...' : 'Upload'}
                        </button>
                        <button
                            onClick={handleCancel}
                            disabled={isUploading}
                            className="btn-secondary"
                        >
                            Cancel
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
