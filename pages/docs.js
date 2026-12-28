import { useState } from 'react';

export default function DocsPage() {
  const [lang, setLang] = useState('en'); // 'en' for English, 'ur' for Roman Urdu

  const toggleLang = () => {
    setLang(lang === 'en' ? 'ur' : 'en');
  };

  return (
    <div style={{ padding: 24, maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center' }}>VisionDraft</h1>

      <div style={{ display: 'flex', justifyContent: 'center', margin: '24px 0' }}>
        <button
          onClick={() => setLang('en')}
          style={{
            padding: '8px 16px',
            margin: '0 4px',
            border: '1px solid #ccc',
            background: '#f0f0f0',
            cursor: 'pointer'
          }}
        >
          English
        </button>
        <button
          onClick={() => setLang('ur')}
          style={{
            padding: '8px 16px',
            margin: '0 4px',
            border: '1px solid #ccc',
            background: '#f0f0f0',
            cursor: 'pointer'
          }}
        >
          اردو (Roman Urdu)
        </button>
      </div>

      {lang === 'en' && (
        <>
          <h2>Features</h2>
          <ul style={{ paddingLeft: 24 }}>
            <li>🎨 Canvas with Rectangle, Circle, Triangle, Square, Arrow, and Text tools</li>
            <li>🎨 Color picker with 10 preset colors and random option</li>
            <li>📝 Notepad for taking notes that auto-save</li>
            <li>📤 Export as PDF or PNG</li>
            <li>💾 All content saved automatically in browser</li>
            <li>🗑️ Delete selected shapes or clear all</li>
          </ul>
        </>
      )

      {lang === 'ur' && (
        <>
          <h2>ویژگیاں</h2>
          <ul style={{ paddingLeft: 24 }}>
            <li>🎨 Rectangle, Circle, Triangle, Square, Arrow, اور Text کے لئے ٹولز</li>
            <li>🎨 10 preset colors اور random option کے ساتھ رنگ کا انتخاب</li>
            <li>📝 نوٹس کے لئے Notepad جو خود بخود محفوظ ہوتا ہے</li>
            <li>📤 PDF یا PNG کے طور پر ایکسپورٹ کریں</li>
            <li>💾 سب کچھ بائزر میں خود بخود محفوظ</li>
            <li>🗑️ منتخب شکل ہٹائیں یا سب کو صاف کریں</li>
          </ul>
        </>
      )}
    </div>
  );
}