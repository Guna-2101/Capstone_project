import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  Save,
  StickyNote
} from "lucide-react";

import "./SmartNotes.css";

function SmartNotes() {
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("studyflowNotes")) || [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [noteForm, setNoteForm] = useState({
    title: "",
    subject: "",
    content: ""
  });

  useEffect(() => {
    localStorage.setItem("studyflowNotes", JSON.stringify(notes));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter((note) =>
      `${note.title} ${note.subject} ${note.content}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [notes, search]);

  const openNewNote = () => {
    setNoteForm({ title: "", subject: "", content: "" });
    setEditingId(null);
    setShowEditor(true);
  };

  const editNote = (note) => {
    setNoteForm({
      title: note.title,
      subject: note.subject,
      content: note.content
    });

    setEditingId(note.id);
    setShowEditor(true);
  };

  const saveNote = (e) => {
    e.preventDefault();

    if (!noteForm.title.trim() || !noteForm.content.trim()) {
      return;
    }

    if (editingId) {
      setNotes((previous) =>
        previous.map((note) =>
          note.id === editingId
            ? { ...note, ...noteForm, updatedAt: new Date().toISOString() }
            : note
        )
      );
    } else {
      setNotes((previous) => [
        {
          id: Date.now(),
          ...noteForm,
          createdAt: new Date().toISOString()
        },
        ...previous
      ]);
    }

    setShowEditor(false);
    setEditingId(null);
    setNoteForm({ title: "", subject: "", content: "" });
  };

  const deleteNote = (id) => {
    if (window.confirm("Delete this note?")) {
      setNotes((previous) =>
        previous.filter((note) => note.id !== id)
      );
    }
  };

  return (
    <section className="smart-notes-page">
      <div className="notes-heading">
        <div>
          <span className="eyebrow">YOUR PERSONAL KNOWLEDGE SPACE</span>
          <h2>Smart Notes</h2>
          <p>Save your important ideas, concepts and study notes.</p>
        </div>

        <button className="primary-btn" onClick={openNewNote}>
          <Plus size={18} />
          Create note
        </button>
      </div>

      <div className="notes-search">
        <Search size={19} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes by title, subject or content..."
        />
      </div>

      <div className="notes-summary">
        <BookOpen size={20} />
        <span>{notes.length} notes saved</span>
      </div>

      {filteredNotes.length === 0 ? (
        <div className="notes-empty">
          <StickyNote size={42} />
          <h3>No notes found</h3>
          <p>Create a note to start building your knowledge library.</p>
          <button className="text-btn" onClick={openNewNote}>
            + Create your first note
          </button>
        </div>
      ) : (
        <div className="notes-grid">
          {filteredNotes.map((note) => (
            <article className="note-card" key={note.id}>
              <div className="note-card-top">
                <span className="note-subject">
                  {note.subject || "General"}
                </span>

                <div className="note-actions">
                  <button onClick={() => editNote(note)} title="Edit note">
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => deleteNote(note.id)}
                    title="Delete note"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <h3>{note.title}</h3>

              <p className="note-content">{note.content}</p>

              <small>
                {note.updatedAt
                  ? "Updated "
                  : "Created "}
                {new Date(note.updatedAt || note.createdAt).toLocaleDateString()}
              </small>
            </article>
          ))}
        </div>
      )}

      {showEditor && (
        <div className="notes-modal-overlay">
          <form className="notes-editor" onSubmit={saveNote}>
            <div className="notes-editor-heading">
              <h3>{editingId ? "Edit note" : "Create new note"}</h3>

              <button
                type="button"
                onClick={() => setShowEditor(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>Note title</label>
            <input
              value={noteForm.title}
              onChange={(e) =>
                setNoteForm({ ...noteForm, title: e.target.value })
              }
              placeholder="Example: Maxwell's Equations"
              required
            />

            <label>Subject</label>
            <input
              value={noteForm.subject}
              onChange={(e) =>
                setNoteForm({ ...noteForm, subject: e.target.value })
              }
              placeholder="Example: Electromagnetic Fields"
            />

            <label>Note content</label>
            <textarea
              rows="8"
              value={noteForm.content}
              onChange={(e) =>
                setNoteForm({ ...noteForm, content: e.target.value })
              }
              placeholder="Write your study notes here..."
              required
            />

            <button type="submit" className="primary-btn">
              <Save size={17} />
              Save note
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default SmartNotes;