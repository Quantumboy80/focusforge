import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Video, Plus, Trash2, Send, Sparkles, FileText, CheckSquare, 
  Code, Heading1, Heading2, Play, ExternalLink, Globe, HardDrive, 
  MapPin, PenTool, FileDown, Layers, HelpCircle, ArrowLeft
} from 'lucide-react';

const TwitterIconComponent = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const GithubIconComponent = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.436 22 12.017 22 6.484 17.522 2 12 2z" />
  </svg>
);

const EMBED_TYPES = [
  { id: 'embed', label: 'Web Embed', icon: Globe, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20', desc: 'Embed any general web link using an iframe.' },
  { id: 'drive', label: 'Google Drive', icon: HardDrive, color: 'text-green-500 bg-green-500/10 border-green-500/20', desc: 'Embed Google Docs, Sheets, or PDFs.' },
  { id: 'tweet', label: 'Tweet / X', icon: TwitterIconComponent, color: 'text-neutral-400 bg-neutral-500/10 border-neutral-500/20', desc: 'Mock or embed Twitter / X posts.' },
  { id: 'gist', label: 'GitHub Gist', icon: GithubIconComponent, color: 'text-slate-800 dark:text-slate-200 bg-slate-500/10 border-slate-500/20', desc: 'Embed GitHub code snippets.' },
  { id: 'maps', label: 'Google Maps', icon: MapPin, color: 'text-red-500 bg-red-500/10 border-red-500/20', desc: 'Embed interactive map locations.' },
  { id: 'figma', label: 'Figma Project', icon: Layers, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20', desc: 'Embed design prototypes or boards.' },
  { id: 'miro', label: 'Miro Board', icon: PenTool, color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20', desc: 'Embed interactive digital whiteboards.' },
  { id: 'pdf', label: 'PDF Document', icon: FileDown, color: 'text-rose-600 bg-rose-500/10 border-rose-500/20', desc: 'Embed and view local or web PDFs.' },
  { id: 'codepen', label: 'CodePen', icon: Code, color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20', desc: 'Embed front-end code playpens.' },
  { id: 'replit', label: 'Replit Sandbox', icon: Play, color: 'text-orange-500 bg-orange-500/10 border-orange-500/20', desc: 'Embed active REPL compilation boxes.' }
];

const defaultNotes = [
  {
    id: 'n1',
    title: 'Master DSA: BST & Tree Traversals',
    content: `# Binary Search Trees (BST) Notes\n\nA BST is a node-based binary tree data structure which has the following properties:\n- The left subtree of a node contains only nodes with keys lesser than the node's key.\n- The right subtree of a node contains only nodes with keys greater than the node's key.\n- The left and right subtree each must also be a binary search tree.\n\n## Time Complexity:\n- Insert: O(log N) average, O(N) worst case\n- Search: O(log N) average, O(N) worst case\n- Delete: O(log N) average, O(N) worst case\n\n\`\`\`javascript\nclass Node {\n  constructor(value) {\n    this.value = value;\n    this.left = null;\n    this.right = null;\n  }\n}\n\`\`\`\n`,
    embeds: [
      { id: 'e1', type: 'codepen', title: 'Interactive BST Sandbox', url: 'https://codepen.io/sayan/embed/BST_Demo?default-tab=js%2Cresult' }
    ]
  },
  {
    id: 'n2',
    title: 'System Design: Scaling & Sharding',
    content: `# Database Sharding Notes\n\nSharding is a method for distributing a single dataset across multiple databases, which can then be stored on multiple physical servers.\n\n## Horizontal vs Vertical Scaling\n- **Vertical scaling** (scaling up) means adding more power (CPU, RAM) to an existing server.\n- **Horizontal scaling** (scaling out) means splitting the load across multiple machine instances.\n\n## Sharding Architectures:\n1. Key/Range-Based Sharding\n2. Hash-Based Sharding\n3. Directory-Based Sharding\n`,
    embeds: [
      { id: 'e2', type: 'figma', title: 'Sharding Topology Diagram', url: 'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Ffile%2Fsample' }
    ]
  }
];

function Notebook() {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('notes');
    return saved ? JSON.parse(saved) : defaultNotes;
  });

  const [activeNoteId, setActiveNoteId] = useState(notes[0]?.id || '');
  const [isEditMode, setIsEditMode] = useState(true);

  // Selector & Form states
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [selectedEmbedType, setSelectedEmbedType] = useState(null); // null means show selector grid
  const [embedTitle, setEmbedTitle] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');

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
      content: `# ${newNoteTitle}\n\nType your notes here...`,
      embeds: []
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

  // Figma, Youtube, Google Drive, CodePen Link Converter Engine
  const convertToEmbeddableUrl = (url, type) => {
    if (!url) return '';
    let parsedUrl = url.trim();

    try {
      // Global YouTube match to convert ALL YouTube share/watch links to embeddable format
      if (parsedUrl.includes('youtube.com') || parsedUrl.includes('youtu.be')) {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = parsedUrl.match(regExp);
        if (match && match[2].length === 11) {
          return `https://www.youtube.com/embed/${match[2]}`;
        }
      }

      if (type === 'figma') {
        // Figma embeds require the share URL to be appended as a parameter to the embed url
        return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(parsedUrl)}`;
      }
      if (type === 'codepen') {
        // Convert https://codepen.io/user/pen/abc to https://codepen.io/user/embed/abc
        if (parsedUrl.includes('/pen/')) {
          return parsedUrl.replace('/pen/', '/embed/') + '?default-tab=html%2Cresult';
        }
        return parsedUrl;
      }
      if (type === 'drive') {
        // Convert share link to preview link
        if (parsedUrl.includes('/d/') && parsedUrl.includes('/view')) {
          const fileId = parsedUrl.split('/d/')[1].split('/')[0];
          return `https://docs.google.com/viewer?srcid=${fileId}&pid=explorer&efh=false&a=v&chrome=false&embedded=true`;
        }
        return parsedUrl;
      }
      if (type === 'replit') {
        if (!parsedUrl.includes('lite=true')) {
          const separator = parsedUrl.includes('?') ? '&' : '?';
          return `${parsedUrl}${separator}lite=true`;
        }
        return parsedUrl;
      }
    } catch (err) {
      console.warn('URL parsing failed, returning raw URL:', err);
    }
    return parsedUrl;
  };

  const isIFrameRefused = (url, type) => {
    if (!url) return false;
    const lowerUrl = url.toLowerCase();
    // GitHub repositories and profiles (excluding raw Gists) refuse standard iframes
    if (lowerUrl.includes('github.com') && !lowerUrl.includes('gist.github.com') && !lowerUrl.includes('raw.githubusercontent')) {
      return true;
    }
    // Generic web links that don't match known embed platforms
    if (type === 'embed') {
      const isKnownEmbeddable = 
        lowerUrl.includes('youtube.com') || 
        lowerUrl.includes('youtu.be') || 
        lowerUrl.includes('google.com/maps') || 
        lowerUrl.includes('miro.com') ||
        lowerUrl.includes('figma.com') ||
        lowerUrl.includes('codepen.io') ||
        lowerUrl.includes('replit.com') ||
        lowerUrl.includes('docs.google.com');
      return !isKnownEmbeddable;
    }
    return false;
  };


  const handleAddEmbed = (e) => {
    e.preventDefault();
    if (!embedTitle.trim() || !embedUrl.trim() || !selectedEmbedType) return;

    const formattedUrl = convertToEmbeddableUrl(embedUrl, selectedEmbedType);
    const newEmbed = {
      id: 'e-' + Date.now(),
      type: selectedEmbedType,
      title: embedTitle,
      url: formattedUrl
    };

    setNotes(prev => prev.map(n => {
      if (n.id === activeNoteId) {
        return {
          ...n,
          embeds: [...n.embeds, newEmbed]
        };
      }
      return n;
    }));

    setEmbedTitle('');
    setEmbedUrl('');
    setSelectedEmbedType(null); // return to selector view
  };

  const handleDeleteEmbed = (embedId) => {
    setNotes(prev => prev.map(n => {
      if (n.id === activeNoteId) {
        return {
          ...n,
          embeds: n.embeds.filter(e => e.id !== embedId)
        };
      }
      return n;
    }));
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
    } catch (err) {
      setTimeout(() => {
        let mockReply = '';
        if (promptText.toLowerCase().includes('summarize')) {
          mockReply = `### Note Summary: "${activeNote?.title}"\n\n1. **Core Concept**: This document outlines horizontal partitioning, tree operations, or structural optimization frameworks.\n2. **Complexity Bounds**: Identifies crucial O(log N) average query lookups or scale configurations.\n3. **Practical Strategy**: Validate using real components, boundary tests, and responsive preview widgets.`;
        } else if (promptText.toLowerCase().includes('flashcard')) {
          mockReply = `### AI Generated Flashcards:\n\n**Q1**: What is the primary concept outlined in this page?\n**A1**: System scalability guidelines and complex tree architectures.\n\n**Q2**: What is the standard runtime bound?\n**A2**: Average cases evaluate to O(log N) or proportional horizontal routing steps.\n\n**Q3**: How can we optimize operations?\n**A3**: Applying indexing schemes, rotate states, or sharded keys.`;
        } else if (promptText.toLowerCase().includes('quiz')) {
          mockReply = `### AI Practice Quiz:\n\n**Question 1**: Which of the following is optimal for large scale systems?\n- A) Heavy vertical scaling\n- B) Horizontal partition nodes (Correct)\n- C) Simple standard file locks\n\n**Question 2**: What is the lookup latency limit of a balanced BST?\n- A) O(N)\n- B) O(log N) (Correct)\n- C) O(1)`;
        } else {
          mockReply = `Here is a custom insight on your study of **${activeNote?.title}**:\n\nConsider running benchmark files. Writing code prototypes inside Excalidraw or CodePen widgets will help solidify these guidelines. Let me know if you need specific templates!`;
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
      if (line.startsWith('\`\`\``')) {
        return null;
      }
      if (line.trim() === '') return <div key={i} className="h-2" />;
      return <p key={i} className="text-xs text-themeText leading-relaxed mb-2">{line}</p>;
    });
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-themeBorder pb-6 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-themeTextH uppercase tracking-tighter">
            Study Board
          </h2>
          <p className="text-xs text-themeText/60 uppercase font-mono tracking-wider mt-1">
            Notion-style study notebooks, media embeds & AI copilot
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
        {/* Left Panel: Notes List & Notion Embed Center */}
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
                    className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity"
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

          {/* Notion Embeds Selection Center */}
          <div className="bg-themeCard border border-themeBorder p-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-themeTextH border-b border-themeBorder pb-2 mb-3 flex items-center gap-2">
              <Video className="w-3.5 h-3.5 text-themeAccent" />
              <span>Notion Embeds</span>
            </h3>

            {/* If no type is selected, show the selector grid */}
            {!selectedEmbedType ? (
              <div className="space-y-3">
                <p className="text-[9px] font-bold text-themeText/50 uppercase tracking-wider mb-2">Select a service to embed:</p>
                <div className="grid grid-cols-2 gap-2">
                  {EMBED_TYPES.map(type => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.id}
                        onClick={() => setSelectedEmbedType(type.id)}
                        className="p-2 border border-themeBorder hover:border-themeAccent bg-themeBg text-left transition-all flex flex-col gap-1 hover:shadow-sm"
                      >
                        <div className={`p-1.5 w-fit rounded border ${type.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-themeTextH mt-1">{type.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* If type is selected, show link entry form */
              <div className="space-y-3 animate-fadeIn">
                <button
                  onClick={() => setSelectedEmbedType(null)}
                  className="flex items-center gap-1 text-[9px] font-black uppercase text-themeText hover:text-themeTextH mb-2"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Back to selector</span>
                </button>

                <div className="p-2.5 border border-themeBorder bg-themeBg flex items-center gap-2 mb-2">
                  <div className={`p-1.5 rounded border ${EMBED_TYPES.find(t => t.id === selectedEmbedType)?.color}`}>
                    {React.createElement(EMBED_TYPES.find(t => t.id === selectedEmbedType)?.icon || HelpCircle, { className: 'w-3.5 h-3.5' })}
                  </div>
                  <div>
                    <h4 className="text-[9px] font-black uppercase tracking-wider text-themeTextH">
                      {EMBED_TYPES.find(t => t.id === selectedEmbedType)?.label}
                    </h4>
                    <p className="text-[8px] text-themeText/60 leading-tight">
                      {EMBED_TYPES.find(t => t.id === selectedEmbedType)?.desc}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleAddEmbed} className="space-y-2">
                  <input
                    type="text"
                    value={embedTitle}
                    onChange={(e) => setEmbedTitle(e.target.value)}
                    placeholder="Resource Label (e.g. Figma UI)"
                    required
                    className="w-full bg-themeBg border border-themeBorder px-2.5 py-1.5 text-[10px] text-themeTextH placeholder-themeText/40 focus:outline-none focus:border-themeAccent font-mono"
                  />
                  <input
                    type="url"
                    value={embedUrl}
                    onChange={(e) => setEmbedUrl(e.target.value)}
                    placeholder="Paste sharing URL here..."
                    required
                    className="w-full bg-themeBg border border-themeBorder px-2.5 py-1.5 text-[10px] text-themeTextH placeholder-themeText/40 focus:outline-none focus:border-themeAccent font-mono"
                  />
                  <button
                    type="submit"
                    className="w-full bg-themeAccent hover:bg-themeAccentHover text-white font-mono py-2 text-[10px] uppercase font-bold tracking-wider transition-colors"
                  >
                    Confirm Embed
                  </button>
                </form>
              </div>
            )}

            {/* Active Embeds Listing & Deletion */}
            {activeNote?.embeds && activeNote.embeds.length > 0 && (
              <div className="mt-4 pt-4 border-t border-themeBorder">
                <p className="text-[9px] font-bold text-themeText/50 uppercase tracking-wider mb-2">Active page embeds:</p>
                <div className="space-y-2">
                  {activeNote.embeds.map(emb => (
                    <div key={emb.id} className="p-2 border border-themeBorder bg-themeBg flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {React.createElement(EMBED_TYPES.find(t => t.id === emb.type)?.icon || Globe, { className: 'w-3 h-3 text-themeAccent flex-shrink-0' })}
                        <span className="font-mono text-themeTextH truncate font-bold uppercase">{emb.title}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteEmbed(emb.id)}
                        className="text-themeText/40 hover:text-red-500 ml-1 flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Notebook editor & Embed Display */}
        <div className="lg:col-span-2 space-y-6">
          {activeNote && (
            <div className="bg-themeCard border border-themeBorder p-6 space-y-4">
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

              {/* Notion Embeds Display Area */}
              {activeNote.embeds && activeNote.embeds.length > 0 && (
                <div className="border-t border-themeBorder pt-4 mt-4 space-y-4">
                  <h4 className="text-[10px] font-black text-themeTextH uppercase tracking-widest flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-themeAccent" />
                    <span>Embedded Workspaces</span>
                  </h4>
                  <div className="grid grid-cols-1 gap-4 animate-fadeIn">
                    {activeNote.embeds.map(emb => {
                      const brandInfo = EMBED_TYPES.find(t => t.id === emb.type);
                      const Icon = brandInfo?.icon || Globe;
                      return (
                        <div key={emb.id} className="border border-themeBorder bg-themeBg p-3 space-y-2">
                          <div className="flex items-center justify-between border-b border-themeBorder pb-2">
                            <div className="flex items-center gap-2">
                              <div className={`p-1 rounded border ${brandInfo?.color}`}>
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-[10px] font-black uppercase text-themeTextH font-mono">{emb.title}</span>
                            </div>
                            <a
                              href={emb.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[9px] font-bold uppercase tracking-widest text-themeAccent hover:text-themeAccentHover flex items-center gap-1"
                            >
                              <span>Open External</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          {/* Render Frame based on service type */}
                          {emb.type === 'tweet' ? (
                            /* Custom Elegant Mock Tweet Card for offline preview */
                            <div className="p-4 bg-themeCard border border-themeBorder rounded-none max-w-lg mx-auto font-sans text-xs">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-9 h-9 bg-themeAccent/20 border border-themeBorder rounded-full flex items-center justify-center font-bold text-themeAccent text-[10px]">FF</div>
                                  <div>
                                    <div className="font-bold text-themeTextH flex items-center gap-1">
                                      <span>FocusForge Engine</span>
                                      <span className="text-themeAccent text-[10px]">✓</span>
                                    </div>
                                    <div className="text-themeText/50 text-[10px]">@focusforge</div>
                                  </div>
                                </div>
                                <TwitterIconComponent className="w-4 h-4 text-themeText/40" />
                              </div>
                              <p className="text-themeTextH mb-3 leading-relaxed font-medium">
                                "The difference between consistency and failure is in the tools you surround yourself with. Stay coding, stay building."
                              </p>
                              <div className="text-[10px] text-themeText/45 font-mono">
                                10:24 AM · Jun 12, 2026 · 1.2M Views
                              </div>
                            </div>
                          ) : isIFrameRefused(emb.url, emb.type) ? (
                            /* Notion-style Rich Bookmark Card */
                            <a 
                              href={emb.url}
                              target="_blank"
                              rel="noreferrer"
                              className="group block border border-themeBorder bg-themeCard/30 hover:bg-themeCard/60 transition-all duration-300 overflow-hidden text-left"
                            >
                              <div className="flex flex-col sm:flex-row h-auto sm:h-32">
                                <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
                                  <div className="space-y-1">
                                    <h5 className="text-[11px] font-black uppercase text-themeTextH group-hover:text-themeAccent transition-colors truncate font-mono">
                                      {emb.title || 'Web Resource Link'}
                                    </h5>
                                    <p className="text-[9px] text-themeText/50 leading-relaxed line-clamp-2 uppercase font-mono">
                                      {emb.url.includes('github.com') 
                                        ? 'Explore source code repositories, open issues, pull requests, and development actions directly on GitHub.'
                                        : 'View external notes, documentation tutorials, and guides. Click to open in a new tab.'
                                      }
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1.5 pt-2 border-t border-themeBorder/40 mt-2">
                                    <Globe className="w-3 h-3 text-themeText/40 flex-shrink-0" />
                                    <span className="text-[8px] font-bold text-themeText/40 uppercase truncate font-mono tracking-wider">
                                      {new URL(emb.url).hostname}
                                    </span>
                                    <span className="text-[8px] text-themeAccent font-black uppercase tracking-widest ml-auto">
                                      Open Link &rarr;
                                    </span>
                                  </div>
                                </div>
                                <div className="sm:w-36 bg-themeBg/80 border-t sm:border-t-0 sm:border-l border-themeBorder flex items-center justify-center p-4 relative overflow-hidden flex-shrink-0 min-h-[80px] sm:min-h-0">
                                  {emb.url.includes('github.com') ? (
                                    <GithubIconComponent className="w-10 h-10 text-themeText/20 group-hover:scale-110 transition-transform duration-300" />
                                  ) : (
                                    <Globe className="w-10 h-10 text-themeText/20 group-hover:scale-110 transition-transform duration-300" />
                                  )}
                                  <div className="absolute inset-0 bg-gradient-to-tr from-themeAccent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                </div>
                              </div>
                            </a>
                          ) : (
                            /* Standard Iframe viewer with fallback instructions */
                            <div className="space-y-2">
                              <div className="relative aspect-video border border-themeBorder bg-black/5">
                                <iframe
                                  className="absolute inset-0 w-full h-full"
                                  src={emb.url}
                                  title={emb.title}
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              </div>
                              <p className="text-[8px] font-mono text-themeText/40 uppercase tracking-widest text-right mt-1">
                                💡 Frame loading issues? Click <span className="text-themeAccent font-bold">Open External</span> at the top.
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* AI Study Copilot Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-themeCard border border-themeBorder p-4 flex flex-col h-[480px]">
            <h3 className="text-xs font-black uppercase tracking-widest text-themeTextH border-b border-themeBorder pb-2 mb-3 flex items-center gap-2 justify-between">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-themeAccent" />
                <span>AI Copilot</span>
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
