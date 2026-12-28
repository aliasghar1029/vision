import { useState, useEffect } from 'react';

export default function Notepad({ notes, onNotesChange }) {
  const [text, setText] = useState(notes);

  useEffect(() => {
    // Load saved notes from localStorage
    const saved = localStorage.getItem('visiondraft-notes');
    if (saved) setText(saved);
  }, []);

  const handleChange = (e) => {
    setText(e.target.value);
    localStorage.setItem('visiondraft-notes', e.target.value);
    onNotesChange(e.target.value);
  };

  return (
    <textarea
      value={text}
      onChange={handleChange}
      placeholder="Add notes here..."
      className="w-full h-full resize-none overflow-y-auto bg-white border border-gray-200 rounded p-3 font-sans"
      style={{ fontSize: '14px' }}
    />
  );
}