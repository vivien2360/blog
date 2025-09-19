import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import axios from 'axios';

export default function Comment({ comment, postId, onUpdate }) {
  const [likes, setLikes] = useState(comment.likes || 0);
  const [dislikes, setDislikes] = useState(comment.dislikes || 0);

  const handleLike = async () => {
    try {
      const res = await axios.post(`http://localhost:5000/api/posts/${postId}/comments/${comment.id}/like`);
      setLikes(res.data.likes);
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error('Failed to like comment:', err);
    }
  };

  const handleDislike = async () => {
    try {
      const res = await axios.post(`http://localhost:5000/api/posts/${postId}/comments/${comment.id}/dislike`);
      setDislikes(res.data.dislikes);
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error('Failed to dislike comment:', err);
    }
  };

  return (
    <div className="py-3 border-b last:border-b-0">
      <p className="text-gray-700 mb-2">{comment.text}</p>
      <div className="flex items-center gap-4">
        <button
          onClick={handleLike}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-500 transition"
        >
          <ThumbsUp size={16} />
          <span>{likes}</span>
        </button>
        <button
          onClick={handleDislike}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 transition"
        >
          <ThumbsDown size={16} />
          <span>{dislikes}</span>
        </button>
        <span className="text-xs text-gray-400">
          {new Date(comment.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}