'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { Activity, AudioLines, Brain, CalendarDays, Check, ChevronDown, CircleHelp, Command, ExternalLink, Instagram, Menu, Mic, MicOff, Plus, Search, Send, Settings2, ShieldCheck, Sparkles, Trash2, Youtube } from 'lucide-react';

type Message = { role: 'user' | 'model'; text: string };
type Memory = { id: string; text: string };
type Video = { id: string; title: string; channel: string; publishedAt: string; description: string; thumbnail: string };
type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: any) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void; stop: () => void };

const starters = ['Plan my day in 3 steps', 'Give me a quick tech briefing', 'Help me brainstorm an idea'];

export default function Home() {
  const [tab, setTab] = useState<'assistant' | 'memory' | 'creator'>('assistant');
  const [messages, setMessages] = useState<Message[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [niche, setNiche] = useState('');
  const [videos, setVideos] = useState<Video[]>([]);
  const [researchBusy, setResearchBusy] = useState(false);
  const [creatorBusy, setCreatorBusy] = useState(false);
  const [creatorResult, setCreatorResult] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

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

  async function researchYouTube(event: FormEvent) {
    event.preventDefault();
    if (niche.trim().length < 2 || researchBusy) return;
    setResearchBusy(true); setNotice(''); setVideos([]);
    try {
      const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(niche.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'YouTube research failed.');
      setVideos(data.videos || []);
      if (!data.videos?.length) setNotice('No videos found for that topic. Try a broader search phrase.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not search YouTube.');
    } finally { setResearchBusy(false); }
  }

  async function createIdeas() {
    if (niche.trim().length < 2 || creatorBusy) return;
    setCreatorBusy(true); setNotice(''); setCreatorResult('');
    try {
      const prompt = `Act as my ethical creator-growth coach. My niche/topic is: ${niche.trim()}. Create a useful content starter pack in ${/^[\x00-\x7F]*$/.test(niche) ? 'the same language as my topic, or Hinglish if unclear' : 'Hindi'}: 3 original YouTube Shorts/Reels concepts, each with a strong honest first-2-second hook and a 20-30 second script; 3 searchable, non-misleading YouTube titles; one Instagram caption and 5 relevant hashtags; and one practical experiment to learn from audience retention. Do not promise virality or suggest fake engagement, bots, spam, or copied content. Format with clear headings.`;
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: prompt, history: [] }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not create ideas.');
      setCreatorResult(data.reply);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not create creator ideas.');
    } finally { setCreatorBusy(false); }
  }

  async function speak(text: string) {
    setNotice('');
    try {
      const response = await fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
      if (!response.ok) throw new Error('ElevenLabs unavailable — using your device voice instead.');
      const audio = new Audio(URL.createObjectURL(await response.blob()));
      audio.onended = () => URL.revokeObjectURL(audio.src);
      await audio.play();
    } catch {
      if ('speechSynthesis' in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(text)); }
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
  function onSubmit(event: FormEvent) { event.preventDefault(); void sendMessage(); }

  return <main className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#home" onClick={() => setTab('assistant')}><span className="brand-mark">U</span><span>ULTRON<small>PERSONAL INTELLIGENCE</small></span></a>
      <button className={`nav-item ${tab === 'assistant' ? 'active' : ''}`} onClick={() => { setTab('assistant'); setMenuOpen(false); }}><Command size={17}/> Assistant <span className="nav-shortcut">⌘ 1</span></button>
      <button className={`nav-item ${tab === 'memory' ? 'active' : ''}`} onClick={() => { setTab('memory'); setMenuOpen(false); }}><Brain size={17}/> Memory <span className="memory-count">{memories.length}</span></button>
      <button className={`nav-item ${tab === 'creator' ? 'active' : ''}`} onClick={() => { setTab('creator'); setMenuOpen(false); }}><Sparkles size={17}/> Creator Studio <span className="nav-shortcut">NEW</span></button>
      <div className="sidebar-label">INTEGRATIONS</div>
      <button className="integration-row integration-button" onClick={() => { setTab('creator'); setMenuOpen(false); }}><Youtube size={16}/> <span>YouTube research</span><span className="soon">OPEN</span></button>
      <div className="integration-row"><Instagram size={16}/> <span>Instagram ideas</span><span className="soon">AI</span></div>
      <div className="integration-row"><CalendarDays size={16}/> <span>Google Calendar</span><span className="soon">SOON</span></div>
      <div className="sidebar-bottom"><div className="secure-card"><ShieldCheck size={17}/><div><b>Your keys stay private</b><small>Protected on the server</small></div></div><div className="profile"><div className="avatar">U</div><div><b>Commander</b><small>Local session</small></div><button aria-label="Settings" title="Settings"><Settings2 size={17}/></button></div></div>
    </aside>

    <section className="main-panel" id="home">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu"><Menu size={19}/></button><div className="crumb">ULTRON <span>/</span> {tab === 'assistant' ? 'ASSISTANT' : tab === 'memory' ? 'MEMORY' : 'CREATOR STUDIO'}</div><div className="top-right"><span className="status-dot"/> SYSTEM ONLINE <button className="icon-button" title="Help" onClick={() => setNotice('Creator Studio helps plan organic content. Search needs a YouTube Data API key; AI ideas need GEMINI_API_KEY.')}><CircleHelp size={17}/></button></div></header>
      {tab === 'assistant' ? <div className="chat-layout">
        <div className="chat-scroll">
          {messages.length === 0 ? <div className="welcome"><div className="eyebrow"><span className="live-dot"/> PERSONAL AI — READY</div><div className="core-wrap"><div className="core-ring ring-one"/><div className="core-ring ring-two"/><div className="core"><span>U</span></div><div className="core-spark spark-a"/><div className="core-spark spark-b"/></div><h1>Your command,<br/><span>my priority.</span></h1><p>I’m ULTRON. Your ideas, plans, and questions—<br className="desktop-break"/>let’s get to work.</p><div className="suggestions">{starters.map(item => <button key={item} onClick={() => void sendMessage(item)}><Sparkles size={14}/>{item}</button>)}</div></div> : <div className="message-list">{messages.map((message, index) => <article className={`message ${message.role}`} key={`${index}-${message.role}`}><div className="message-avatar">{message.role === 'model' ? 'U' : 'Y'}</div><div className="message-content"><div className="message-meta">{message.role === 'model' ? 'ULTRON' : 'YOU'} <span>{message.role === 'model' ? <button className="speak-button" onClick={() => void speak(message.text)} aria-label="Play reply"><AudioLines size={14}/></button> : 'JUST NOW'}</span></div><p>{message.text}</p></div></article>)}{busy && <div className="thinking"><span/><span/><span/> ULTRON IS THINKING</div>}<div ref={bottomRef}/></div>}
        </div>
        <div className="composer-wrap"><div className={`composer ${listening ? 'recording' : ''}`}><textarea value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} placeholder={listening ? 'Listening… speak now' : 'Message ULTRON…'} rows={1}/><div className="composer-actions"><span className="input-hint">↵ send <span>·</span> ⇧↵ new line</span><button className={`icon-button mic-button ${listening ? 'mic-live' : ''}`} onClick={toggleMic} title={listening ? 'Stop listening' : 'Use voice input'} aria-label="Use voice input">{listening ? <MicOff size={17}/> : <Mic size={17}/>}</button><button className="send-button" onClick={() => void sendMessage()} disabled={!input.trim() || busy} aria-label="Send message"><Send size={16}/></button></div></div><div className="disclaimer"><ShieldCheck size={12}/> ULTRON can make mistakes. Review important information.</div>{notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}</div>
      </div> : tab === 'memory' ? <div className="memory-page"><div className="page-eyebrow"><Brain size={15}/> PERSONAL KNOWLEDGE</div><div className="memory-heading"><div><h1>Your memory.</h1><p>Things ULTRON can keep in mind for future conversations.</p></div><button className="primary-button" onClick={addMemory}><Plus size={16}/> Add memory</button></div><div className="memory-note"><Sparkles size={16}/><span>Memories are stored in this browser only. You’re in control—edit or delete them anytime.</span></div>{memories.length === 0 ? <div className="empty-memory"><div className="empty-icon"><Brain size={22}/></div><h2>A clean slate.</h2><p>Add a detail you want ULTRON to remember, like a goal, preference, or project.</p><button className="text-button" onClick={addMemory}>＋ Add your first memory</button></div> : <div className="memory-list">{memories.map(memory => <div className="memory-card" key={memory.id}><span className="memory-dot"/><p>{memory.text}</p><div><button title="Edit memory" onClick={() => { const text = window.prompt('Edit memory', memory.text); if (text?.trim()) setMemories(current => current.map(item => item.id === memory.id ? { ...item, text: text.trim() } : item)); }}><Settings2 size={15}/></button><button title="Delete memory" onClick={() => setMemories(current => current.filter(item => item.id !== memory.id))}><Trash2 size={15}/></button></div></div>)}</div>}</div> : <div className="creator-page">
        <div className="page-eyebrow"><Sparkles size={15}/> ORGANIC CREATOR GROWTH</div>
        <div className="creator-heading"><div><h1>Creator Studio.</h1><p>Research your niche and plan original YouTube Shorts and Instagram Reels.</p></div><span className="creator-badge"><ShieldCheck size={14}/> No bots. No fake engagement.</span></div>
        <form className="creator-search" onSubmit={researchYouTube}><label htmlFor="creator-niche">Your niche or topic</label><div className="creator-search-row"><input id="creator-niche" value={niche} onChange={event => setNiche(event.target.value)} placeholder="e.g. budget travel, fitness for beginners, phone photography"/><button type="submit" className="primary-button" disabled={researchBusy || niche.trim().length < 2}>{researchBusy ? <span className="spinner"/> : <Search size={16}/>} Research YouTube</button></div><small>Find relevant public videos for inspiration. Research results are not a guarantee of future views.</small></form>
        <div className="creator-actions"><button className="creator-action" onClick={() => void createIdeas()} disabled={creatorBusy || niche.trim().length < 2}><span className="action-icon"><Youtube size={18}/></span><span><b>Make a YouTube + Reels pack</b><small>Hooks, short scripts, searchable titles, caption, and hashtags</small></span><span className="action-arrow">{creatorBusy ? 'WORKING…' : 'GENERATE'}</span></button></div>
        {notice && <div className="creator-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
        {creatorResult && <section className="creator-result"><div className="result-heading"><div><div className="page-eyebrow"><Sparkles size={14}/> YOUR CONTENT STARTER PACK</div><h2>Ideas to make your own.</h2></div><button className="copy-button" onClick={() => void navigator.clipboard?.writeText(creatorResult).then(() => setNotice('Content copied to clipboard.'))}><Check size={14}/> Copy</button></div><p>{creatorResult}</p></section>}
        {videos.length > 0 && <section className="video-section"><div className="result-heading"><div><div className="page-eyebrow"><Youtube size={14}/> PUBLIC YOUTUBE RESEARCH</div><h2>Videos in “{niche}”</h2></div><span className="result-count">{videos.length} results</span></div><div className="video-grid">{videos.map(video => <a className="video-card" key={video.id} href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer"><img src={video.thumbnail} alt=""/><div className="video-info"><b>{video.title}</b><span>{video.channel}</span><small>{video.publishedAt ? new Date(video.publishedAt).toLocaleDateString() : ''}<ExternalLink size={12}/></small></div></a>)}</div><p className="research-disclaimer">Use these as market research; make original work and follow platform rules.</p></section>}
        {!creatorResult && videos.length === 0 && !notice && <div className="creator-empty"><div className="empty-icon"><Sparkles size={22}/></div><h2>Start with your niche.</h2><p>Get organic video inspiration and content ideas. You control what you create and post.</p></div>}
      </div>}
      <footer className="footer"><span><Activity size={13}/> ALL SYSTEMS NOMINAL</span><span>BUILT FOR YOUR NEXT MOVE <ChevronDown size={13}/></span></footer>
    </section>
  </main>;
}
