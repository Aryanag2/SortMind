import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_FILE_SYSTEM, WALLPAPER_URL } from './constants';
import { FileSystemState, FileNode, WindowState } from './types';
import FileIcon from './components/FileIcon';
import Window from './components/Window';
import Terminal from './components/Terminal';
import Taskbar from './components/Taskbar';
import Finder from './components/Finder';
import { GeminiService } from './services/geminiService';

// Mock File System Helper Functions
const getFileById = (files: Record<string, FileNode>, id: string) => files[id];
const getFilesByParent = (files: Record<string, FileNode>, parentId: string | null) => 
  Object.values(files).filter((f: FileNode) => f.parentId === parentId);

const STORAGE_KEY = 'sortmind_fs_v1';

const App: React.FC = () => {
  // --- State ---
  
  // Initialize from localStorage or default
  const [fileSystem, setFileSystem] = useState<FileSystemState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_FILE_SYSTEM;
    } catch (e) {
      console.error("Failed to load filesystem", e);
      return INITIAL_FILE_SYSTEM;
    }
  });

  // Persist to localStorage whenever fileSystem changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fileSystem));
  }, [fileSystem]);

  const [windows, setWindows] = useState<Record<string, WindowState>>({});
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  
  // Terminal State
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const geminiService = useRef(new GeminiService());

  // --- Actions ---

  const handleReset = () => {
    if (confirm("Reset the demo? All changes will be lost.")) {
      localStorage.removeItem(STORAGE_KEY);
      setFileSystem(JSON.parse(JSON.stringify(INITIAL_FILE_SYSTEM))); // Deep copy
      setMessages([]);
      geminiService.current = new GeminiService(); // Reset chat context
    }
  };

  const openWindow = (type: 'terminal' | 'finder' | 'preview', fileId?: string) => {
    const id = type === 'terminal' ? 'terminal' : `win-${fileId || Date.now()}`;
    
    if (windows[id]) {
      bringToFront(id);
      return;
    }

    let title = 'Window';
    let size = { width: 600, height: 400 };
    let contentFile = fileId ? fileSystem.files[fileId] : null;

    if (type === 'terminal') {
      title = 'SortMind Terminal';
      size = { width: 500, height: 350 };
    } else if (type === 'finder') {
      title = contentFile ? contentFile.name : 'Finder';
    } else if (type === 'preview') {
      title = contentFile ? `Preview: ${contentFile.name}` : 'Preview';
      size = { width: 400, height: 500 };
    }

    const newWindow: WindowState = {
      id,
      title,
      type,
      fileId,
      isOpen: true,
      position: { x: 100 + Object.keys(windows).length * 20, y: 50 + Object.keys(windows).length * 20 },
      zIndex: getNextZIndex(),
      size
    };

    setWindows(prev => ({ ...prev, [id]: newWindow }));
    setActiveWindowId(id);
  };

  const closeWindow = (id: string) => {
    setWindows(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (activeWindowId === id) setActiveWindowId(null);
  };

  const bringToFront = (id: string) => {
    setWindows(prev => ({
      ...prev,
      [id]: { ...prev[id], zIndex: getNextZIndex() }
    }));
    setActiveWindowId(id);
  };

  const getNextZIndex = () => {
    const indices = Object.values(windows).map((w: WindowState) => w.zIndex);
    return indices.length > 0 ? Math.max(...indices) + 1 : 1;
  };

  const handleFileAction = (id: string) => {
    const file = fileSystem.files[id];
    if (file.type === 'folder') {
      openWindow('finder', id);
    } else {
      openWindow('preview', id);
    }
  };

  // --- AI Integration Handlers ---

  const performAction = async (action: { name: string, args: any }): Promise<string> => {
    // Artificial delay for realism
    await new Promise(resolve => setTimeout(resolve, 800));

    switch (action.name) {
      case 'list_files': {
        const desktopFiles = getFilesByParent(fileSystem.files, 'root');
        return JSON.stringify(desktopFiles.map(f => ({ id: f.id, name: f.name, type: f.type })));
      }
      case 'read_file_preview': {
        const { fileName } = action.args;
        // Find by name in entire system for simplicity, or just root
        const files = Object.values(fileSystem.files) as FileNode[];
        const file = files.find((f) => f.name === fileName);
        if (!file) return `Error: File "${fileName}" not found.`;
        if (file.type === 'folder') return `Error: "${fileName}" is a folder.`;
        return file.content ? file.content.substring(0, 500) : "[Binary Data]";
      }
      case 'create_folder': {
        const { name } = action.args;
        const newId = `folder-${Date.now()}`;
        setFileSystem(prev => ({
          files: {
            ...prev.files,
            [newId]: {
              id: newId,
              name,
              type: 'folder',
              parentId: 'root',
              createdAt: Date.now()
            }
          }
        }));
        return `Success: Folder "${name}" created on Desktop.`;
      }
      case 'move_file': {
        const { fileName, destinationFolder } = action.args;
        const files = Object.values(fileSystem.files) as FileNode[];
        const file = files.find((f) => f.name === fileName && f.parentId === 'root');
        const folder = files.find((f) => f.name === destinationFolder && f.type === 'folder');

        if (!file) return `Error: File "${fileName}" not found on desktop.`;
        if (!folder) return `Error: Destination folder "${destinationFolder}" not found.`;

        setFileSystem(prev => ({
          files: {
            ...prev.files,
            [file.id]: { ...file, parentId: folder.id }
          }
        }));
        return `Success: Moved "${fileName}" to "${destinationFolder}".`;
      }
      default:
        return "Error: Unknown tool.";
    }
  };

  const handleSendMessage = async (text: string) => {
    // Basic API Key Check
    if (!process.env.API_KEY) {
        setMessages(prev => [...prev, { role: 'user', text }, { role: 'model', text: 'Error: No API_KEY found in environment variables. Please configure your key to use SortMind.' }]);
        return;
    }

    setMessages(prev => [...prev, { role: 'user', text }]);
    setIsProcessing(true);

    try {
      // Pass the CURRENT state fileSystem so the AI sees up to date info if we were passing it directly
      // But we pass a callback `performAction` which uses the closure state or setFileSystem
      // Be careful with closure staleness. Since performAction uses `fileSystem` from the scope,
      // we need to use a Ref or ensure the callback always sees fresh state.
      // However, for simplicity in this demo, accessing state directly in the callback works 
      // if we don't depend on intermediate updates within one turn.
      // Actually, `performAction` reading `fileSystem` state inside the `geminiService` async loop
      // will see the *render-time* value of `fileSystem`. 
      // To fix this, we should use a ref for fileSystem.
      
      const response = await geminiService.current.sendMessage(text, fileSystem, performAction);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'model', text: `Error: ${error.message}` }]);
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Ref for latest fileSystem state access inside async callbacks
  const fileSystemRef = useRef(fileSystem);
  useEffect(() => { fileSystemRef.current = fileSystem; }, [fileSystem]);

  // Overwrite the performAction to use Ref to avoid closure staleness
  const performActionSafe = async (action: { name: string, args: any }): Promise<string> => {
     await new Promise(resolve => setTimeout(resolve, 800));
     
     const currentFS = fileSystemRef.current;
     
     switch (action.name) {
      case 'list_files': {
        const files = Object.values(currentFS.files) as FileNode[];
        const desktopFiles = files.filter((f) => f.parentId === 'root');
        return JSON.stringify(desktopFiles.map(f => ({ id: f.id, name: f.name, type: f.type })));
      }
      case 'read_file_preview': {
        const { fileName } = action.args;
        const files = Object.values(currentFS.files) as FileNode[];
        const file = files.find((f) => f.name === fileName);
        if (!file) return `Error: File "${fileName}" not found.`;
        if (file.type === 'folder') return `Error: "${fileName}" is a folder.`;
        return file.content ? file.content.substring(0, 500) : "[Binary Data]";
      }
      case 'create_folder': {
        const { name } = action.args;
        const newId = `folder-${Date.now()}`;
        // Use functional update to ensure we don't overwrite concurrent changes
        setFileSystem(prev => ({
          files: {
            ...prev.files,
            [newId]: { id: newId, name, type: 'folder', parentId: 'root', createdAt: Date.now() }
          }
        }));
        return `Success: Folder "${name}" created on Desktop.`;
      }
      case 'move_file': {
        const { fileName, destinationFolder } = action.args;
        // We must re-fetch currentFS here inside the action if we want to be super safe, 
        // but since we are modifying via setFileSystem, the Ref updates on next render.
        // For atomic operations in a single AI turn, we might need a more robust state manager.
        // But for this demo, reading from Ref is "fresh enough" for sequential tool calls.
        const files = Object.values(currentFS.files) as FileNode[];
        const file = files.find((f) => f.name === fileName && f.parentId === 'root');
        const folder = files.find((f) => f.name === destinationFolder && f.type === 'folder');

        if (!file) return `Error: File "${fileName}" not found on desktop.`;
        if (!folder) return `Error: Destination folder "${destinationFolder}" not found.`;

        setFileSystem(prev => ({
          files: {
            ...prev.files,
            [file.id]: { ...file, parentId: folder.id }
          }
        }));
        return `Success: Moved "${fileName}" to "${destinationFolder}".`;
      }
      default:
        return "Error: Unknown tool.";
    }
  };

  // Re-bind the sendMessage to use the safe performer
  const handleSendMessageSafe = async (text: string) => {
    // Duplicate check for safety in the safe handler
    if (!process.env.API_KEY) {
        setMessages(prev => [...prev, { role: 'user', text }, { role: 'model', text: 'Error: No API_KEY found. System halted.' }]);
        return;
    }

    setMessages(prev => [...prev, { role: 'user', text }]);
    setIsProcessing(true);
    try {
      const response = await geminiService.current.sendMessage(text, fileSystemRef.current, performActionSafe);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'model', text: `Error: ${error.message}` }]);
    } finally {
      setIsProcessing(false);
    }
  };


  return (
    <div 
      className="relative w-screen h-screen overflow-hidden bg-cover bg-center select-none font-sans"
      style={{ backgroundImage: `url(${WALLPAPER_URL})` }}
      onClick={() => { setSelectedFileIds([]); setActiveWindowId(null); }}
    >
      {/* Desktop Grid */}
      <div className="desktop-grid">
        {getFilesByParent(fileSystem.files, 'root').map(file => (
          <FileIcon
            key={file.id}
            file={file}
            selected={selectedFileIds.includes(file.id)}
            onSelect={(id) => setSelectedFileIds([id])}
            onDoubleClick={handleFileAction}
          />
        ))}
      </div>

      {/* Windows */}
      {Object.values(windows).map((win: WindowState) => (
        <Window
          key={win.id}
          windowState={win}
          onClose={closeWindow}
          onFocus={bringToFront}
        >
          {win.type === 'terminal' && (
            <Terminal 
              messages={messages} 
              onSendMessage={handleSendMessageSafe} 
              isProcessing={isProcessing} 
            />
          )}
          {win.type === 'finder' && win.fileId && (
            <Finder 
              folderId={win.fileId} 
              files={fileSystem.files} 
              onNavigate={(id) => {
                  if (id === 'root') return; // Cannot nav to root inside finder in this basic logic, usually finder closes
                  // Logic to navigate "into" folder? 
                  // For this demo, double clicking a folder in Finder opens THAT folder in the same window?
                  // Or opens a new window? Let's implement navigate in place.
                  setWindows(prev => ({
                      ...prev,
                      [win.id]: { ...prev[win.id], fileId: id, title: fileSystem.files[id].name }
                  }));
              }}
              onSelect={() => {}} 
            />
          )}
          {win.type === 'preview' && win.fileId && (
            <div className="p-6 bg-white h-full text-black overflow-auto font-mono text-sm whitespace-pre-wrap">
               {fileSystem.files[win.fileId]?.content || "No content available."}
            </div>
          )}
        </Window>
      ))}

      {/* Taskbar */}
      <Taskbar 
        onOpenTerminal={() => openWindow('terminal')} 
        onReset={handleReset} 
      />
    </div>
  );
};

export default App;