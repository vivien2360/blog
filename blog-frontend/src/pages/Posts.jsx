import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Loader2, MessageCircle, ThumbsUp, ThumbsDown, User } from "lucide-react";
import axios from "axios";

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newComments, setNewComments] = useState({});
  const navigate = useNavigate();
  const API_URL = "http://localhost:5000/api";

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${API_URL}/posts`);
      const postsData = res.data.map((p) => ({
        ...p,
        showComments: p.showComments || false,
        image: p.image ? `http://localhost:5000${p.image}` : null,
        comments: p.comments || [],
        date: new Date(p.date || p.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      }));
      setPosts(postsData);
    } catch (err) {
      console.error("Failed to load posts:", err);
      setError("Failed to load posts. Please make sure you are logged in and the server is running.");
      if (err.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this post?")) return;
    try {
      await axios.delete(`${API_URL}/posts/${id}`);
      await loadPosts();
    } catch (err) {
      console.error("Failed to delete post:", err);
      alert("Failed to delete post");
    }
  };

  const handleComment = async (postId) => {
    const commentText = newComments[postId]?.trim();
    if (!commentText) {
      alert('Please write a comment first');
      return;
    }

    try {
      const auth = JSON.parse(localStorage.getItem('auth') || '{}');
      if (!auth.token) {
        navigate('/login');
        return;
      }

      const response = await axios.post(
        `${API_URL}/posts/${postId}/comments`, 
        { text: commentText },
        {
          headers: {
            "Authorization": `Bearer ${auth.token}`
          }
        }
      );
      
      // Update the posts state with the new comment immediately
      setPosts(currentPosts => 
        currentPosts.map(post => {
          if (post.id === postId) {
            return {
              ...post,
              comments: [...(post.comments || []), {
                ...response.data,
                author: auth.user?.name || 'Anonymous'
              }]
            };
          }
          return post;
        })
      );
      
      // Clear the comment input
      setNewComments(prev => ({ ...prev, [postId]: '' }));
    } catch (err) {
      console.error('Failed to add comment:', err);
      if (err.response?.status === 401) {
        navigate('/login');
      } else {
        alert('Failed to add comment. Please try again.');
      }
    }
  };

  const handleCommentLike = async (postId, commentId, action) => {
    try {
      const auth = JSON.parse(localStorage.getItem('auth') || '{}');
      if (!auth.token) {
        navigate('/login');
        return;
      }

      const response = await axios.post(
        `${API_URL}/posts/${postId}/comments/${commentId}/${action}`,
        {},
        {
          headers: {
            "Authorization": `Bearer ${auth.token}`
          }
        }
      );
      
      // Update the posts state with the new like/dislike count
      setPosts(currentPosts => 
        currentPosts.map(post => {
          if (post.id === postId) {
            return {
              ...post,
              comments: post.comments.map(comment => {
                if (comment.id === commentId) {
                  return {
                    ...comment,
                    likes: action === 'like' ? (comment.likes || 0) + 1 : comment.likes,
                    dislikes: action === 'dislike' ? (comment.dislikes || 0) + 1 : comment.dislikes
                  };
                }
                return comment;
              })
            };
          }
          return post;
        })
      );
    } catch (err) {
      console.error(`Failed to ${action} comment:`, err);
      if (err.response?.status === 401) {
        navigate('/login');
      } else {
        alert(`Failed to ${action} comment. Please try again.`);
      }
    }
  };

  const handlePostLike = async (postId, action) => {
    try {
      const response = await axios.post(`${API_URL}/posts/${postId}/${action}`);
      
      // Update the posts state with the new like/dislike count
      setPosts(currentPosts => 
        currentPosts.map(post => {
          if (post.id === postId) {
            return {
              ...post,
              likes: action === 'like' ? (post.likes || 0) + 1 : post.likes,
              dislikes: action === 'dislike' ? (post.dislikes || 0) + 1 : post.dislikes
            };
          }
          return post;
        })
      );
    } catch (err) {
      console.error(`Failed to ${action} post:`, err);
      alert(`Failed to ${action} post. Please try again.`);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Posts</h1>
          <button
            onClick={() => navigate("/write")}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition"
          >
            New Post
          </button>
        </div>

        {loading && (
          <div className="text-center py-10">
            <Loader2 className="animate-spin mx-auto" size={32} />
            <p className="mt-2 text-gray-600">Loading posts...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        <div className="space-y-6">
          {!loading && !error && (
            posts.length > 0 ? (
              posts.map((post) => (
                <div key={post.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  {post.image && (
                    <div className="w-full h-64 relative bg-gray-100">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.log('Image failed to load:', post.image);
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/800x400?text=Image+Not+Found';
                        }}
                        onLoad={() => console.log('Image loaded successfully:', post.image)}
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h2 className="text-2xl font-bold mb-4 text-gray-900">{post.title}</h2>
                    <p className="text-gray-600 mb-6 whitespace-pre-wrap">{post.content}</p>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => {
                            setPosts(posts.map(p => ({
                              ...p,
                              showComments: p.id === post.id ? !p.showComments : p.showComments
                            })));
                          }}
                          className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition"
                        >
                          <MessageCircle size={18} />
                          <span>
                            {post.showComments ? 'Hide Comments' : `View Comments (${post.comments?.length || 0})`}
                          </span>
                        </button>
                      </div>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="p-2 rounded-full hover:bg-red-50 text-red-500 transition-colors"
                        title="Remove post"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center space-x-4">
                        <span>Posted on {post.date}</span>
                        {post.author && (
                          <>
                            <span>•</span>
                            <div className="flex items-center">
                              <User size={16} className="mr-1" />
                              <span>{post.author}</span>
                            </div>
                          </>
                        )}
                      </div>
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => handlePostLike(post.id, 'like')}
                          className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition-colors"
                        >
                          <ThumbsUp size={16} />
                          <span>{post.likes || 0}</span>
                        </button>
                        <button
                          onClick={() => handlePostLike(post.id, 'dislike')}
                          className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors"
                        >
                          <ThumbsDown size={16} />
                          <span>{post.dislikes || 0}</span>
                        </button>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <div className="mb-4">
                        <textarea
                          placeholder="Write a comment..."
                          value={newComments[post.id] || ''}
                          onChange={(e) => setNewComments(prev => ({
                            ...prev,
                            [post.id]: e.target.value
                          }))}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows="2"
                        />
                        <button
                          onClick={() => handleComment(post.id)}
                          className="mt-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-900 transition"
                        >
                          Add Comment
                        </button>
                      </div>

                      {post.showComments && (
                        <div className="space-y-3 mt-4">
                          {post.comments?.map((comment) => (
                            <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                              <p className="text-gray-700 mb-2">{comment.text}</p>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-400">
                                  {new Date(comment.createdAt).toLocaleDateString()}
                                </span>
                                <div className="flex items-center space-x-4">
                                  <button
                                    onClick={() => handleCommentLike(post.id, comment.id, 'like')}
                                    className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition-colors"
                                  >
                                    <ThumbsUp size={14} />
                                    <span className="text-xs">{comment.likes || 0}</span>
                                  </button>
                                  <button
                                    onClick={() => handleCommentLike(post.id, comment.id, 'dislike')}
                                    className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors"
                                  >
                                    <ThumbsDown size={14} />
                                    <span className="text-xs">{comment.dislikes || 0}</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                          
                          {post.comments?.length === 0 && (
                            <p className="text-gray-500 text-center py-4">No comments yet. Be the first to comment!</p>
                          )}
                        </div>
                      )}
                    </div>


                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-10">No posts yet. Be the first to create one!</p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
