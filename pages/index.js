import { useState, useEffect } from 'react';
import CanvasBoard from '../components/CanvasBoard';
import Notepad from '../components/Notepad';
import { FileText, Trash2, Save } from 'lucide-react';

export default function Home() {
  const [shapes, setShapes] = useState([]);
  const [notes, setNotes] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState('canvas'); // canvas, docs

  // Load saved shapes from localStorage
  useEffect(() => {
    const savedShapes = localStorage.getItem('visiondraft-shapes');
    if (savedShapes) {
      try {
        setShapes(JSON.parse(savedShapes));
      } catch (e) {
        console.error('Invalid shapes data', e);
      }
    }
    const savedNotes = localStorage.getItem('visiondraft-notes');
    if (savedNotes) {
      setNotes(savedNotes);
    }
  }, []);

  // Save shapes and notes to localStorage
  useEffect(() => {
    localStorage.setItem('visiondraft-shapes', JSON.stringify(shapes));
  }, [shapes]);

  useEffect(() => {
    localStorage.setItem('visiondraft-notes', notes);
  }, [notes]);

  const clearCanvas = () => {
    if (window.confirm('Clear all shapes?')) {
      setShapes([]);
      setSelectedId(null);
    }
  };

  const deleteSelected = () => {
    if (selectedId) {
      setShapes((prev) => prev.filter((s) => s.id !== selectedId));
      setSelectedId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Top Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderBottom: '1px solid #ddd', background: '#f9f9f9', flexWrap: 'wrap' }}>
        <div style={{ fontWeight: 'bold', fontSize: 16, marginRight: 10 }}>VisionDraft</div>
        <button
          onClick={() => setActiveTab('canvas')}
          style={{
            padding: '6px 14px',
            fontSize: 13,
            border: activeTab === 'canvas' ? '2px solid #000' : '1px solid #ccc',
            background: activeTab === 'canvas' ? '#e0e0ff' : '#fff',
            cursor: 'pointer'
          }}
        >
          🎨 Canvas
        </button>
        <button
          onClick={() => setActiveTab('docs')}
          style={{
            padding: '6px 14px',
            fontSize: 13,
            border: activeTab === 'docs' ? '2px solid #000' : '1px solid #ccc',
            background: activeTab === 'docs' ? '#e0e0ff' : '#fff',
            cursor: 'pointer'
          }}
        >
          📖 Docs
        </button>
        {activeTab === 'canvas' && (
          <>
            <button
              onClick={deleteSelected}
              disabled={!selectedId}
              style={{
                padding: '6px 14px',
                fontSize: 13,
                border: '1px solid #ccc',
                background: '#fff',
                cursor: selectedId ? 'pointer' : 'not-allowed',
                opacity: selectedId ? 1 : 0.5
              }}
            >
              🗑️ Delete Selected
            </button>
            <button
              onClick={clearCanvas}
              style={{ padding: '6px 14px', fontSize: 13, border: '1px solid #ccc', background: '#fff', cursor: 'pointer' }}
            >
              🧹 Clear All
            </button>
          </>
        )}
      </div>

      {/* Main Content */}
      {activeTab === 'canvas' ? (
        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* Canvas Area */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <CanvasBoard
              shapes={shapes}
              setShapes={setShapes}
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              activeTab={activeTab}
            />
          </div>
          {/* Notepad Area */}
          <div style={{ width: 300, minWidth: 250, borderLeft: '1px solid #ddd', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: 8, fontWeight: 'bold', borderBottom: '1px solid #ddd', fontSize: 14 }}>
              📝 Notepad
            </div>
            <div style={{ flex: 1, padding: 8, overflow: 'auto' }}>
              <Notepad notes={notes} onNotesChange={setNotes} />
            </div>
          </div>
        </div>
      ) : (
        <DocsPage />
      )}
    </div>
  );
}

// Docs page component with English and Roman Urdu
function DocsPage() {
  return (
    <div style={{ padding: 24, overflow: 'auto', flex: 1 }}>
      <h1 style={{ marginTop: 0 }}>VisionDraft Documentation</h1>

      <h2>English</h2>
      <ul>
        <li><strong>Canvas:</strong> A drawing board with tools for Rectangle, Circle, Triangle, Square, Arrow, and Text.</li>
        <li><strong>Shapes:</strong> Click a tool, then drag on the canvas to draw. Select a shape to highlight it; delete it with the Delete Selected button.</li>
        <li><strong>Colors:</strong> Pick a color from the palette or use the random color option.</li>
        <li><strong>Notepad:</strong> Write notes below or beside the canvas; notes auto-save.</li>
        <li><strong>Persistence:</strong> All shapes and notes are saved automatically to your browser.</li>
        <li><strong>Clear:</strong> Clear All removes every shape.</li>
      </ul>

      <h2>رووم اردو (Roman Urdu)</h2>
      <ul>
        <li><strong>کیرس:</strong> Rectangle, Circle, Triangle, Square, Arrow, aur Text ke liye tools hain.</li>
        <li><strong>Shapes:</strong> Tool chuno, phir canvas pe drag karo shape banayega. Shape select karo aur delete button se hatao.</li>
        <li><strong>Colors:</strong> Palette se color lo ya random color use karo.</li>
        <li><strong>Notepad:</strong> Canvas ke neeche ya saath notes likho; notes auto-save hote hain.</li>
        <li><strong>Persistence:</strong> Saari shapes aur notes browser mein automatically save hote hain.</li>
        <li><strong>Clear:</strong> Clear All sab se shapes hatata hai.</li>
      </ul>
    </div>
  );
}
