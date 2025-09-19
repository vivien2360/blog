import PropTypes from "prop-types";
import { FaShareAlt } from "react-icons/fa";

export default function ShareButtons({ postId, title }) {
  if (!postId || !title) return null;

  const shareUrl = `${window.location.origin}/posts/${postId}`;

  const handleShare = async () => {
    if (navigator.share) {
      // Use Web Share API if available (mobile-friendly)
      try {
        await navigator.share({
          title,
          url: shareUrl,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      // Fallback: copy URL to clipboard
      try {
        await navigator.clipboard.writeText(shareUrl);
        alert("Post URL copied to clipboard!");
      } catch (err) {
        console.error("Failed to copy URL:", err);
      }
    }
  };

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition px-3 py-2 border rounded-lg hover:bg-gray-100"
    >
      <FaShareAlt size={18} />
      <span className="text-sm">Share</span>
    </button>
  );
}

ShareButtons.propTypes = {
  postId: PropTypes.number.isRequired,
  title: PropTypes.string.isRequired,
};
