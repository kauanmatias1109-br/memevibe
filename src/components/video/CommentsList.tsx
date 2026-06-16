import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Send, Trash2, Edit } from 'lucide-react';
import { supabase, Comment } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';

interface CommentsListProps {
  videoId: string;
}

export const CommentsList: React.FC<CommentsListProps> = ({ videoId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    loadComments();
  }, [videoId]);

  const loadComments = async () => {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        profile:profiles(*)
      `)
      .eq('video_id', videoId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setComments(data);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('comments').insert({
        video_id: videoId,
        user_id: user.id,
        content: newComment.trim(),
      });

      if (!error) {
        setNewComment('');
        loadComments();
      }
    } catch (err) {
      console.error('Error posting comment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId);

    if (!error) {
      loadComments();
    }
  };

  const handleEdit = (comment: Comment) => {
    setEditingId(comment.id);
    setEditingText(comment.content);
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editingText.trim()) return;

    const { error } = await supabase
      .from('comments')
      .update({ content: editingText.trim() })
      .eq('id', commentId);

    if (!error) {
      // Atualizar estado local imediatamente
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId ? { ...c, content: editingText.trim() } : c
        )
      );
      setEditingId(null);
      setEditingText('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
        Comentários ({comments.length})
      </h3>

      {/* Comment Form */}
      {user && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Textarea
            placeholder="Adicione um comentário..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={2}
            className="flex-1"
            style={{ backgroundColor: '#020617', borderColor: '#7C3AED', color: '#ffffff' }}
          />
          <Button
            type="submit"
            disabled={loading || !newComment.trim()}
            size="sm"
            className="self-end"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      )}

      {/* Comments List */}
      <div className="space-y-3">
        {comments.map((comment) => (
          <div
            key={comment.id}
            style={{ backgroundColor: '#020617', borderColor: '#7C3AED' }}
            className="p-3 rounded-lg border"
          >
            {editingId === comment.id ? (
              <div className="space-y-2">
                <Textarea
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  rows={2}
                  style={{ backgroundColor: '#020617', borderColor: '#7C3AED', color: '#ffffff' }}
                />
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={handleCancelEdit}
                    className="px-2 py-1 text-sm rounded text-white"
                    style={{ backgroundColor: '#020617', borderColor: '#7C3AED', border: '1px solid #7C3AED' }}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => handleSaveEdit(comment.id)}
                    className="px-2 py-1 text-sm rounded text-white"
                    style={{ backgroundColor: '#7C3AED' }}
                  >
                    Salvar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex gap-3 flex-1">
                    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 border border-gray-600 dark:border-gray-400">
                      {comment.profile?.avatar_url ? (
                        <img
                          src={comment.profile.avatar_url}
                          alt={comment.profile.display_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-pink-500 flex items-center justify-center text-white text-sm font-bold">
                          {comment.profile?.display_name?.[0]?.toUpperCase() || '?'}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">
                          {comment.profile?.display_name || 'Usuário'}
                        </p>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDistanceToNow(new Date(comment.created_at), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 break-words">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                  {user?.id === comment.user_id && (
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(comment)}
                        className="p-1 rounded hover:bg-gray-700 transition-colors"
                        title="Editar comentário"
                      >
                        <Edit className="w-4 h-4" style={{ color: '#FACC15' }} />
                      </button>
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className="p-1 rounded hover:bg-gray-700 transition-colors"
                        title="Deletar comentário"
                      >
                        <Trash2 className="w-4 h-4" style={{ color: '#EC4899' }} />
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ))}

        {comments.length === 0 && (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            Nenhum comentário ainda. Seja o primeiro!
          </p>
        )}
      </div>
    </div>
  );
};
