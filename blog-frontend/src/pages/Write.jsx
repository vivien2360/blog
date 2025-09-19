import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import axios from "axios";

export default function Write() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    imageFile: null,
    authorName: ""
  });
  
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);

  useEffect(() => {
    const auth = JSON.parse(localStorage.getItem("auth") || "{}");
    if (auth.user?.name) {
      setIsAnonymous(false);
      setFormData(prev => ({ ...prev, authorName: auth.user.name }));
    }
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    if (!file.type.match(/^image\/(jpeg|png|gif|jpg)$/i)) {
      setError("Only JPEG, PNG, and GIF images are allowed");
      return;
    }

    setFormData(prev => ({ ...prev, imageFile: file }));
    setError("");

    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.onerror = () => setError("Failed to read image file");
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, imageFile: null }));
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isAnonymous && !formData.authorName.trim()) {
      setError("Please provide an author name");
      return;
    }

    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Title and content are required");
      return;
    }

    if (formData.content.trim().length < 10) {
      setError("Content must be at least 10 characters");
      return;
    }

    const postData = new FormData();
    postData.append("title", formData.title.trim());
    postData.append("content", formData.content.trim());
    if (isAnonymous) {
      postData.append("authorName", formData.authorName.trim());
    }
    if (formData.imageFile) {
      postData.append("image", formData.imageFile);
    }

    try {
      setLoading(true);
      const auth = JSON.parse(localStorage.getItem("auth") || "{}");
      const headers = auth.token ? { Authorization: `Bearer ${auth.token}` } : {};

      const response = await axios.post("http://localhost:5000/api/posts", postData, { headers });

      if (response.data?.id) {
        setFormData({ title: "", content: "", imageFile: null, authorName: "" });
        setPreview(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        navigate("/posts");
      }
    } catch (err) {
      console.error("Failed to publish:", err);
      setError(err.response?.data?.message || "Failed to publish post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 flex justify-center">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6 border-b pb-3">
          Create New Blog Post
        </h2>

        {error && (
          <div className="mb-4 text-red-600 font-medium">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Blog Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter title"
              className="w-full rounded-md border border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-300 transition px-3 py-2 text-base"
              required
            />
          </div>

          {isAnonymous && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Author Name
              </label>
              <input
                type="text"
                name="authorName"
                value={formData.authorName}
                onChange={handleChange}
                placeholder="Enter your name"
                className="w-full rounded-md border border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-300 transition px-3 py-2 text-base"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Featured Image
            </label>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageUpload}
              className="block w-full text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 hover:file:bg-blue-100 cursor-pointer"
            />
            {preview && (
              <div className="relative mt-4">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-md shadow-md border"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-full hover:bg-black/80 transition"
                  aria-label="Remove image"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Blog Content
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Write your blog post..."
              rows="6"
              className="w-full rounded-md border border-gray-300 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-300 transition px-3 py-2 text-base leading-relaxed resize-none"
              required
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2.5 rounded-md font-medium text-base shadow transition ${
                loading
                  ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                  : "bg-gray-900 text-white hover:bg-gray-700 focus:ring-2 focus:ring-gray-600"
              }`}
            >
              {loading ? "Publishing..." : "Publish Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
