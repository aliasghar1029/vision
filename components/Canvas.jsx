import { useState, useRef, useEffect } from 'react';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import { html2canvas } from 'html2canvas';

const PALETTE = [
  '#ef4444', '#f97316', '#f59e0b', '#22c55e',
  '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6',
  '#78716c', '#1f2937'
];

export default function CanvasBoard({ shapes, setShapes, setSelectedShape }) {
  const containerRef = useRef(null);
  const [currentShape, setCurrentShape] = useState(null);
  const [mode, setMode] = useState('select');
  const dragState = useRef(null);

  // Load saved shapes from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('visiondraft-shapes');
    if (saved) {
      try {
        setShapes(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load shapes', e);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save shapes to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('visiondraft-shapes', JSON.stringify(shapes));
  }, [shapes]);

  // Get canvas coordinates relative to container
  const getCanvasPos = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDown = (e) => {
    if (mode === 'select') return;

    const pos = getCanvasPos(e);

    if (mode === 'rectangle' || mode === 'circle' || mode === 'square' || mode === 'triangle') {
      const startX = pos.x;
      const startY = pos.y;
      const newShape = {
        id: Date.now().toString(),
        type: mode,
        x: startX,
        y: startY,
        width: 0,
        height: 0,
        color: currentColor,
        points: []
      };
      setCurrentShape(newShape);
      dragState.current = { startX, startY, newShape };
    } else if (mode === 'arrow') {
      const newShape = {
        id: Date.now().toString(),
        type: 'arrow',
        x1: pos.x,
        y1: pos.y,
        x2: pos.x,
        y2: pos.y,
        color: currentColor,
        points: []
      };
      setCurrentShape(newShape);
      dragState.current = { newShape };
    } else if (mode === 'text') {
      const text = window.prompt('Enter text:');
      if (text) {
        const newShape = {
          id: Date.now().toString(),
          type: 'text',
          x: pos.x,
          y: pos.y,
          width: 150,
          height: 40,
          color: currentColor,
          text: text,
          fontSize: 16
        };
        setShapes((prev) => [...prev, newShape]);
      }
    }
  };

  const handleMouseMove = (e) => {
    if (mode === 'rectangle' || mode === 'circle' || mode === 'square' || mode === 'triangle') {
      if (dragState.current && currentShape) {
        const pos = getCanvasPos(e);
        setCurrentShape((prev) => ({
          ...prev,
          x: Math.min(pos.x, dragState.current.startX),
          y: Math.min(pos.y, dragState.current.startY),
          width: Math.abs(pos.x - dragState.current.startX),
          height: Math.abs(pos.y - dragState.current.startY)
        }));
      }
    } else if (mode === 'arrow') {
      if (dragState.current && currentShape) {
        const pos = getCanvasPos(e);
        setCurrentShape((prev) => ({
          ...prev,
          x2: pos.x,
          y2: pos.y
        }));
      }
    }
  };

  const handleMouseUp = () => {
    if (dragState.current && currentShape) {
      if (mode === 'rectangle' || mode === 'circle' || mode === 'square' || mode === 'triangle') {
        if (currentShape.width > 0 && currentShape.height > 0) {
          setShapes((prev) => [...prev, currentShape]);
        }
      } else if (mode === 'arrow') {
        setShapes((prev) => [...prev, currentShape]);
      }
      setCurrentShape(null);
      dragState.current = null;
    }
  };

  const renderShape = (shape) => {
    if (shape.type === 'rectangle' || shape.type === 'square') {
      return (
        <div
          key={shape.id}
          className="absolute"
          style={{
            left: shape.x,
            top: shape.y,
            width: shape.width,
            height: shape.height,
            backgroundColor: shape.color + '99',
            border: '2px solid ' + shape.color,
            opacity: 0.8,
            zIndex: 10,
            outline: selectedShape === shape.id ? '2px solid #000' : 'none',
            outlineOffset: 1
          }}
        />
      );
    }
    if (shape.type === 'circle') {
      return (
        <div
          key={shape.id}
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
            zIndex: 10,
            outline: selectedShape === shape.id ? '2px solid #000' : 'none',
            outlineOffset: 1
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
          viewBox={`0 0 ${shape.width} ${shape.height}`}
        >
          <polygon
            points={`${shape.width / 2},${0} ${shape.width},${shape.height} 0,${shape.height}`}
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
          className="absolute"
          style={{
            left: shape.x,
            top: shape.y,
            width: shape.width,
            height: shape.height,
            fontSize: shape.fontSize || 16,
            color: shape.color,
            zIndex: 10,
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            userSelect: 'none',
            pointerEvents: 'none'
          }}
        >
          {shape.text}
        </div>
      );
    }
    return null;
  };

  // Handle click on a shape to select it
  const handleContainerClick = (e) => {
    if (mode !== 'select') return;
    // Clicking empty space deselects
  };

  const exportPDF = async () => {
    if (!containerRef.current) return;
    const canvas = await html2canvas(containerRef.current, {
      backgroundColor: '#ffffff',
      scale: 2
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
      unit: 'px',
      format: canvas.width + 'x' + canvas.height
    });
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    pdf.save('visiondraft-diagram.pdf');
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-white overflow-auto"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={handleContainerClick}
    >
      {shapes.map((shape) => renderShape(shape))}
      {currentShape && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: mode === 'arrow' ? currentShape.x1 : currentShape.x,
            top: mode === 'arrow' ? currentShape.y1 : currentShape.y,
            width: mode === 'arrow' ? currentShape.x2 - currentShape.x1 : currentShape.width,
            height: mode === 'arrow' ? currentShape.y2 - currentShape.y1 : currentShape.height,
            backgroundColor: currentShape.color + '55',
            border: mode === 'arrow' ? '2px dashed ' + currentShape.color : (mode === 'circle' ? '2px dashed ' + currentShape.color : '2px dashed ' + currentShape.color),
            borderRadius: mode === 'circle' ? '50%' : '4px',
            zIndex: 999
          }}
        />
      )}
    </div>
  );
}

// Need currentColor - we'll handle via context or props
import { useState as useState2 } from 'react';
export const CanvasBoard = CanvasBoard;
// Actually set currentColor properly
let currentColor = '#3b82f6';
export function setCurrentColor(c) { currentColor = c; }
export { PALETTE };
