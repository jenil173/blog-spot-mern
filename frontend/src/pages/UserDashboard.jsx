import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userAPI, postAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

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
    fetchUserPosts();
  }, []);

  const fetchUserPosts = async () => {
    try {
      const response = await userAPI.getUserPosts();
      setPosts(response.data.data);
      console.log('User posts:', response.data.data);
    } catch (error) {
      toast.error('Error fetching posts');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (postId) => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await postAPI.deletePost(postId);
      toast.success('Post deleted successfully');
      fetchUserPosts();
    } catch (error) {
      toast.error('Error deleting post');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user?.name}!</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">My Posts</h2>
            <p className="text-gray-600 mt-1">
              You have {posts.length} {posts.length === 1 ? 'post' : 'posts'}
            </p>
          </div>
          <Link
            to="/create"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Create New Post
          </Link>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 mb-4">You haven't created any posts yet.</p>
          <Link
            to="/create"
            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Create Your First Post
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <div
              key={post._id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              {post.media && post.media.length > 0 && (
                <img
                  src={getImageUrl(post.media[0].url)}
                  alt={post.title}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    console.error('Image load error:', e.target.src);
                    e.target.style.display = 'none';
                  }}
                  onLoad={(e) => {
                    console.log('✅ Dashboard image loaded:', e.target.src);
                  }}
                />
              )}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-3">{post.content}</p>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                  <span>👁️ {post.views}</span>
                  <span>❤️ {post.likeCount || 0}</span>
                  <span>📅 {new Date(post.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="flex space-x-2">
                  <Link
                    to={`/post/${post._id}`}
                    className="flex-1 text-center bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    View
                  </Link>
                  <Link
                    to={`/edit/${post._id}`}
                    className="flex-1 text-center bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(post._id)}
                    className="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;