import React, { useState } from 'react';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { EmailProvider } from './context/EmailContext';
import { UploadProvider } from './context/UploadContext';
import { ChatProvider } from './context/ChatContext';
import { EmailForm } from './components/EmailForm';
import { EmailHistory } from './components/EmailHistory';
import { PictureUpload } from './components/PictureUpload';
import { PictureGallery } from './components/PictureGallery';
import { PictureUploadRedux } from './components/PictureUploadRedux';
import { PictureGalleryRedux } from './components/PictureGalleryRedux';
import { Chat } from './components/Chat';
import { Inbox } from './components/Inbox';
import { BuyPlans } from './components/BuyPlans';
import { useChat } from './context/ChatContext';

type Page = 'home' | 'plans';

const AppContent: React.FC = () => {
    const { openInbox, totalUnreadCount } = useChat();
    const [currentPage, setCurrentPage] = useState<Page>('home');

    if (currentPage === 'plans') {
        return <BuyPlans onBack={() => setCurrentPage('home')} />;
    }

    return (
        <div className="container">
            <div className="app-header">
                <h1>Creator Connect</h1>
                <div className="header-buttons">
                    <button className="plans-btn" onClick={() => setCurrentPage('plans')}>
                        💎 Buy Plan
                    </button>
                    <button className="inbox-btn" onClick={openInbox}>
                        💬 Inbox
                        {totalUnreadCount > 0 && (
                            <span className="inbox-badge">{totalUnreadCount}</span>
                        )}
                    </button>
                </div>
            </div>
            
            <div className="section">
                <h2>📷 Picture Gallery</h2>
                <PictureUpload />
                <PictureGallery />
            </div>

            <hr className="divider" />

            <div className="section">
                <h2>Picture Upload (Redux)</h2>
                <PictureUploadRedux />
                <PictureGalleryRedux />
            </div>

            <hr className="divider" />
            
            <div className="section">
                <h2>Email Service</h2>
                <EmailForm />
                <EmailHistory />
            </div>

            <Chat />
            <Inbox />
        </div>
    );
};

export const App: React.FC = () => {
    return (
        <Provider store={store}>
            <ChatProvider>
                <EmailProvider>
                    <UploadProvider>
                        <AppContent />
                    </UploadProvider>
                </EmailProvider>
            </ChatProvider>
        </Provider>
    );
};
