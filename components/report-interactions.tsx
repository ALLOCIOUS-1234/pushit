'use client';

import { useState, useEffect } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface ReportInteractionsProps {
  reportId: string;
  initialLikes: number;
  initialComments: any[];
  user: {
    id: string;
    name: string;
    avatar_url: string | null;
  } | null;
}

export function ReportInteractions({ reportId, initialLikes, initialComments, user }: ReportInteractionsProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [comments, setComments] = useState(initialComments);
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);

  // Check if the current user has liked the report
  useEffect(() => {
    const checkLikeStatus = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('report_id', reportId)
        .eq('user_id', user.id)
        .single();

      if (!error && data) {
        setIsLiked(true);
      }
    };

    checkLikeStatus();
  }, [reportId, user]);

  const handleLike = async () => {
    if (!user) {
      toast.error('Please log in to like reports');
      return;
    }

    setIsLoading(true);
    
    try {
      if (isLiked) {
        // Unlike
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('report_id', reportId)
          .eq('user_id', user.id);

        if (!error) {
          setLikes(prev => prev - 1);
          setIsLiked(false);
        }
      } else {
        // Like
        const { error } = await supabase
          .from('likes')
          .insert([{ report_id: reportId, user_id: user.id }]);

        if (!error) {
          setLikes(prev => prev + 1);
          setIsLiked(true);
        }
      }
    } catch (error) {
      console.error('Error updating like:', error);
      toast.error('Failed to update like');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !commentText.trim()) return;
    
    setIsLoading(true);
    
    try {
      const { data: newComment, error } = await supabase
        .from('comments')
        .insert([{
          report_id: reportId,
          user_id: user.id,
          content: commentText.trim(),
          user_name: user.name,
          user_avatar: user.avatar_url
        }])
        .select()
        .single();

      if (error) throw error;

      setComments(prev => [{
        ...newComment,
        user: {
          name: user.name,
          avatar_url: user.avatar_url
        }
      }, ...prev]);
      
      setCommentText('');
      toast.success('Comment added');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          disabled={isLoading}
          className={`flex items-center space-x-1 ${isLiked ? 'text-red-500' : ''}`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          <span>{likes}</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowComments(!showComments)}
          className="flex items-center space-x-1"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{comments.length}</span>
        </Button>
      </div>

      {showComments && (
        <div className="space-y-4">
          <form onSubmit={handleCommentSubmit} className="space-y-2">
            <Textarea
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={isLoading}
              className="min-h-[80px]"
            />
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={!commentText.trim() || isLoading}>
                {isLoading ? 'Posting...' : 'Post Comment'}
              </Button>
            </div>
          </form>

          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="flex items-start space-x-3">
                <Avatar className="h-8 w-8">
                  {comment.user_avatar ? (
                    <AvatarImage src={comment.user_avatar} alt={comment.user_name} />
                  ) : (
                    <AvatarFallback>
                      {comment.user_name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className="flex-1">
                  <div className="rounded-lg bg-gray-50 p-3">
                    <p className="text-sm font-medium">{comment.user_name}</p>
                    <p className="text-sm text-gray-700">{comment.content}</p>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(comment.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            
            {comments.length === 0 && (
              <p className="text-center text-sm text-gray-500">No comments yet. Be the first to comment!</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
