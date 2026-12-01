'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { Activity, AudioLines, Brain, CalendarDays, Check, ChevronDown, CircleHelp, Command, Menu, Mic, MicOff, Plus, Send, Settings2, ShieldCheck, Sparkles, Trash2, Youtube } from 'lucide-react';

type Message = { role: 'user' | 'model'; text: string };
type Memory = { id: string; text: string };
type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: any) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void; stop: () => void };

const starters = ['Plan my day in 3 steps', 'Give me a quick tech briefing', 'Help me brainstorm an idea'];

export default function Home() {
  const [tab, setTab] = useState<'assistant' | 'memory'>('assistant');
  const [messages, setMessages] = useState<Message[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      setMessages(JSON.parse(localStorage.getItem('ultron-chat') || '[]'));
      setMemories(JSON.parse(localStorage.getItem('ultron-memory') || '[]'));
    } catch { setMessages([]); setMemories([]); }
  }, []);
  useEffect(() => { localStorage.setItem('ultron-chat', JSON.stringify(messages)); bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { localStorage.setItem('ultron-memory', JSON.stringify(memories)); }, [memories]);

  async function sendMessage(text = input) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    const prior = messages;
    setInput(''); setNotice(''); setBusy(true);
    setMessages([...prior, { role: 'user', text: prompt }]);
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: prompt, history: prior }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Something went wrong.');
      setMessages(current => [...current, { role: 'model', text: data.reply }]);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not connect to ULTRON.');
    } finally { setBusy(false); }
  }

  async function speak(text: string) {
    setSpeaking(true); setNotice('');
    try {
      const response = await fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
      if (!response.ok) throw new Error('ElevenLabs unavailable — using your device voice instead.');
      const audio = new Audio(URL.createObjectURL(await response.blob())); audioRef.current = audio;
      audio.onended = () => { URL.revokeObjectURL(audio.src); setSpeaking(false); };
      await audio.play();
    } catch (error) {
      setSpeaking(false);
      if ('speechSynthesis' in window) { window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.onend = () => setSpeaking(false); window.speechSynthesis.speak(utterance); }
      if (error instanceof Error && !error.message.includes('ElevenLabs unavailable')) setNotice(error.message);
    }
  }

  function toggleMic() {
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { setNotice('Voice input is not supported in this browser. Try Chrome.'); return; }
    const recognition: SpeechRecognitionLike = new SpeechRecognition(); recognition.lang = 'en-IN'; recognition.interimResults = true;
    recognition.onresult = event => { const transcript = Array.from(event.results).map((result: any) => result[0].transcript).join(''); setInput(transcript); };
    recognition.onend = () => setListening(false); recognition.onerror = () => { setListening(false); setNotice('Could not hear you. Please try again.'); };
    recognitionRef.current = recognition; recognition.start(); setListening(true);
  }

  function addMemory() {
    const text = window.prompt('What should ULTRON remember?');
    if (text?.trim()) setMemories(current => [{ id: crypto.randomUUID(), text: text.trim() }, ...current]);
  }
  function clearChat() { if (window.confirm('Clear this conversation?')) setMessages([]); }
  function onSubmit(event: FormEvent) { event.preventDefault(); void sendMessage(); }

  return <main className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#home" onClick={() => setTab('assistant')}><span className="brand-mark">U</span><span>ULTRON<small>PERSONAL INTELLIGENCE</small></span></a>
      <button className={`nav-item ${tab === 'assistant' ? 'active' : ''}`} onClick={() => { setTab('assistant'); setMenuOpen(false); }}><Command size={17}/> Assistant <span className="nav-shortcut">⌘ 1</span></button>
      <button className={`nav-item ${tab === 'memory' ? 'active' : ''}`} onClick={() => { setTab('memory'); setMenuOpen(false); }}><Brain size={17}/> Memory <span className="memory-count">{memories.length}</span></button>
      <div className="sidebar-label">INTEGRATIONS</div>
      <div className="integration-row"><Youtube size={16}/> <span>YouTube</span><span className="soon">SOON</span></div>
      <div className="integration-row"><CalendarDays size={16}/> <span>Google Calendar</span><span className="soon">SOON</span></div>
      <div className="sidebar-bottom"><div className="secure-card"><ShieldCheck size={17}/><div><b>Your keys stay private</b><small>Protected on the server</small></div></div><div className="profile"><div className="avatar">U</div><div><b>Commander</b><small>Local session</small></div><button aria-label="Settings" title="Settings"><Settings2 size={17}/></button></div></div>
    </aside>

    <section className="main-panel" id="home">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu"><Menu size={19}/></button><div className="crumb">ULTRON <span>/</span> {tab === 'assistant' ? 'ASSISTANT' : 'MEMORY'}</div><div className="top-right"><span className="status-dot"/> SYSTEM ONLINE <button className="icon-button" title="Help" onClick={() => setNotice('Ask ULTRON anything. Add API keys in .env.local to activate Gemini and ElevenLabs.')}><CircleHelp size={17}/></button></div></header>
      {tab === 'assistant' ? <div className="chat-layout">
        <div className="chat-scroll">
          {messages.length === 0 ? <div className="welcome"><div className="eyebrow"><span className="live-dot"/> PERSONAL AI — READY</div><div className="core-wrap"><div className="core-ring ring-one"/><div className="core-ring ring-two"/><div className="core"><span>U</span></div><div className="core-spark spark-a"/><div className="core-spark spark-b"/></div><h1>Your command,<br/><span>my priority.</span></h1><p>I’m ULTRON. Your ideas, plans, and questions—<br className="desktop-break"/>let’s get to work.</p><div className="suggestions">{starters.map(item => <button key={item} onClick={() => void sendMessage(item)}><Sparkles size={14}/>{item}</button>)}</div></div> : <div className="message-list">{messages.map((message, index) => <article className={`message ${message.role}`} key={`${index}-${message.role}`}><div className="message-avatar">{message.role === 'model' ? 'U' : 'Y'}</div><div className="message-content"><div className="message-meta">{message.role === 'model' ? 'ULTRON' : 'YOU'} <span>{message.role === 'model' ? <button className="speak-button" onClick={() => void speak(message.text)} aria-label="Play reply"><AudioLines size={14}/></button> : 'JUST NOW'}</span></div><p>{message.text}</p></div></article>)}{busy && <div className="thinking"><span/><span/><span/> ULTRON IS THINKING</div>}<div ref={bottomRef}/></div>}
        </div>
        <div className="composer-wrap"><div className={`composer ${listening ? 'recording' : ''}`}><textarea value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} placeholder={listening ? 'Listening… speak now' : 'Message ULTRON…'} rows={1}/><div className="composer-actions"><span className="input-hint">↵ send <span>·</span> ⇧↵ new line</span><button className={`icon-button mic-button ${listening ? 'mic-live' : ''}`} onClick={toggleMic} title={listening ? 'Stop listening' : 'Use voice input'} aria-label="Use voice input">{listening ? <MicOff size={17}/> : <Mic size={17}/>}</button><button className="send-button" onClick={() => void sendMessage()} disabled={!input.trim() || busy} aria-label="Send message"><Send size={16}/></button></div></div><div className="disclaimer"><ShieldCheck size={12}/> ULTRON can make mistakes. Review important information.</div>{notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}</div>
      </div> : <div className="memory-page"><div className="page-eyebrow"><Brain size={15}/> PERSONAL KNOWLEDGE</div><div className="memory-heading"><div><h1>Your memory.</h1><p>Things ULTRON can keep in mind for future conversations.</p></div><button className="primary-button" onClick={addMemory}><Plus size={16}/> Add memory</button></div><div className="memory-note"><Sparkles size={16}/><span>Memories are stored in this browser only. You’re in control—edit or delete them anytime.</span></div>{memories.length === 0 ? <div className="empty-memory"><div className="empty-icon"><Brain size={22}/></div><h2>A clean slate.</h2><p>Add a detail you want ULTRON to remember, like a goal, preference, or project.</p><button className="text-button" onClick={addMemory}>＋ Add your first memory</button></div> : <div className="memory-list">{memories.map(memory => <div className="memory-card" key={memory.id}><span className="memory-dot"/><p>{memory.text}</p><div><button title="Edit memory" onClick={() => { const text = window.prompt('Edit memory', memory.text); if (text?.trim()) setMemories(current => current.map(item => item.id === memory.id ? { ...item, text: text.trim() } : item)); }}><Settings2 size={15}/></button><button title="Delete memory" onClick={() => setMemories(current => current.filter(item => item.id !== memory.id))}><Trash2 size={15}/></button></div></div>)}</div>}</div>}
      <footer className="footer"><span><Activity size={13}/> ALL SYSTEMS NOMINAL</span><span>BUILT FOR YOUR NEXT MOVE <ChevronDown size={13}/></span></footer>
    </section>
  </main>;
}
