import React from "react";
import { Link } from "react-router-dom";

export default function NoteList({ notes, title }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <span className="px-3 py-1 bg-blue-100 text-blue-600 text-sm font-medium rounded-full">
          {notes.length}
        </span>
      </div>

      {notes.length === 0 ? (
        <p className="text-sm text-gray-500 italic">No notes here yet.</p>
      ) : (
        <ul className="space-y-3">
          {notes.map((n) => (
            <li
              key={n._id}
              className="p-3 border rounded-lg hover:bg-gray-50 transition"
            >
              <Link to={`/notes/${n._id}`} className="block">
                <div className="font-medium text-gray-800 truncate">
                  {n.title || "Untitled"}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  updated {new Date(n.updatedAt).toLocaleString()}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
