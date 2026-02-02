import React from 'react';
import { FileText, Folder, Image, FileDigit, Music } from 'lucide-react';
import { FileNode } from '../types';

interface FileIconProps {
  file: FileNode;
  selected?: boolean;
  onSelect: (id: string) => void;
  onDoubleClick: (id: string) => void;
}

const FileIcon: React.FC<FileIconProps> = ({ file, selected, onSelect, onDoubleClick }) => {
  
  const getIcon = () => {
    if (file.type === 'folder') return <Folder className="w-10 h-10 text-blue-400 fill-blue-400/20" />;
    
    const name = file.name.toLowerCase();
    if (name.endsWith('.jpg') || name.endsWith('.png')) return <Image className="w-10 h-10 text-purple-400" />;
    if (name.endsWith('.pdf')) return <FileText className="w-10 h-10 text-red-400" />;
    if (name.endsWith('.xlsx')) return <FileDigit className="w-10 h-10 text-green-400" />;
    
    return <FileText className="w-10 h-10 text-gray-400" />;
  };

  return (
    <div 
      className={`
        flex flex-col items-center justify-center p-2 rounded cursor-pointer transition-colors duration-200
        ${selected ? 'bg-white/20 border border-white/30' : 'hover:bg-white/10 border border-transparent'}
      `}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(file.id);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onDoubleClick(file.id);
      }}
    >
      <div className="mb-1 drop-shadow-md filter">
        {getIcon()}
      </div>
      <span className="text-xs text-center text-white font-medium drop-shadow-md px-1 py-0.5 rounded bg-black/20 truncate w-full">
        {file.name}
      </span>
    </div>
  );
};

export default FileIcon;
