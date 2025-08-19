import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios.js";
import { AuthContext } from "../context/AuthContext.jsx";
import { io } from "socket.io-client";
import ShareDialog from "../components/ShareDialog.jsx";

const useDebouncedCallback = (fn, delay) => {
  const timer = useRef(null);
  return (...args) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => fn(...args), delay);
  };
};

export default function Editor() {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [note, setNote] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("disconnected");
  const [error, setError] = useState("");
  const [polling, setPolling] = useState(false);
  const socketRef = useRef(null);
  const pollRef = useRef(null);

  const editable = useMemo(
    () => note?.access === "owner" || note?.access === "editor",
    [note]
  );

  const fetchNote = async () => {
    try {
      const { data } = await api.get(`/notes/${id}`);
      setNote(data);
      setTitle(data.title || "");
      setContent(data.content || "");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load note");
    }
  };

  // Polling fallback (runs when socket disconnected)
  const startPolling = () => {
    if (pollRef.current) return;
    setPolling(true);
    pollRef.current = setInterval(fetchNote, 5000);
  };
  const stopPolling = () => {
    setPolling(false);
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = null;
  };

  useEffect(() => {
    fetchNote();
  }, [id]);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL, {
      auth: { token },
      transports: ["websocket"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setStatus("connected");
      stopPolling();
      socket.emit("join_note", { noteId: id });
    });
    socket.on("disconnect", () => {
      setStatus("disconnected");
      startPolling();
    });
    socket.on("error_message", (msg) =>
      setError(msg?.message || "Socket error")
    );
    socket.on("server_note_init", (n) => {
      setNote(n);
      setTitle(n.title || "");
      setContent(n.content || "");
    });
    socket.on("server_note_update", (n) => {
      setNote(n);
      setTitle(n.title || "");
      setContent(n.content || "");
    });

    return () => {
      socket.emit("leave_note", { noteId: id });
      socket.disconnect();
      stopPolling();
    };
  }, [id, token]);

  const sendUpdate = useDebouncedCallback((patch) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("client_note_update", { noteId: id, ...patch });
    } else {
      // Fallback to REST when offline
      api.put(`/notes/${id}`, patch).catch(() => {});
    }
  }, 400);

  const onTitle = (v) => {
    setTitle(v);
    if (editable) sendUpdate({ title: v });
  };
  const onContent = (v) => {
    setContent(v);
    if (editable) sendUpdate({ content: v });
  };

  if (!note) return <p className="text-gray-500">Loading...</p>;

  return (
    <div className="grid gap-4 max-w-5xl mx-auto p-4 h-[580px] ">
      <div className="flex items-center gap-3">
        <input
          value={title}
          onChange={(e) => onTitle(e.target.value)}
          placeholder="Untitled note"
          disabled={!editable}
          className="flex-1 border rounded-lg px-3 py-2 text-lg font-medium disabled:bg-gray-300 disabled:text-gray-500"
        />
        <span
          className={`px-2 py-1 rounded text-xs font-semibold ${
            note.access === "owner"
              ? "bg-green-100 text-green-700"
              : note.access === "editor"
              ? "bg-blue-100 text-blue-700"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {note.access}
        </span>
        <span className="text-xs text-gray-500">
          RT: {status}
          {polling ? " (polling)" : ""}
        </span>
      </div>

      <textarea
        rows={18}
        value={content}
        onChange={(e) => onContent(e.target.value)}
        placeholder="Start typing..."
        disabled={!editable}
        className="w-full h-full border rounded-lg p-3 text-sm leading-relaxed resize-none disabled:bg-gray-300 disabled:text-gray-500"
      />

      {note.access === "owner" && (
        <ShareDialog
          note={note}
          onUpdated={(updated) => {
            setNote(updated);
          }}
        />
      )}

      {error && <div className="text-sm text-red-600">{error}</div>}
    </div>
  );
}
