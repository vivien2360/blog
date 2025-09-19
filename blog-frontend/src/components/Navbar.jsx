import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const auth = localStorage.getItem('auth');
    if (auth) {
      try {
        const userData = JSON.parse(auth);
        setUser(userData.user);
      } catch (err) {
        console.error('Failed to parse auth data:', err);
      }
    }
  }, []);

  return (
    <nav className="bg-gray-900 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold">
          Blog's up
        </Link>

        {/* Hamburger */}
        <button onClick={() => setOpen(!open)} className="md:hidden block text-white">
          ☰
        </button>

        {/* Links */}
        <div
          className={`flex-col md:flex md:flex-row md:space-x-6 absolute md:static left-0 top-14 bg-gray-900 md:bg-transparent w-full md:w-auto ${
            open ? "flex" : "hidden"
          }`}
        >
          <Link to="/posts" className="px-4 py-2 hover:text-yellow-400">
            Posts
          </Link>
          <Link to="/write" className="px-4 py-2 hover:text-yellow-400">
            Write
          </Link>
          <Link to="/about" className="px-4 py-2 hover:text-yellow-400">
            About
          </Link>
          {user ? (
            <button 
              onClick={() => {
                localStorage.removeItem('auth');
                setUser(null);
                navigate('/posts');
              }} 
              className="px-4 py-2 hover:text-yellow-400"
            >
              Logout
            </button>
          ) : (
            <Link to="/login" className="px-4 py-2 hover:text-yellow-400">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
