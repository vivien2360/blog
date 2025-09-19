import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  try {
    const auth = JSON.parse(localStorage.getItem("auth")) || {};
    if (auth.token) return children;
  } catch (e) {
    // ignore parse errors
  }
  return <Navigate to="/profile/Guest" replace />;
}
