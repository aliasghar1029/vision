import { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import { html2canvas } from 'html2canvas';

const COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#22c55e',
  '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6',
  '#78716c', '#1f2937'
];

const SHAPE_TYPES = [
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'circle', label: 'Circle' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'square', label: 'Square' },
  { id: 'arrow', label: 'Arrow' },
  { id: 'text', label: 'Text' }
];

export default function CanvasBoard({ shapes, setShapes, selectedId, setSelectedId, activeTab }) {
  const containerRef = useRef(null);
  const [mode, setMode] = useState('select');
  const [currentColor, setCurrentColor] = useState(COLORS[4]);
  const [currentShape, setCurrentShape] = useState(null);
  const dragRef = useRef(null);

  // Get coordinates relative to container
  const getPos = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseDown = (e) => {
    if (mode === 'select') return;
    const pos = getPos(e);

    if (mode === 'rectangle' || mode === 'circle' || mode === 'square' || mode === 'triangle') {
      const shape = {
        id: Date.now().toString(),
        type: mode,
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        color: currentColor
      };
      setCurrentShape(shape);
      dragRef.current = { startX: pos.x, startY: pos.y, shape };
    } else if (mode === 'arrow') {
      const shape = {
        id: Date.now().toString(),
        type: 'arrow',
        x1: pos.x,
        y1: pos.y,
        x2: pos.x,
        y2: pos.y,
        color: currentColor
      };
      setCurrentShape(shape);
      dragRef.current = { shape };
    }
  };

  const handleMouseMove = (e) => {
    if (mode === 'rectangle' || mode === 'circle' || mode === 'square' || mode === 'triangle') {
      if (dragRef.current && currentShape) {
        const pos = getPos(e);
        setCurrentShape({
          ...currentShape,
          x: Math.min(pos.x, dragRef.current.startX),
          y: Math.min(pos.y, dragRef.current.startY),
          width: Math.abs(pos.x - dragRef.current.startX),
          height: Math.abs(pos.y - dragRef.current.startY)
        });
      }
    } else if (mode === 'arrow') {
      if (dragRef.current && currentShape) {
        const pos = getPos(e);
        setCurrentShape({
          ...currentShape,
          x2: pos.x,
          y2: pos.y
        });
      }
    }
  };

  const handleMouseUp = () => {
    if (dragRef.current && currentShape) {
      const shape = currentShape;
      if (shape.type === 'arrow') {
        if (shape.x1 !== shape.x2 || shape.y1 !== shape.y2) {
          setShapes((prev) => [...prev, shape]);
        }
      } else if (shape.width > 5 && shape.height > 5) {
        setShapes((prev) => [...prev, shape]);
      }
      setCurrentShape(null);
      dragRef.current = null;
    }
  };

  const exportPDF = async () => {
    if (!containerRef.current) return;
    const canvas = await html2canvas(containerRef.current, {
      backgroundColor: '#ffffff',
      scale: 2
    });
    const imgData = canvas.toDataURL('image/png');
    const orientation = canvas.width > canvas.height ? 'l' : 'p';
    const pdf = new jsPDF({
      orientation: orientation,
      unit: 'px',
      format: [canvas.width, canvas.height]
    });
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    pdf.save('visiondraft-diagram.pdf');
  };

  const exportPNG = async () => {
    if (!containerRef.current) return;
    const canvas = await html2canvas(containerRef.current, {
      backgroundColor: '#ffffff',
      scale: 2
    });
    const link = document.createElement('a');
    link.download = 'visiondraft-diagram.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleClickOnShape = (e, shapeId) => {
    if (mode === 'select') {
      setSelectedId(shapeId);
    }
  };

  const renderShape = (shape) => {
    const common = {
      onClick: (e) => handleClickOnShape(e, shape.id),
      style: {
        cursor: mode === 'select' ? 'pointer' : 'default',
        outline: selectedId === shape.id ? '2px solid #000' : 'none',
        outlineOffset: 1
      }
    };

    if (shape.type === 'rectangle') {
      return (
        <div
          key={shape.id}
          {...common}
          className="absolute"
          style={{
            left: shape.x,
            top: shape.y,
            width: shape.width,
            height: shape.height,
            backgroundColor: shape.color + '99',
            border: '2px solid ' + shape.color,
            opacity: 0.8,
            zIndex: 10
          }}
        />
      );
    }

    if (shape.type === 'circle') {
      return (
        <div
          key={shape.id}
          {...common}
          className="absolute"
          style={{
            left: shape.x,
            top: shape.y,
            width: shape.width,
            height: shape.height,
            backgroundColor: shape.color + '99',
            border: '2px solid ' + shape.color,
            borderRadius: '50%',
            opacity: 0.8,
            zIndex: 10
          }}
        />
      );
    }

    if (shape.type === 'square') {
      return (
        <div
          key={shape.id}
          {...common}
          className="absolute"
          style={{
            left: shape.x,
            top: shape.y,
            width: shape.width,
            height: shape.height,
            backgroundColor: shape.color + '99',
            border: '2px solid ' + shape.color,
            opacity: 0.8,
            zIndex: 10
          }}
        />
      );
    }

    if (shape.type === 'triangle') {
      return (
        <svg
          key={shape.id}
          className="absolute"
          style={{
            left: shape.x,
            top: shape.y,
            width: shape.width,
            height: shape.height,
            zIndex: 10,
            pointerEvents: 'none'
          }}
          viewBox={`0 0 ${Math.max(1, shape.width)} ${Math.max(1, shape.height)}`}
        >
          <polygon
            points={`${Math.max(1, shape.width) / 2},${0} ${Math.max(1, shape.width)},${Math.max(1, shape.height)} 0,${Math.max(1, shape.height)}`}
            fill={shape.color + '99'}
            stroke={shape.color}
            strokeWidth="2"
          />
        </svg>
      );
    }

    if (shape.type === 'arrow') {
      return (
        <svg
          key={shape.id}
          className="absolute"
          style={{
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            zIndex: 10,
            pointerEvents: 'none'
          }}
        >
          <line
            x1={shape.x1}
            y1={shape.y1}
            x2={shape.x2}
            y2={shape.y2}
            stroke={shape.color}
            strokeWidth="3"
            markerEnd="url(#arrowhead)"
          />
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill={shape.color} />
            </marker>
          </defs>
        </svg>
      );
    }

    if (shape.type === 'text') {
      return (
        <div
          key={shape.id}
          {...common}
          className="absolute"
          style={{
            left: shape.x,
            top: shape.y,
            width: shape.width,
            minHeight: shape.height,
            fontSize: 16,
            color: shape.color,
            zIndex: 10,
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            pointerEvents: 'none'
          }}
        >
          {shape.text}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="relative w-full h-full bg-white overflow-auto" style={{ minHeight: 300 }}>
      {/* Toolbar */}
      <div style={{ padding: 8, borderBottom: '1px solid #ddd', display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
        {SHAPE_TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => setMode(t.id)}
            style={{
              padding: '4px 10px',
              fontSize: 12,
              border: mode === t.id ? '2px solid #000' : '1px solid #ccc',
              background: mode === t.id ? '#e0e0ff' : '#fff',
              cursor: 'pointer'
            }}
          >
            {t.label}
          </button>
        ))}
        {mode !== 'select' && mode !== 'text' && (
          <button
            onClick={() => setCurrentColor(COLORS[Math.floor(Math.random() * COLORS.length)])}
            style={{ padding: '4px 10px', fontSize: 12, border: '1px solid #ccc', background: '#fff', cursor: 'pointer' }}
            title="Random color"
          >
            🎨 Random
          </button>
        )}
        {activeTab === 'canvas' && (
          <>
            <button
              onClick={exportPDF}
              style={{
                padding: '4px 10px',
                fontSize: 12,
                border: '1px solid #3b82f6',
                background: '#eff6ff',
                marginLeft: 4,
                cursor: 'pointer'
              }}
            >
              📄 PDF
            </button>
            <button
              onClick={exportPNG}
              style={{
                padding: '4px 10px',
                fontSize: 12,
                border: '1px solid #10b981',
                background: '#d1fae5',
                marginLeft: 4,
                cursor: 'pointer'
              }}
            >
              📸 PNG
            </button>
          </>
        )}
      </div>
      <div style={{ padding: 8, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
        {COLORS.map((c) => (
          <div
            key={c}
            onClick={() => setCurrentColor(c)}
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              background: c,
              border: currentColor === c ? '3px solid #000' : '1px solid #999',
              cursor: 'pointer'
            }}
          />
        ))}
      </div>
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{ position: 'relative' }}
      >
        {shapes.map((shape) => renderShape(shape))}
        {currentShape && (
          <div
            style={{
              position: 'absolute',
              left: mode === 'arrow' ? currentShape.x1 : currentShape.x,
              top: mode === 'arrow' ? currentShape.y1 : currentShape.y,
              width: mode === 'arrow' ? currentShape.x2 - currentShape.x1 : currentShape.width,
              height: mode === 'arrow' ? currentShape.y2 - currentShape.y1 : currentShape.height,
              backgroundColor: currentShape.color + '55',
              border: '2px dashed ' + currentShape.color,
              borderRadius: mode === 'circle' ? '50%' : '4px',
              pointerEvents: 'none',
              zIndex: 999
            }}
          />
        )}
      </div>
    </div>
  );
}