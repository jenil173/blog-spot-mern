import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postAPI, commentAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PostDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState('');
  const [loading, setLoading] = useState(true);

  // FIX: Helper function to get correct image URL
  const getImageUrl = (mediaUrl) => {
    if (!mediaUrl) return '';
    if (mediaUrl.startsWith('http://') || mediaUrl.startsWith('https://')) {
      return mediaUrl;
    }
    if (mediaUrl.startsWith('/uploads')) {
      return `http://localhost:5000${mediaUrl}`;
    }
    return `http://localhost:5000/uploads/${mediaUrl}`;
  };

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await postAPI.getPost(id);
      setPost(response.data.data);
      console.log('Post data:', response.data.data); // Debug log
      if (response.data.data.media && response.data.data.media.length > 0) {
        console.log('Media URLs:', response.data.data.media);
      }
    } catch (error) {
      toast.error('Error fetching post');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await commentAPI.getComments(id);
      setComments(response.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like posts');
      return;
    }

    try {
      await postAPI.likePost(id);
      fetchPost();
    } catch (error) {
      toast.error('Error liking post');
      console.error(error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to comment');
      return;
    }

    if (!commentText.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    try {
      await commentAPI.createComment({ postId: id, text: commentText });
      setCommentText('');
      fetchComments();
      toast.success('Comment added');
    } catch (error) {
      toast.error('Error adding comment');
      console.error(error);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editText.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    try {
      await commentAPI.updateComment(commentId, { text: editText });
      setEditingComment(null);
      setEditText('');
      fetchComments();
      toast.success('Comment updated');
    } catch (error) {
      toast.error('Error updating comment');
      console.error(error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      await commentAPI.deleteComment(commentId);
      fetchComments();
      toast.success('Comment deleted');
    } catch (error) {
      toast.error('Error deleting comment');
      console.error(error);
    }
  };

  const handleDeletePost = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await postAPI.deletePost(id);
      toast.success('Post deleted');
      navigate('/');
    } catch (error) {
      toast.error('Error deleting post');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">Loading post...</div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">Post not found</div>
      </div>
    );
  }

  const isOwner = user?._id === post.author._id;
  const canDelete = isOwner || isAdmin;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        {post.media && post.media.length > 0 && (
          <img
            src={getImageUrl(post.media[0].url)}
            alt={post.title}
            className="w-full h-96 object-cover"
            onError={(e) => {
              console.error('Image load error:', e.target.src);
              e.target.style.display = 'none';
            }}
            onLoad={(e) => {
              console.log('✅ Image loaded successfully:', e.target.src);
            }}
          />
        )}
        
        <div className="p-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-4xl font-bold text-gray-800">{post.title}</h1>
            {canDelete && (
              <div className="flex gap-2">
                {isOwner && (
                  <button
                    onClick={() => navigate(`/edit/${post._id}`)}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                  >
                    Edit
                  </button>
                )}
                <button
                  onClick={handleDeletePost}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4 text-gray-600 mb-6">
            <div className="flex items-center space-x-2">
              <span className="font-medium">{post.author.name}</span>
            </div>
            <span>•</span>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
            <span>•</span>
            <span>👁️ {post.views} views</span>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags?.map((tag, index) => (
              <span
                key={index}
                className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="prose max-w-none mb-6">
            <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
          </div>

          <button
            onClick={handleLike}
            className={`flex items-center space-x-2 ${
              post.likes.includes(user?._id)
                ? 'text-red-500'
                : 'text-gray-600 hover:text-red-500'
            }`}
          >
            <span>❤️ {post.likeCount || 0} Likes</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Comments ({comments.length})
        </h2>

        {isAuthenticated && (
          <form onSubmit={handleAddComment} className="mb-6">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows="3"
            />
            <button
              type="submit"
              className="mt-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Add Comment
            </button>
          </form>
        )}

        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment._id} className="border-b border-gray-200 pb-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="font-medium text-gray-800">
                      {comment.authorId?.name || 'Anonymous'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {editingComment === comment._id ? (
                    <div>
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        rows="3"
                      />
                      <div className="mt-2 space-x-2">
                        <button
                          onClick={() => handleEditComment(comment._id)}
                          className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingComment(null);
                            setEditText('');
                          }}
                          className="bg-gray-500 text-white px-4 py-1 rounded hover:bg-gray-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-700">{comment.text}</p>
                  )}
                </div>

                {isAuthenticated && (user?._id === comment.authorId?._id || isAdmin) && editingComment !== comment._id && (
                  <div className="flex space-x-2 ml-4">
                    {user?._id === comment.authorId?._id && (
                      <button
                        onClick={() => {
                          setEditingComment(comment._id);
                          setEditText(comment.text);
                        }}
                        className="text-blue-600 hover:text-blue-700 text-sm"
                      >
                        Edit
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {comments.length === 0 && (
          <p className="text-center text-gray-500 py-8">
            No comments yet. Be the first to comment!
          </p>
        )}
      </div>
    </div>
  );
};

export default PostDetails;