import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const BlogEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: '',
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [existingMedia, setExistingMedia] = useState([]);
  const [fetchLoading, setFetchLoading] = useState(true);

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
    if (isEditing) {
      fetchPost();
    } else {
      setFetchLoading(false);
    }
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await postAPI.getPost(id);
      const post = response.data.data;
      
      if (post.author._id !== user._id && user.role !== 'admin') {
        toast.error('You are not authorized to edit this post');
        navigate('/dashboard');
        return;
      }

      setFormData({
        title: post.title,
        content: post.content,
        tags: post.tags.join(', '),
      });
      setExistingMedia(post.media || []);
      console.log('Existing media:', post.media);
    } catch (error) {
      toast.error('Error fetching post');
      console.error(error);
      navigate('/dashboard');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
    console.log('Files selected:', selectedFiles.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('tags', formData.tags);

      files.forEach((file) => {
        formDataToSend.append('media', file);
        console.log('Appending file:', file.name);
      });

      if (isEditing) {
        await postAPI.updatePost(id, formDataToSend);
        toast.success('Post updated successfully');
      } else {
        await postAPI.createPost(formDataToSend);
        toast.success('Post created successfully');
      }

      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving post');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          {isEditing ? 'Edit Post' : 'Create New Post'}
        </h1>
        <p className="text-gray-600 mt-2">
          {isEditing ? 'Update your blog post' : 'Share your thoughts with the world'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8">
        <div className="mb-6">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter your post title..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="mb-6">
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
            Content *
          </label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            placeholder="Write your post content..."
            rows="12"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            required
          />
        </div>

        <div className="mb-6">
          <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            id="tags"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="e.g., technology, programming, web development"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            Separate tags with commas
          </p>
        </div>

        <div className="mb-6">
          <label htmlFor="media" className="block text-sm font-medium text-gray-700 mb-2">
            Media (Images/Videos)
          </label>
          <input
            type="file"
            id="media"
            onChange={handleFileChange}
            accept="image/*,video/*"
            multiple
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            You can upload multiple images or videos (max 10MB each)
          </p>
          
          {existingMedia.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Existing Media:</p>
              <div className="flex flex-wrap gap-2">
                {existingMedia.map((media, index) => (
                  <img
                    key={index}
                    src={getImageUrl(media.url)}
                    alt={`Media ${index + 1}`}
                    className="w-24 h-24 object-cover rounded border border-gray-300"
                    onError={(e) => {
                      console.error('Existing media load error:', e.target.src);
                      e.target.style.display = 'none';
                    }}
                    onLoad={(e) => {
                      console.log('✅ Existing media loaded:', e.target.src);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {files.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">New Files Selected:</p>
              <ul className="text-sm text-gray-600 space-y-1">
                {files.map((file, index) => (
                  <li key={index}>
                    {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : isEditing ? 'Update Post' : 'Create Post'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default BlogEditor;