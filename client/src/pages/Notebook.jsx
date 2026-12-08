import { useState, useEffect } from 'react';
import { BookOpen, Plus, Trash2, Send, Sparkles, FileText, CheckSquare, Code, Heading1, Heading2 } from 'lucide-react';
import openPeepsCopilot from '../assets/openpeeps/peep-10.svg';

const defaultNotes = [
  {
    id: 'n1',
    title: 'Master DSA: BST & Tree Traversals',
    content: `# Binary Search Trees (BST) Notes\n\nA BST is a node-based binary tree data structure which has the following properties:\n- The left subtree of a node contains only nodes with keys lesser than the node's key.\n- The right subtree of a node contains only nodes with keys greater than the node's key.\n- The left and right subtree each must also be a binary search tree.\n\n## Time Complexity:\n- Insert: O(log N) average, O(N) worst case\n- Search: O(log N) average, O(N) worst case\n- Delete: O(log N) average, O(N) worst case\n\n\`\`\`javascript\nclass Node {\n  constructor(value) {\n    this.value = value;\n    this.left = null;\n    this.right = null;\n  }\n}\n\`\`\`\n`,
  },
  {
    id: 'n2',
    title: 'System Design: Scaling & Sharding',
    content: `# Database Sharding Notes\n\nSharding is a method for distributing a single dataset across multiple databases, which can then be stored on multiple physical servers.\n\n## Horizontal vs Vertical Scaling\n- **Vertical scaling** (scaling up) means adding more power (CPU, RAM) to an existing server.\n- **Horizontal scaling** (scaling out) means splitting the load across multiple machine instances.\n\n## Sharding Architectures:\n1. Key/Range-Based Sharding\n2. Hash-Based Sharding\n3. Directory-Based Sharding\n`,
  }
];

function Notebook() {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('notes');
    if (!saved) return defaultNotes;

    try {
      const parsedNotes = JSON.parse(saved);
      return Array.isArray(parsedNotes)
        ? parsedNotes.map((note) => {
          const migratedNote = { ...note };
          delete migratedNote.embeds;
          return migratedNote;
        })
        : defaultNotes;
    } catch {
      return defaultNotes;
    }
  });

  const [activeNoteId, setActiveNoteId] = useState(notes[0]?.id || '');
  const [isEditMode, setIsEditMode] = useState(true);

  const [newNoteTitle, setNewNoteTitle] = useState('');

  // AI Chat States
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I am your AI Study Copilot. How can I help you study today? You can ask me questions about your current notes, or click the quick action buttons above to summarize or generate quizzes.' }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  const activeNote = notes.find(n => n.id === activeNoteId);

  const handleExportMarkdown = () => {
    if (!activeNote) return;
    const element = document.createElement("a");
    const file = new Blob([activeNote.content], { type: 'text/markdown;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    const filename = activeNote.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.md';
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;
    const newNote = {
      id: 'n-' + Date.now(),
      title: newNoteTitle,
      content: `# ${newNoteTitle}\n\nType your notes here...`
    };
    setNotes(prev => [...prev, newNote]);
    setActiveNoteId(newNote.id);
    setNewNoteTitle('');
  };

  const handleDeleteNote = (noteId) => {
    if (notes.length <= 1) {
      alert('You must keep at least one note page.');
      return;
    }
    const filtered = notes.filter(n => n.id !== noteId);
    setNotes(filtered);
    if (activeNoteId === noteId) {
      setActiveNoteId(filtered[0].id);
    }
  };

  const handleNoteContentChange = (val) => {
    setNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, content: val } : n));
  };

  const handleNoteTitleChange = (val) => {
    setNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, title: val } : n));
  };

  const insertMarkdown = (prefix, suffix = '') => {
    const textarea = document.getElementById('note-textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);

    const replacement = prefix + selectedText + suffix;
    const updatedContent = text.substring(0, start) + replacement + text.substring(end);
    
    handleNoteContentChange(updatedContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
    }, 0);
  };

  const callAi = async (promptText) => {
    setIsAiLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: promptText }]);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          noteContext: activeNote?.content || ''
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        throw new Error('Fallback');
      }
    } catch {
      setTimeout(() => {
        let mockReply = '';
        if (promptText.toLowerCase().includes('summarize')) {
          mockReply = `### Note Summary: "${activeNote?.title}"\n\n1. **Core Concept**: This document outlines horizontal partitioning, tree operations, or structural optimization frameworks.\n2. **Complexity Bounds**: Identifies crucial O(log N) average query lookups or scale configurations.\n3. **Practical Strategy**: Validate using real components, boundary tests, and responsive preview widgets.`;
        } else if (promptText.toLowerCase().includes('flashcard')) {
          mockReply = `### AI Generated Flashcards:\n\n**Q1**: What is the primary concept outlined in this page?\n**A1**: System scalability guidelines and complex tree architectures.\n\n**Q2**: What is the standard runtime bound?\n**A2**: Average cases evaluate to O(log N) or proportional horizontal routing steps.\n\n**Q3**: How can we optimize operations?\n**A3**: Applying indexing schemes, rotate states, or sharded keys.`;
        } else if (promptText.toLowerCase().includes('quiz')) {
          mockReply = `### AI Practice Quiz:\n\n**Question 1**: Which of the following is optimal for large scale systems?\n- A) Heavy vertical scaling\n- B) Horizontal partition nodes (Correct)\n- C) Simple standard file locks\n\n**Question 2**: What is the lookup latency limit of a balanced BST?\n- A) O(N)\n- B) O(log N) (Correct)\n- C) O(1)`;
        } else {
          mockReply = `Here is a custom insight on your study of **${activeNote?.title}**:\n\nConsider working through a few practice problems and writing down how each concept applies. Let me know if you need a study plan!`;
        }
        setMessages(prev => [...prev, { role: 'assistant', content: mockReply }]);
      }, 800);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg = chatInput;
    setChatInput('');
    callAi(msg);
  };

  const renderMarkdown = (text) => {
    if (!text) return '';
    const lines = text.split('\n');
    return lines.map((line, i) => {
      if (line.startsWith('# ')) {
        return <h1 key={i} className="text-2xl font-black text-themeTextH uppercase border-b border-themeBorder pb-1 mb-3 mt-4">{line.replace('# ', '')}</h1>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={i} className="text-lg font-black text-themeTextH uppercase mb-2 mt-3">{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('- ')) {
        return <li key={i} className="ml-4 list-disc text-xs text-themeText mb-1.5">{line.replace('- ', '')}</li>;
      }
      if (line.startsWith('```')) {
        return null;
      }
      if (line.trim() === '') return <div key={i} className="h-2" />;
      return <p key={i} className="text-xs text-themeText leading-relaxed mb-2">{line}</p>;
    });
  };

  return (
    <div className="page-shell page-notebook space-y-7 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-themeBorder pb-6 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-themeTextH uppercase tracking-tighter">
            Study Board
          </h2>
          <p className="text-xs text-themeText/60 uppercase font-mono tracking-wider mt-1">
            Study notes, Markdown tools & AI copilot
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportMarkdown}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider border border-themeBorder bg-themeCard hover:border-themeAccent text-themeText hover:text-themeTextH transition-all"
            title="Export Notebook contents as Markdown"
          >
            Export Markdown
          </button>
          <button
            onClick={() => setIsEditMode(true)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border border-themeBorder ${isEditMode ? 'bg-themeAccent text-white' : 'bg-themeCard text-themeText'}`}
          >
            Edit Mode
          </button>
          <button
            onClick={() => setIsEditMode(false)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border border-themeBorder ${!isEditMode ? 'bg-themeAccent text-white' : 'bg-themeCard text-themeText'}`}
          >
            Preview
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Notes sidebar */}
        <div className="space-y-6 lg:col-span-1">
          {/* Notes list */}
          <div className="bg-themeCard border border-themeBorder p-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-themeTextH border-b border-themeBorder pb-2 mb-3 flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-themeAccent" />
              <span>Notes List</span>
            </h3>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {notes.map(n => (
                <div
                  key={n.id}
                  onClick={() => setActiveNoteId(n.id)}
                  className={`group p-2.5 border cursor-pointer flex items-center justify-between transition-all ${activeNoteId === n.id ? 'bg-themeAccent/10 border-themeAccent text-themeAccent' : 'border-themeBorder text-themeText hover:bg-themeCard/50'}`}
                >
                  <span className="text-[11px] font-bold truncate max-w-[120px] uppercase font-mono">{n.title}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteNote(n.id); }}
                    className="opacity-0 group-hover:opacity-100 hover:text-themeTextH transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddNote} className="mt-4 pt-4 border-t border-themeBorder flex gap-2">
              <input
                type="text"
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="New note title..."
                required
                className="flex-1 bg-themeBg border border-themeBorder px-2.5 py-1.5 text-[10px] text-themeTextH placeholder-themeText/40 focus:outline-none focus:border-themeAccent font-mono"
              />
              <button
                type="submit"
                className="bg-themeAccent hover:bg-themeAccentHover text-white p-2"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>


        </div>

        {/* Notebook editor */}
        <div className="lg:col-span-2 space-y-6">
          {activeNote && (
            <div className="notebook-editor-card bg-themeCard border border-themeBorder p-6 space-y-4">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => handleNoteTitleChange(e.target.value)}
                className="w-full bg-transparent border-none text-xl font-black uppercase text-themeTextH tracking-tight focus:outline-none border-b border-transparent focus:border-themeBorder pb-2 font-mono"
                placeholder="Untitled Note"
              />

              {/* Editor Workspace */}
              {isEditMode ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1 border-b border-themeBorder pb-2">
                    <button
                      onClick={() => insertMarkdown('# ', '\n')}
                      className="p-1.5 hover:bg-themeBg text-themeText hover:text-themeTextH border border-transparent hover:border-themeBorder"
                      title="Header 1"
                    >
                      <Heading1 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => insertMarkdown('## ', '\n')}
                      className="p-1.5 hover:bg-themeBg text-themeText hover:text-themeTextH border border-transparent hover:border-themeBorder"
                      title="Header 2"
                    >
                      <Heading2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => insertMarkdown('**', '**')}
                      className="p-1.5 hover:bg-themeBg text-themeText hover:text-themeTextH border border-transparent hover:border-themeBorder font-bold"
                      title="Bold"
                    >
                      B
                    </button>
                    <button
                      onClick={() => insertMarkdown('- ')}
                      className="p-1.5 hover:bg-themeBg text-themeText hover:text-themeTextH border border-transparent hover:border-themeBorder"
                      title="Bullet List"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => insertMarkdown('- [ ] ')}
                      className="p-1.5 hover:bg-themeBg text-themeText hover:text-themeTextH border border-transparent hover:border-themeBorder"
                      title="To-Do List"
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => insertMarkdown('```javascript\n', '\n```')}
                      className="p-1.5 hover:bg-themeBg text-themeText hover:text-themeTextH border border-transparent hover:border-themeBorder"
                      title="Code Block"
                    >
                      <Code className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    id="note-textarea"
                    value={activeNote.content}
                    onChange={(e) => handleNoteContentChange(e.target.value)}
                    className="w-full h-80 bg-themeBg border border-themeBorder p-4 text-xs text-themeTextH placeholder-themeText/40 focus:outline-none focus:border-themeAccent font-mono leading-relaxed resize-none"
                    placeholder="Start drafting your study resources..."
                  />
                </div>
              ) : (
                <div className="bg-themeBg border border-themeBorder p-6 h-80 overflow-y-auto font-mono">
                  {renderMarkdown(activeNote.content)}
                </div>
              )}


            </div>
          )}
        </div>

        {/* AI Study Copilot Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="copilot-card bg-themeCard border border-themeBorder p-4 flex flex-col h-[480px]">
            <h3 className="text-xs font-black uppercase tracking-widest text-themeTextH border-b border-themeBorder pb-2 mb-3 flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <span className="openpeeps-avatar" aria-hidden="true">
                  <img src={openPeepsCopilot} alt="" />
                </span>
                <span>
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-themeAccent" />
                    AI Copilot
                  </span>
                  <span className="mt-0.5 block text-[8px] font-normal tracking-normal text-themeText/50">YOUR STUDY COMPANION</span>
                </span>
              </div>
              {isAiLoading && (
                <span className="text-[9px] font-mono text-themeAccent uppercase animate-pulse">thinking...</span>
              )}
            </h3>

            <div className="grid grid-cols-3 gap-1 mb-3">
              <button
                onClick={() => callAi('Summarize my current note content')}
                disabled={isAiLoading}
                className="text-[8px] font-black uppercase bg-themeBg border border-themeBorder hover:border-themeAccent text-themeTextH py-1.5 truncate disabled:opacity-50 transition-colors"
                title="Summarize Note"
              >
                Summarize
              </button>
              <button
                onClick={() => callAi('Generate flashcards from my current note content')}
                disabled={isAiLoading}
                className="text-[8px] font-black uppercase bg-themeBg border border-themeBorder hover:border-themeAccent text-themeTextH py-1.5 truncate disabled:opacity-50 transition-colors"
                title="Create Flashcards"
              >
                Flashcards
              </button>
              <button
                onClick={() => callAi('Generate a 3-question multiple-choice quiz based on my current note')}
                disabled={isAiLoading}
                className="text-[8px] font-black uppercase bg-themeBg border border-themeBorder hover:border-themeAccent text-themeTextH py-1.5 truncate disabled:opacity-50 transition-colors"
                title="Create Practice Quiz"
              >
                Quiz Prep
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-3 text-[10px] font-mono">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-2.5 border leading-relaxed ${m.role === 'assistant' ? 'bg-themeBg border-themeBorder text-themeTextH' : 'bg-themeAccent/5 border-themeAccent/30 text-themeAccent'}`}
                >
                  <p className="font-bold text-[9px] uppercase tracking-wider text-themeText/50 mb-1">{m.role === 'assistant' ? 'Claude' : 'You'}</p>
                  <div className="whitespace-pre-line leading-normal">
                    {m.content}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-1">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask Copilot..."
                disabled={isAiLoading}
                className="flex-1 bg-themeBg border border-themeBorder px-2 py-2 text-[10px] text-themeTextH placeholder-themeText/40 focus:outline-none focus:border-themeAccent font-mono disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isAiLoading}
                className="bg-themeAccent hover:bg-themeAccentHover text-white p-2 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Notebook;
