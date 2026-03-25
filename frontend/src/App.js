

// ================= FRONTEND (React - Simple Advanced Features UI) =================

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedNotes, setSelectedNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const fetchNotes = async () => {
    const res = await axios.get('http://localhost:5000/notes');
    setNotes(res.data);
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const addNote = async () => {
    if (!title || !content) return;
    await axios.post('http://localhost:5000/notes', { title, content });
    setTitle('');
    setContent('');
    fetchNotes();
  };

  const deleteNote = async (id) => {
    await axios.delete(`http://localhost:5000/notes/${id}`);

    if (activeNote && activeNote._id === id) {
      setActiveNote(null);
    }

    fetchNotes();
};

 const deleteMultiple = async () => {
  await Promise.all(
    selectedNotes.map(id =>
      axios.delete(`http://localhost:5000/notes/${id}`)
    )
  );

  if (activeNote && selectedNotes.includes(activeNote._id)) {
    setActiveNote(null);
  }

  setSelectedNotes([]);
  fetchNotes();
};    

  const toggleSelect = (id) => {
    setSelectedNotes(prev =>
      prev.includes(id) ? prev.filter(n => n !== id) : [...prev, id]
    );
  };

  const openNote = (note) => {
    setActiveNote(note);
    setEditMode(false);
  };

  const updateNote = async () => {
    await axios.put(`http://localhost:5000/notes/${activeNote._id}`, activeNote);
    setEditMode(false);
    fetchNotes();
  };

  return (
    <div className="container">
      <h1>📝 Notes App</h1>

      {/* Create Note */}
      <div className="form">
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Write your note..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button onClick={addNote}>Add Note</button>
      </div>

      {/* Bulk Delete */}
      {selectedNotes.length > 0 && (
        <button className="bulk-delete" onClick={deleteMultiple}>
          Delete Selected ({selectedNotes.length})
        </button>
      )}

      <div className="layout">

        {/* Notes List (Titles only) */}
        <div className="notes-list">
          {notes.map(note => (
            <div key={note._id} className="note-item">
              <input
                type="checkbox"
                checked={selectedNotes.includes(note._id)}
                onChange={() => toggleSelect(note._id)}
              />

              <span onClick={() => openNote(note)}>
                {note.title}
              </span>
            </div>
          ))}
        </div>

        {/* Note Viewer */}
        <div className="note-viewer">
          {activeNote ? (
            <>
              {editMode ? (
                <>
                  <input
                    value={activeNote.title}
                    onChange={(e) => setActiveNote({ ...activeNote, title: e.target.value })}
                  />
                  <textarea
                    value={activeNote.content}
                    onChange={(e) => setActiveNote({ ...activeNote, content: e.target.value })}
                  />
                  <button onClick={updateNote}>Save</button>
                </>
              ) : (
                <>
                  <h2>{activeNote.title}</h2>
                  <p>{activeNote.content}</p>
                  <button onClick={() => setEditMode(true)}>Edit</button>
                  <button onClick={() => deleteNote(activeNote._id)}>Delete</button>
                </>
              )}
            </>
          ) : (
            <p>Select a note to view</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;


// ================= INSTALLATION =================

// Backend:
// npm init -y
// npm install express mongoose cors
// node server.js

// Frontend:
// npx create-react-app client
// cd client
// npm install axios
// npm start
