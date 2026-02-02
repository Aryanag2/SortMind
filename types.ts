export type FileType = 'file' | 'folder';

export interface FileNode {
  id: string;
  name: string;
  type: FileType;
  parentId: string | null; // null means root/desktop for this sim
  content?: string; // For text files
  mimeType?: string; // For simulation
  createdAt: number;
}

export interface FileSystemState {
  files: Record<string, FileNode>;
}

export interface WindowState {
  id: string;
  title: string;
  type: 'terminal' | 'finder' | 'preview';
  fileId?: string; // For finder/preview
  isOpen: boolean;
  position: { x: number; y: number };
  zIndex: number;
  size: { width: number; height: number };
}

export enum FileActionType {
  CREATE_FILE = 'CREATE_FILE',
  CREATE_FOLDER = 'CREATE_FOLDER',
  MOVE_FILE = 'MOVE_FILE',
  RESET = 'RESET'
}
