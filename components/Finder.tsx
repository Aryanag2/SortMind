import React from 'react';
import { FileNode } from '../types';
import FileIcon from './FileIcon';

interface FinderProps {
  folderId: string;
  files: Record<string, FileNode>;
  onNavigate: (id: string) => void;
  onSelect: (id: string) => void;
}

const Finder: React.FC<FinderProps> = ({ folderId, files, onNavigate, onSelect }) => {
  const folder = files[folderId];
  const children = Object.values(files).filter((f: FileNode) => f.parentId === folderId);

  return (
    <div className="h-full flex flex-col bg-os-bg text-white">
      <div className="bg-gray-800 p-2 border-b border-gray-700 flex gap-2 text-sm text-gray-400">
         <span className="hover:text-white cursor-pointer" onClick={() => onNavigate('root')}>Desktop</span>
         {folderId !== 'root' && (
             <>
                <span>/</span>
                <span className="text-white font-medium">{folder.name}</span>
             </>
         )}
      </div>
      <div className="flex-1 p-4 grid grid-cols-4 gap-4 overflow-y-auto content-start">
        {children.length === 0 && (
            <div className="col-span-full text-center text-gray-500 mt-10">This folder is empty.</div>
        )}
        {children.map((file: FileNode) => (
          <FileIcon 
            key={file.id} 
            file={file} 
            onSelect={onSelect} 
            onDoubleClick={(id) => onNavigate(id)} 
          />
        ))}
      </div>
      <div className="bg-gray-800 p-1 px-3 text-xs text-gray-500 border-t border-gray-700">
        {children.length} item{children.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};

export default Finder;