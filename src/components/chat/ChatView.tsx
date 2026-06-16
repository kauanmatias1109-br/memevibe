import React, { useState, useEffect, useRef } from 'react';
import { Send, ArrowLeft, Edit, Trash } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase, Message, Profile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface ChatViewProps {
  selectedUserId: string | null;
  onBack: () => void;
  onNavigateToProfile?: (userId: string) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  selectedUserId,
  onBack,
  onNavigateToProfile,
}) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [messageToDeleteId, setMessageToDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedUserId) {
      loadOtherUser();
      loadMessages();
      markAsRead();

      // Subscribe to new messages
      const channel = supabase
        .channel('messages')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `sender_id=eq.${selectedUserId},receiver_id=eq.${user?.id}`,
          },
          () => {
            loadMessages();
            markAsRead();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [selectedUserId, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadOtherUser = async () => {
    if (!selectedUserId) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', selectedUserId)
      .single();

    if (data) setOtherUser(data);
  };

  const loadMessages = async () => {
    if (!user || !selectedUserId) return;

    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${selectedUserId}),and(sender_id.eq.${selectedUserId},receiver_id.eq.${user.id})`
      )
      .order('created_at', { ascending: true });

    if (data) setMessages(data);
  };

  const markAsRead = async () => {
    if (!user || !selectedUserId) return;

    await supabase
      .from('messages')
      .update({ read: true })
      .eq('sender_id', selectedUserId)
      .eq('receiver_id', user.id)
      .eq('read', false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !selectedUserId) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: selectedUserId,
        content: newMessage.trim(),
        read: false,
      });

      if (!error) {
        setNewMessage('');
        loadMessages();
      }
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedUserId) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-500 dark:text-gray-400">
        Selecione uma conversa para começar
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[600px]">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          title="Voltar"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={() => selectedUserId && onNavigateToProfile?.(selectedUserId)}
          className="hover:opacity-80 transition-opacity"
          title="Ver perfil"
        >
          {otherUser?.avatar_url ? (
            <img
              src={otherUser.avatar_url}
              alt={otherUser.display_name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-pink-500 flex items-center justify-center text-white dark:text-white font-bold">
              {otherUser?.display_name?.[0]?.toUpperCase() || '?'}
            </div>
          )}
        </button>
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">
            {otherUser?.display_name || 'Carregando...'}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            @{otherUser?.username || '...'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message) => {
          const isMine = message.sender_id === user?.id;
          return (
            <div
              key={message.id}
              className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[70%] rounded-lg px-4 py-2 ${
                    isMine
                      ? 'bg-violet-600 dark:bg-violet-600 text-white dark:text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  {editingMessageId === message.id ? (
                    <div className="space-y-2">
                      <Input
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full"
                      />
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={async () => {
                            setEditingMessageId(null);
                            setEditingText('');
                          }}
                          className="px-2 py-1 text-sm rounded bg-gray-200 dark:bg-gray-700"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!editingMessageId) return;
                            try {
                              await supabase
                                .from('messages')
                                .update({ content: editingText })
                                .eq('id', editingMessageId);
                              setEditingMessageId(null);
                              setEditingText('');
                              loadMessages();
                            } catch (err) {
                              console.error('Erro ao editar mensagem', err);
                            }
                          }}
                          className="px-2 py-1 text-sm rounded bg-violet-600 text-white"
                        >
                          Salvar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="break-words">{message.content}</p>
                    </>
                  )}
                </div>

                {/* Timestamp below the bubble */}
                <p
                  className={`text-xs mt-1 ${
                    isMine ? 'text-violet-200' : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {formatDistanceToNow(new Date(message.created_at), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </p>

                {isMine && editingMessageId !== message.id && (
                  <div className="flex gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMessageId(message.id);
                        setEditingText(message.content);
                      }}
                      title="Editar mensagem"
                      className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      <Edit style={{ color: '#FACC15' }} className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMessageToDeleteId(message.id);
                        setShowDeleteModal(true);
                        setDeleteError('');
                      }}
                      title="Excluir mensagem"
                      className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      <Trash style={{ color: '#EC4899' }} className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          <Input
            placeholder="Digite uma mensagem..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={loading || !newMessage.trim()}
            size="sm"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
      {/* Delete confirmation modal */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Excluir mensagem">
        <div className="space-y-4">
          <p className="text-sm text-gray-200">Tem certeza de que deseja excluir esta mensagem? Esta ação não pode ser desfeita.</p>
          {deleteError && <p className="text-sm text-red-400">{deleteError}</p>}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>Cancelar</Button>
            <Button
              onClick={async () => {
                if (!messageToDeleteId || !user) return;
                setDeleteLoading(true);
                setDeleteError('');
                try {
                  // Ensure we only delete messages where the current user is the sender
                  const { error } = await supabase
                    .from('messages')
                    .delete()
                    .eq('id', messageToDeleteId)
                    .eq('sender_id', user.id);

                  if (error) {
                    setDeleteError(error.message || 'Erro ao excluir mensagem');
                  } else {
                    setShowDeleteModal(false);
                    setMessageToDeleteId(null);
                    await loadMessages();
                  }
                } catch (err: any) {
                  setDeleteError(err.message || 'Erro ao excluir mensagem');
                } finally {
                  setDeleteLoading(false);
                }
              }}
              style={{ backgroundColor: '#EC4899', color: '#ffffff' }}
            >
              {deleteLoading ? 'Excluindo...' : 'Excluir'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
