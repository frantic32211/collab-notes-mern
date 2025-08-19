import React, { useContext } from "react";
import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Editor from "./pages/Editor.jsx";
import { AuthContext } from "./context/AuthContext.jsx";

const PrivateRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  return token ? children : <Navigate to="/login" replace />;
};

export default function App() {
  const { user, token, logout } = useContext(AuthContext);
  const nav = useNavigate();

  return (
    <>
      <nav className="bg-white shadow-md px-6 py-3 flex items-center justify-between">
        <Link
          to="/"
          className="text-3xl font-bold text-blue-600 hover:text-blue-700 transition"
        >
          Collab Notes
        </Link>

        <div className="flex items-center space-x-4">
          {token ? (
            <>
              <span className="text-sm text-gray-700">
                <span className="font-semibold">Hi, </span><span className="font-bold">{user?.name}</span>
              </span>
              <button
                onClick={() => nav("/dashboard")}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
              >
                Dashboard
              </button>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-500 border border-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => nav("/login")}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-600 transition"
              >
                Login
              </button>
              <button
                onClick={() => nav("/register")}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-600 transition"
              >
                Register
              </button>
            </>
          )}
        </div>
      </nav>
      <div className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/notes/:id"
            element={
              <PrivateRoute>
                <Editor />
              </PrivateRoute>
            }
          />
        </Routes>
      </div>
    </>
  );
}
