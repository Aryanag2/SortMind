import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2, Sparkles, Terminal as TerminalIcon } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface TerminalProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
}

const SUGGESTED_PROMPTS = [
  "Organize my files by course code.",
  "Separate my school work from personal files.",
  "Create a folder for my Internship search.",
  "Clean up this mess!"
];

const BOOT_SEQUENCE = [
  "SortMind OS v1.2.0 [Safe Mode]",
  "Initializing Kernel...",
  "Mounting /dev/sda1 to /root...",
  "Loading neural modules: [Gemini-3-Flash]...",
  "Scanning file system integrity...",
  "System Ready."
];

const Terminal: React.FC<TerminalProps> = ({ messages, onSendMessage, isProcessing }) => {
  const [input, setInput] = useState('');
  const [isBooting, setIsBooting] = useState(true);
  const [bootLines, setBootLines] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Boot Sequence Effect
  useEffect(() => {
    // Only boot if it's a fresh mount and we haven't booted yet
    // Since this component mounts when window opens, it plays every time.
    let delay = 0;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    BOOT_SEQUENCE.forEach((line, index) => {
      delay += Math.random() * 300 + 100;
      const t = setTimeout(() => {
        setBootLines(prev => [...prev, line]);
        if (index === BOOT_SEQUENCE.length - 1) {
          setTimeout(() => setIsBooting(false), 800);
        }
      }, delay);
      timeouts.push(t);
    });

    return () => timeouts.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing, bootLines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handlePromptClick = (text: string) => {
    if (!isProcessing) {
      onSendMessage(text);
    }
  };

  if (isBooting) {
    return (
      <div className="flex flex-col h-full font-mono text-sm bg-black text-green-500 p-4">
        {bootLines.map((line, i) => (
          <div key={i} className="mb-1">{line}</div>
        ))}
        <div className="animate-pulse">_</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full font-mono text-sm bg-black/90 text-gray-300 animate-in fade-in duration-500">
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.length === 0 ? (
           <div className="min-h-full flex flex-col">
              <div className="my-auto flex flex-col items-center justify-center text-center space-y-6 opacity-90 w-full py-8">
                <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                  <Bot className="w-8 h-8 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white mb-2">SortMind Student AI</h2>
                  <p className="text-gray-400 max-w-xs mx-auto">
                    I can read your assignments, syllabus, and notes to organize them into the right course folders.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
                  {SUGGESTED_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePromptClick(prompt)}
                      className="text-left px-4 py-3 rounded-lg bg-gray-800/50 hover:bg-indigo-900/30 border border-gray-700 hover:border-indigo-500/50 transition-all group"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles size={14} className="text-indigo-400 opacity-50 group-hover:opacity-100" />
                        <span className="text-gray-300 group-hover:text-indigo-100">{prompt}</span>
                      </div>
                    </button>
                  ))}
                </div>
             </div>
           </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`
                  w-8 h-8 rounded flex items-center justify-center shrink-0
                  ${msg.role === 'model' ? 'bg-indigo-600/30 text-indigo-300' : 'bg-gray-700/50 text-gray-300'}
                `}>
                  {msg.role === 'model' ? <Bot size={16} /> : <User size={16} />}
                </div>
                <div className={`
                  p-3 rounded max-w-[80%]
                  ${msg.role === 'model' ? 'bg-indigo-900/20 border border-indigo-500/20 text-indigo-100' : 'bg-gray-800 border border-gray-700'}
                `}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="flex gap-3">
                 <div className="w-8 h-8 rounded bg-indigo-600/30 text-indigo-300 flex items-center justify-center shrink-0">
                   <Bot size={16} />
                 </div>
                 <div className="p-3 rounded bg-indigo-900/20 border border-indigo-500/20 flex items-center gap-2">
                   <Loader2 size={14} className="animate-spin" />
                   <span className="text-xs text-indigo-300">Analyzing files...</span>
                 </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 bg-gray-900/80 flex gap-2 shrink-0">
        <div className="flex-1 relative">
           <span className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500">{'>'}</span>
           <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full bg-black/50 border border-white/10 rounded pl-7 pr-3 py-2 focus:outline-none focus:border-indigo-500 transition-colors text-white placeholder-gray-500"
            placeholder="Tell SortMind what to do..."
            disabled={isProcessing}
            autoFocus
          />
        </div>
        <button 
          type="submit"
          disabled={!input.trim() || isProcessing}
          className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded text-white transition-colors"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default Terminal;