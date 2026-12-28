'use client';
import { useEffect, useState } from 'react';
import { FEEDBACK_REPO, feedbackUrl, type FeedbackKind } from '../../src/engine/feedback';

const KINDS: { id: FeedbackKind; title: string; hint: string }[] = [
  { id: 'bug', title: 'Something is broken', hint: 'A crash, an error or a button that does nothing' },
  { id: 'wrong', title: 'A result is wrong', hint: 'A check passed or failed when it should not have' },
  { id: 'idea', title: 'I have an idea', hint: 'A new check or something that could be better' },
  { id: 'question', title: 'I have a question', hint: 'Ask how something works' },
];
const SOURCES: Record<string, string> = {
  website: 'Free tools on sightaud.com', 'search-lab': 'Search Lab', 'ranking-intelligence': 'Ranking Intelligence', cli: 'npm package or command line', ai: 'MCP / AI app',
};

/** Builds a filled-in GitHub issue. Nothing is sent from here: the visitor posts it on GitHub. */
export function FeedbackForm() {
  const [kind, setKind] = useState<FeedbackKind>('bug');
  const [source, setSource] = useState('website');
  const [check, setCheck] = useState('');
  const [site, setSite] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [opened, setOpened] = useState('');

  // Links from other apps say where they come from, for example /feedback?from=search-lab.
  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get('from') ?? '';
    if (Object.hasOwn(SOURCES, from)) setSource(from);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setOpened('');
    if (!message.trim()) { setError('Please write a message first.'); return; }
    const url = feedbackUrl({ kind, message, source: SOURCES[source], check: kind === 'wrong' ? check : '', site: kind === 'bug' || kind === 'wrong' ? site : '' });
    if (!url) { setError('This message is too long to pass on. Please shorten it.'); return; }
    setError('');
    window.open(url, '_blank', 'noopener');
    setOpened(url);
  }

  return (
    <form className="wk-form fbk" onSubmit={submit} noValidate>
      <fieldset className="fbk-kinds">
        <legend>What is it about?</legend>
        {KINDS.map((k) => (
          <label key={k.id} className="fbk-kind">
            <input type="radio" name="kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} />
            <span><strong>{k.title}</strong><small>{k.hint}</small></span>
          </label>
        ))}
      </fieldset>
      <label htmlFor="fbk-source">Which part of Sightline?</label>
      <select id="fbk-source" value={source} onChange={(e) => setSource(e.target.value)}>
        {Object.entries(SOURCES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      {kind === 'wrong' && (<>
        <label htmlFor="fbk-check">Which check?</label>
        <input id="fbk-check" value={check} onChange={(e) => setCheck(e.target.value)} maxLength={200} />
      </>)}
      {(kind === 'bug' || kind === 'wrong') && (<>
        <label htmlFor="fbk-site">Website address (optional)</label>
        <input id="fbk-site" value={site} onChange={(e) => setSite(e.target.value)} inputMode="url" placeholder="https://example.com" maxLength={300} />
      </>)}
      <label htmlFor="fbk-message">Your message</label>
      <textarea id="fbk-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={6} maxLength={3000} aria-describedby="fbk-public" />
      <p className="wk-hint" id="fbk-public">GitHub is public and needs a free account. Leave out passwords, keys and private addresses.</p>
      <button type="submit" className="btn btn-primary">Continue on GitHub</button>
      {error && <p className="wk-error" role="alert">{error}</p>}
      {opened && <p className="wk-ok" role="status">GitHub opened with your answers. Read them and post there. <a href={opened} target="_blank" rel="noopener">Nothing opened?</a></p>}
      <p className="wk-hint">
        <a href={`${FEEDBACK_REPO}/blob/main/docs/ISSUES.md`} rel="noopener">Known problems</a> · <a href={`${FEEDBACK_REPO}/security/advisories/new`} rel="noopener">Report a security problem privately</a>
      </p>
    </form>
  );
}
