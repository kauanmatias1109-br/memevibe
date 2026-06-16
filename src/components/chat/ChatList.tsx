import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Conversation {
  userId: string;
  profile: Profile;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

interface ChatListProps {
  onSelectUser: (userId: string) => void;
  selectedUserId: string | null;
}

export const ChatList: React.FC<ChatListProps> = ({
  onSelectUser,
  selectedUserId,
}) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    if (user) {
      loadConversations();

      // Subscribe to new messages
      const channel = supabase
        .channel('chat-list')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
          },
          () => {
            loadConversations();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const loadConversations = async () => {
    if (!user) return;

    // Get all messages involving this user
    const { data: messages } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(*),
        receiver:profiles!messages_receiver_id_fkey(*)
      `)
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (!messages) return;

    // Group by conversation partner
    const conversationsMap = new Map<string, Conversation>();

    messages.forEach((msg: any) => {
      const otherUserId =
        msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
      const otherProfile =
        msg.sender_id === user.id ? msg.receiver : msg.sender;

      if (!conversationsMap.has(otherUserId)) {
        const unreadCount = messages.filter(
          (m: any) =>
            m.sender_id === otherUserId &&
            m.receiver_id === user.id &&
            !m.read
        ).length;

        conversationsMap.set(otherUserId, {
          userId: otherUserId,
          profile: otherProfile,
          lastMessage: msg.content,
          lastMessageTime: msg.created_at,
          unreadCount,
        });
      }
    });

    setConversations(Array.from(conversationsMap.values()));
  };

  return (
    <div className="space-y-2">
      {/* Existing conversations */}
      {conversations.length > 0 && (
        <>
          <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
            Conversas
          </div>
          {conversations.map((conv) => (
            <button
              key={conv.userId}
              onClick={() => onSelectUser(conv.userId)}
              className={`w-full p-3 rounded-lg text-left transition-colors ${
                selectedUserId === conv.userId
                  ? 'bg-violet-50 dark:bg-violet-900/20'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  {conv.profile.avatar_url ? (
                    <img
                      src={conv.profile.avatar_url}
                      alt={conv.profile.display_name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-pink-500 flex items-center justify-center text-white dark:text-white font-bold">
                      {conv.profile.display_name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  {conv.unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-pink-500 text-white dark:text-white text-xs rounded-full flex items-center justify-center">
                      {conv.unreadCount}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">
                    {conv.profile.display_name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {conv.lastMessage}
                  </p>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                  {formatDistanceToNow(new Date(conv.lastMessageTime), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </div>
              </div>
            </button>
          ))}
        </>
      )}

      {conversations.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p>Nenhuma conversa ainda</p>
          <p className="text-sm mt-1">
            Comece a interagir com outros usuários!
          </p>
        </div>
      )}
    </div>
  );
};
