import { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { AuthPage } from './pages/AuthPage';
import { FeedPage } from './pages/FeedPage';
import { CreatePage } from './pages/CreatePage';
import { ProfilePage } from './pages/ProfilePage';
import { ProfileView } from './components/profile/ProfileView';
import { ChatPage } from './pages/ChatPage';

function AppContent() {
  const { user, loading, profile } = useAuth();
  const [currentView, setCurrentView] = useState(() => {
    // Recuperar view anterior do localStorage
    const savedView = localStorage.getItem('currentView');
    return savedView || 'feed';
  });
  const [selectedChatUserId, setSelectedChatUserId] = useState<string | null>(null);
  const [selectedUserProfileId, setSelectedUserProfileId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(true);

  // Salvar view atual no localStorage sempre que mudar
  useEffect(() => {
    localStorage.setItem('currentView', currentView);
  }, [currentView]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleCreateSuccess = () => {
    setCurrentView('feed');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#020617] pb-20 md:pb-0">
      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      <main className="container mx-auto px-4 py-6">
        {currentView === 'feed' && (
          <FeedPage
            onNavigateToChat={(userId) => {
              setSelectedChatUserId(userId);
              setCurrentView('chat');
            }}
            onNavigateToUserProfile={(userId) => {
              setSelectedUserProfileId(userId);
              setCurrentView('userProfile');
            }}
          />
        )}
        {currentView === 'create' && (
          <CreatePage onSuccess={handleCreateSuccess} />
        )}
        {currentView === 'profile' && <ProfilePage />}
        {currentView === 'userProfile' && selectedUserProfileId && (
          <div className="max-w-4xl mx-auto">
            <ProfileView
              userId={selectedUserProfileId}
              onNavigateBack={() => {
                setSelectedUserProfileId(null);
                setCurrentView('feed');
              }}
              onNavigateToChat={(userId) => {
                setSelectedChatUserId(userId);
                setCurrentView('chat');
              }}
            />
          </div>
        )}
        {currentView === 'chat' && (
          <ChatPage
            initialSelectedUserId={selectedChatUserId}
            onNavigateBack={() => {
              setSelectedChatUserId(null);
              setCurrentView('feed');
            }}
            onNavigateToProfile={(userId) => {
              setSelectedUserProfileId(userId);
              setCurrentView('userProfile');
            }}
          />
        )}
      </main>

      <button
        onClick={() => setCurrentView('chat')}
        className="hidden md:flex fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#7C3AED] shadow-2xl shadow-[#7C3AED]/30 items-center justify-center text-white transition-transform hover:scale-105"
        title="Ir para o chat"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
