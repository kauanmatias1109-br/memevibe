import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { ChatList } from '../components/chat/ChatList';
import { ChatView } from '../components/chat/ChatView';

interface ChatPageProps {
  initialSelectedUserId?: string | null;
  onNavigateBack?: () => void;
  onNavigateToProfile?: (userId: string) => void;
}

export const ChatPage: React.FC<ChatPageProps> = ({
  initialSelectedUserId,
  onNavigateBack,
  onNavigateToProfile,
}) => {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(
    initialSelectedUserId || null
  );
  const [showChat, setShowChat] = useState(!!initialSelectedUserId);

  useEffect(() => {
    if (initialSelectedUserId) {
      setSelectedUserId(initialSelectedUserId);
      setShowChat(true);
    }
  }, [initialSelectedUserId]);

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    setShowChat(true);
  };

  const handleBack = () => {
    setShowChat(false);
    setSelectedUserId(null);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Card className="overflow-hidden">
        <div className="grid md:grid-cols-[300px,1fr] h-[600px]">
          {/* Chat List - Desktop always visible, mobile conditionally */}
          <div
            className={`border-r border-gray-200 dark:border-gray-700 overflow-y-auto ${
              showChat ? 'hidden md:block' : 'block'
            }`}
          >
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Mensagens
              </h2>
            </div>
            <div className="p-4">
              <ChatList
                onSelectUser={handleSelectUser}
                selectedUserId={selectedUserId}
              />
            </div>
          </div>

          {/* Chat View - Desktop always visible, mobile conditionally */}
          <div className={showChat ? 'block' : 'hidden md:block'}>
            <ChatView 
              selectedUserId={selectedUserId} 
              onBack={handleBack}
              onNavigateToProfile={onNavigateToProfile}
            />
          </div>
        </div>
      </Card>
    </div>
  );
};
