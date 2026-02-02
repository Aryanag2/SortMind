import React from 'react';
import { Terminal as TerminalIcon, RotateCcw } from 'lucide-react';

interface TaskbarProps {
  onOpenTerminal: () => void;
  onReset: () => void;
}

const Taskbar: React.FC<TaskbarProps> = ({ onOpenTerminal, onReset }) => {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
      <div className="glass-panel px-4 py-2 rounded-2xl flex items-center gap-4">
         <button 
           onClick={onOpenTerminal}
           className="group relative p-3 bg-black/40 hover:bg-black/60 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95 border border-white/5"
           title="SortMind Terminal"
         >
           <TerminalIcon className="text-indigo-400 group-hover:text-indigo-300" size={24} />
           <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 px-2 py-1 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
             Terminal
           </span>
         </button>
         
         <div className="w-[1px] h-8 bg-white/10" />

         <button 
           onClick={onReset}
           className="group relative p-3 bg-black/40 hover:bg-black/60 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95 border border-white/5"
           title="Reset Demo"
         >
           <RotateCcw className="text-red-400 group-hover:text-red-300" size={24} />
           <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 px-2 py-1 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
             Reset Demo
           </span>
         </button>
      </div>
    </div>
  );
};

export default Taskbar;
