import React, { useRef, useState, useEffect } from 'react';
import { X, Minus, Square } from 'lucide-react';
import { WindowState } from '../types';

interface WindowProps {
  windowState: WindowState;
  onClose: (id: string) => void;
  onFocus: (id: string) => void;
  children: React.ReactNode;
}

const Window: React.FC<WindowProps> = ({ windowState, onClose, onFocus, children }) => {
  const [position, setPosition] = useState(windowState.position);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPosition(windowState.position);
  }, [windowState.position]);

  const handleMouseDown = (e: React.MouseEvent) => {
    onFocus(windowState.id);
    setIsDragging(true);
    if (windowRef.current) {
        const rect = windowRef.current.getBoundingClientRect();
        setDragOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  if (!windowState.isOpen) return null;

  return (
    <div
      ref={windowRef}
      className="absolute flex flex-col glass-panel rounded-lg overflow-hidden shadow-2xl transition-shadow duration-300"
      style={{
        left: position.x,
        top: position.y,
        width: windowState.size.width,
        height: windowState.size.height,
        zIndex: windowState.zIndex,
      }}
      onClick={() => onFocus(windowState.id)}
    >
      {/* Title Bar */}
      <div 
        className="h-10 bg-gray-900/50 border-b border-white/10 flex items-center justify-between px-3 select-none cursor-default"
        onMouseDown={handleMouseDown}
      >
        <span className="text-sm font-mono text-gray-300 font-semibold flex items-center gap-2">
          {windowState.title}
        </span>
        <div className="flex gap-2">
           <button className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white" onClick={(e) => { e.stopPropagation(); onClose(windowState.id); }}>
             <Minus size={12} />
           </button>
           <button className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white">
             <Square size={10} />
           </button>
           <button 
             className="p-1 hover:bg-red-500/80 rounded text-gray-400 hover:text-white transition-colors"
             onClick={(e) => { e.stopPropagation(); onClose(windowState.id); }}
           >
             <X size={12} />
           </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-auto bg-os-bg/40 relative">
        {children}
      </div>
    </div>
  );
};

export default Window;