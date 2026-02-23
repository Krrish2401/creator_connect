import React from 'react';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { EmailProvider } from './context/EmailContext';
import { UploadProvider } from './context/UploadContext';
import { EmailForm } from './components/EmailForm';
import { EmailHistory } from './components/EmailHistory';
import { PictureUpload } from './components/PictureUpload';
import { PictureGallery } from './components/PictureGallery';
import { PictureUploadRedux } from './components/PictureUploadRedux';
import { PictureGalleryRedux } from './components/PictureGalleryRedux';

export const App: React.FC = () => {
    return (
        <Provider store={store}>
            <EmailProvider>
                <UploadProvider>
                    <div className="container">
                        <h1>Creator Connect</h1>
                        <p className="subtitle">
                            Email Service & Picture Upload Demo
                        </p>
                        
                        <div className="banner">
                            <span className="highlight"> Context API</span> and 
                            <span className="highlight"> Redux</span> for state management.
                            See <code>REDUX_TUTORIAL.md</code> for complete guide.
                        </div>
                        
                        <div className="section">
                            <h2 className="section-title">Email Service (Context API)</h2>
                            <EmailForm />
                            <EmailHistory />
                        </div>

                        <hr className="divider" />

                        <div className="section">
                            <h2 className="section-title">Picture Upload - Context API vs Redux</h2>
                            <p className="comparison-note">
                                Both implementations below work identically but use different state management approaches.
                                Check your Redux DevTools to see the difference!
                            </p>
                            
                            <div className="comparison-grid">
                                <div className="comparison-column">
                                    <h3 className="column-title">Context API Version</h3>
                                    <PictureUpload />
                                    <PictureGallery />
                                </div>
                                
                                <div className="comparison-column">
                                    <h3 className="column-title">Redux Version</h3>
                                    <PictureUploadRedux />
                                    <PictureGalleryRedux />
                                </div>
                            </div>
                        </div>
                    </div>
                </UploadProvider>
            </EmailProvider>
        </Provider>
    );
};
