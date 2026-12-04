import { useEffect, useRef, useState, type FormEvent } from 'react';
import { copilot } from '@/core/services';
import { passport } from '@/core/passport';
import type { ChatMessage } from '@/core/models';
import { PageHeader } from '@/components/PageHeader';
import { StampEarned } from '@/components/StampEarned';

export default function Copilot() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestions, setSuggestions] = useState(['What exhibitions are open?', 'Is it accessible?', 'How do I earn stamps?']);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState('');
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => { const el = log.current; if (el) el.scrollTop = el.scrollHeight; }, [messages, busy]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    const history = messages;
    setMessages([...history, { role: 'user', text: message }]);
    setDraft('');
    setBusy(true);
    try {
      const res = await copilot.ask(message, history);
      setMessages(l => [...l, { role: 'copilot', text: res.reply }]);
      if (res.suggestions?.length) setSuggestions(res.suggestions);
      passport.stamp('copilot');
    } catch {
      setMessages(l => [...l, { role: 'copilot', text: 'Sorry, I could not reach the guide. Please try again.' }]);
    } finally {
      setBusy(false);
    }
  }

  const onSubmit = (e: FormEvent) => { e.preventDefault(); void send(draft); };

  return (
    <div className="container">
      <PageHeader title="Museum copilot" lead="Ask about exhibitions, the timeline, products or your passport." />
      <div className="log card" role="log" aria-live="polite" aria-label="Conversation" ref={log} tabIndex={0}>
        {messages.length === 0 && <p className="muted">Say hello to start the conversation.</p>}
        {messages.map((m, i) => (
          <div key={i} className={`msg${m.role === 'user' ? ' me' : ''}`}>
            <span className="visually-hidden">{m.role === 'user' ? 'You' : 'Copilot'}:</span>{m.text}
          </div>
        ))}
        {busy && <div className="msg muted">Copilot is typing…</div>}
      </div>
      <div className="chips" aria-label="Suggested questions">
        {suggestions.map(s => <button key={s} type="button" className="chip" onClick={() => void send(s)}>{s}</button>)}
      </div>
      <form className="row chat-bar" onSubmit={onSubmit}>
        <label className="visually-hidden" htmlFor="msg">Your message</label>
        <input id="msg" name="msg" type="text" autoComplete="off" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Ask a question" />
        <button className="btn primary" type="submit" disabled={busy || !draft.trim()}>Send</button>
      </form>
      <StampEarned stampId="copilot" />
    </div>
  );
}
