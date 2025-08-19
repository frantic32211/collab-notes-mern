import React, { useEffect, useState } from "react";
import api from "../api/axios.js";
import NoteList from "../components/NoteList.jsx";

export default function Dashboard() {
  const [owned, setOwned] = useState([]);
  const [shared, setShared] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [o, s] = await Promise.all([
        api.get("/notes/owned"),
        api.get("/notes/shared"),
      ]);
      setOwned(o.data);
      setShared(s.data);
    } catch (err) {
      setError("Failed to load notes");
    } finally {
      setLoading(false);
    }
  };

  const createNote = async () => {
    const { data } = await api.post("/notes", {
      title: "New Note",
      content: "",
    });
    await load();
    window.location.href = `/notes/${data._id}`;
  };

  useEffect(() => {
    load();
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-[80vh] text-lg text-gray-600">
        Loading...
      </div>
    );
  if (error)
    return (
      <div className="flex justify-center items-center h-[80vh] text-lg text-red-600 font-semibold">
        {error}
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-10">
      <div>
        <button
          onClick={createNote}
          className="mb-4 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg shadow hover:bg-blue-700 transition"
        >
          + New Note
        </button>
        <NoteList title="Owned by me" notes={owned} />
      </div>

      <div>
        <NoteList title="Shared with me" notes={shared} />
      </div>
    </div>
  );
}
