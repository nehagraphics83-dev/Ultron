'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

export default function Home() {
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [queued, setQueued] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try { setMessages(JSON.parse(localStorage.getItem('ultron-chat') || '[]')); } catch { setMessages([]); }
  }, []);

  useEffect(() => {
    localStorage.setItem('ultron-chat', JSON.stringify(messages));
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function ask(prompt: string, history: { role: 'user' | 'model'; text: string }[]) {
    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 45000);

    try {
      setBusy(true);
      setNotice('');
      setMessages(current => [...current, { role: 'user', text: prompt }]);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt, history }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Something went wrong.');
      setMessages(current => [...current, { role: 'model', text: data.reply }]);
      setQueued(current => {
        const [next, ...rest] = current;
        if (next) window.setTimeout(() => void ask(next, [...history, { role: 'user', text: prompt }, { role: 'model', text: data.reply }]), 300);
        return rest;
      });
    } catch (error) {
      if (controller.signal.aborted) setNotice('Response took too long. You can cancel or retry.');
      else setNotice(error instanceof Error ? error.message : 'Could not connect to ULTRON.');
    } finally {
      window.clearTimeout(timeout);
      abortRef.current = null;
      setBusy(false);
    }
  }

  function sendMessage(text = input) {
    const prompt = text.trim();
    if (!prompt) return;
    setInput('');

    if (busy) {
      setQueued(current => [...current, prompt]);
      setNotice('Question queued. It will send after the current response.');
      return;
    }

    void ask(prompt, messages);
  }

  function cancelResponse() {
    abortRef.current?.abort();
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
  }

  return <main className="app-shell">
    <section className="main-panel" id="home">
      <header className="topbar"><b>ULTRON</b><span>PERSONAL INTELLIGENCE</span></header>
      <div className="chat-layout">
        <div className="chat-scroll">
          {messages.length === 0 && <div className="welcome"><h1>PERSONAL AI — READY</h1><p>Ask ULTRON anything.</p></div>}
          {messages.map((message, index) => <div className={`message ${message.role}`} key={index}><b>{message.role === 'user' ? 'YOU' : 'ULTRON'}</b><p>{message.text}</p></div>)}
          {busy && <div className="thinking"><span/> ULTRON IS THINKING… <button className="cancel-button" onClick={cancelResponse}>Cancel</button></div>}
          {queued.length > 0 && <div className="queue-status">{queued.length} question(s) queued</div>}
          <div ref={bottomRef}/>
        </div>
        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')}>×</button></div>}
        <div className="composer-wrap">
          <form className="composer" onSubmit={event => { event.preventDefault(); sendMessage(); }}>
            <textarea value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Ask ULTRON..." />
            <button type="submit">SEND</button>
          </form>
        </div>
      </div>
    </section>
  </main>;
}
