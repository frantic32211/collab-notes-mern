import React, { useState } from "react";
import api from "../api/axios.js";
import { useNavigate } from "react-router-dom";

export default function ShareDialog({ note, onUpdated }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const nav = useNavigate();

  const share = async () => {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(`/notes/${note._id}/share`, {
        email,
        role,
      });
      onUpdated(data);
      setEmail("");
      setRole("viewer");
      setTimeout(() => nav("/dashboard"), 2000);
    } catch (err) {
      setError(err?.response?.data?.message || "Share failed");
    } finally {
      setBusy(false);
    }
  };

  const unshare = async (email) => {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(`/notes/${note._id}/unshare`, { email });
      onUpdated(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Unshare failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border rounded-lg p-4 shadow-sm bg-white">
      <h4 className="text-lg font-semibold mb-3">Sharing</h4>

      <div className="flex gap-2 mb-3">
        <input
          placeholder="user@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 border rounded-lg px-3 py-2 text-sm"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="border rounded-lg px-2 py-2 text-sm"
        >
          <option value="viewer">Viewer</option>
          <option value="editor">Editor</option>
        </select>
        <button
          disabled={busy}
          onClick={share}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          Add / Update
        </button>
      </div>

      {error && <div className="text-sm text-red-600 mb-2">{error}</div>}

      <div className="mt-3">
        <div className="text-sm font-medium text-gray-600 mb-2">
          Current access
        </div>
        <ul className="space-y-1">
          <li className="text-sm">
            <strong>Owner</strong>: You
          </li>
          {note.sharedWith?.map((sw) => (
            <li
              key={sw.user}
              className="flex items-center justify-between text-sm border-b py-1"
            >
              <span>
                {sw.email || sw.user} — {}
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${
                    sw.role === "editor"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {sw.role}
                </span>
              </span>
              <button
                onClick={() => unshare(sw.email || sw.user)}
                className="ml-3 px-2 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <div className="text-xs text-gray-500 mt-2">
          Tip: To share, the target user must already be registered.
        </div>
      </div>
    </div>
  );
}
