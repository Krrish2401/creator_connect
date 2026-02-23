import React, { useRef, useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
    uploadImageAsync,
    selectIsUploading,
    selectUploadError,
    clearUploadError
} from '../redux/slices/uploadSlice';

/**
 * Redux-based Picture Upload Component
 * 
 * Tutorial: This component demonstrates Redux state management
 * Compare with PictureUpload.tsx which uses Context API
 * 
 * Key Redux concepts shown:
 * 1. useAppDispatch - to dispatch actions
 * 2. useAppSelector - to read state from the store
 * 3. Async thunks - for handling async operations (uploadImageAsync)
 * 4. Selectors - clean way to access specific state (selectIsUploading, etc.)
 */
export const PictureUploadRedux: React.FC = () => {
    // Redux hooks - get state and dispatch
    const dispatch = useAppDispatch();
    const isUploading = useAppSelector(selectIsUploading);
    const uploadError = useAppSelector(selectUploadError);

    // Local component state (not in Redux - only UI state)
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    // Clear error when component unmounts
    useEffect(() => {
        return () => {
            dispatch(clearUploadError());
        };
    }, [dispatch]);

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
            // Dispatch async thunk - Redux will handle the loading states
            const result = await dispatch(
                uploadImageAsync({ file: selectedFile, title, description })
            );
            
            // Only reset form if upload was successful
            if (uploadImageAsync.fulfilled.match(result)) {
                // Reset form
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
        <div className="upload-container redux-component">
            <h2>📷 Upload Picture (Redux)</h2>
            <div className="tech-badge">Using Redux Toolkit</div>
            
            <div className="upload-form">
                <div className="file-input-wrapper">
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
                            <label htmlFor="title-redux">Title *</label>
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
                            <label htmlFor="description-redux">Description *</label>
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
                        <h3>Preview:</h3>
                        <img src={preview} alt="Preview" className="preview-image" />
                        <p className="file-info">{selectedFile?.name}</p>
                    </div>
                )}

                {uploadError && (
                    <div className="error-message">
                        ❌ {uploadError}
                    </div>
                )}

                {isUploading && (
                    <div className="uploading-message">
                        ⏳ Uploading...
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

            {/* Tutorial info */}
            <div className="tutorial-note">
                <strong>Redux Pattern:</strong>
                <ul>
                    <li>📦 State stored in Redux store (centralized)</li>
                    <li>🎯 Dispatch actions: <code>dispatch(uploadImageAsync(...))</code></li>
                    <li>📊 Select state: <code>useAppSelector(selectIsUploading)</code></li>
                    <li>🔄 Async handled by thunks automatically</li>
                </ul>
            </div>
        </div>
    );
};
