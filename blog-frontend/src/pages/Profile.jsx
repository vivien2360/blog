import React, { useState, useEffect, useRef } from "react";
import { Pencil } from "lucide-react";

export default function Profile() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    bio: "",
    profession: "",
    dob: "",
    profileImage: null,
  });

  const [loggedIn, setLoggedIn] = useState(false);
  const [editing, setEditing] = useState(false);
  const fileInputRef = useRef(null);

  // Load profile from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("auth");
    if (saved) {
      const parsed = JSON.parse(saved);
      setFormData((prev) => ({ ...prev, ...parsed.user }));
      setLoggedIn(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, profileImage: file }));
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, profileImage: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // --- Profile update ---
    if (loggedIn || editing) {
      const payload = new FormData();
      for (const key in formData) {
        if (formData[key] instanceof File) {
          payload.append(key, formData[key]);
        } else if (formData[key] != null) {
          payload.append(key, formData[key]);
        }
      }

      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/profile", {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: payload,
        });

        const data = await res.json();
        if (res.ok) {
          const profile = {
            ...data.profile,
            profileImage: data.profile.profileImage
              ? `http://localhost:5000${data.profile.profileImage}`
              : null,
          };
          setFormData((prev) => ({ ...prev, ...profile }));
          setLoggedIn(true);
          setEditing(false);

          const existingToken = localStorage.getItem("token");
          localStorage.setItem(
            "auth",
            JSON.stringify({ token: existingToken, user: profile })
          );

          // 🔥 Tell Navbar & others that auth changed
          window.dispatchEvent(new Event("authChange"));
        } else {
          alert(data.message || "Failed to save profile");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to connect to backend");
      }
      return;
    }

    // --- Login only ---
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      if (res.ok) {
        const payload = await res.json();
        localStorage.setItem(
          "auth",
          JSON.stringify({ token: payload.token, user: payload.user })
        );
        localStorage.setItem("token", payload.token);
        setFormData((prev) => ({ ...prev, ...payload.user }));
        setLoggedIn(true);

        // 🔥 Notify Navbar instantly
        window.dispatchEvent(new Event("authChange"));
      } else {
        const data = await res.json();
        alert(data.message || "Invalid credentials");
      }
    } catch (err) {
      console.error(err);
      alert("Auth failed");
    }
  };

  // ---- Profile View ----
  if (loggedIn && !editing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
        <div className="bg-gray-900 rounded-xl shadow-xl p-10 w-full max-w-md flex flex-col items-center text-white">
          {formData.profileImage && (
            <img
              src={formData.profileImage}
              alt="Profile"
              className="w-32 h-32 rounded-full border-4 border-gray-700 shadow-lg mb-4 object-cover"
            />
          )}
          <h2 className="text-2xl font-bold">{formData.name}</h2>
          <div className="mt-4 w-full space-y-2 text-gray-200">
            <p>
              <strong>Email:</strong> {formData.email}
            </p>
            <p>
              <strong>Bio:</strong> {formData.bio}
            </p>
            <p>
              <strong>Profession:</strong> {formData.profession}
            </p>
            <p>
              <strong>Date of Birth:</strong> {formData.dob}
            </p>
          </div>
          <div className="mt-6 flex gap-4 w-full justify-center">
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-6 py-2 rounded-lg shadow-md font-medium transition"
            >
              <Pencil size={16} /> Edit Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---- Login / Edit Form ----
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-gray-900 rounded-xl shadow-xl p-10 w-full max-w-md text-white">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {editing ? "Edit Profile" : "Login"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white"
              required
            />
          </div>
          <div>
            <label className="block mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white"
              required
            />
          </div>
          <div>
            <label className="block mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white"
              required
            />
          </div>
          <div>
            <label className="block mb-1">Bio</label>
            <input
              type="text"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white"
            />
          </div>
          <div>
            <label className="block mb-1">Profession</label>
            <input
              type="text"
              name="profession"
              value={formData.profession}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white"
            />
          </div>
          <div>
            <label className="block mb-1">Date of Birth</label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white"
            />
          </div>
          <div>
            <label className="block mb-1">Profile Image</label>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full text-gray-200"
            />
            {formData.profileImage && (
              <div className="mt-2 relative">
                <img
                  src={
                    typeof formData.profileImage === "string"
                      ? formData.profileImage
                      : URL.createObjectURL(formData.profileImage)
                  }
                  alt="Preview"
                  className="w-32 h-32 rounded-full object-cover border-2 border-gray-700"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-0 right-0 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                >
                  X
                </button>
              </div>
            )}
          </div>
          <button
            type="submit"
            className="w-full bg-gray-800 text-white py-2.5 rounded-lg shadow-md hover:bg-gray-700 transition"
          >
            {editing ? "Update Profile" : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
