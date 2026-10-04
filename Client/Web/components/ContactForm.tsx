'use client';

import { useState, type FormEvent } from 'react';
import { Corners } from './Corners';

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const data = new FormData(e.currentTarget),
      name = String(data.get('name') ?? ''),
      email = String(data.get('email') ?? ''),
      company = String(data.get('company') ?? '').trim(),
      subject = String(data.get('subject') ?? '').trim() || null,
      rawMessage = String(data.get('message') ?? ''),
      // The backend has no `company` column — fold it into the message
      // rather than silently drop what the visitor typed.
      message = company ? `Company: ${company}\n\n${rawMessage}` : rawMessage;

    setError(null);
    setPending(true);

    try {
      const response = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? 'Could not send your message.');
      }

      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not send your message.'
      );
    } finally {
      setPending(false);
    }
  };

  if (submitted) {
    return (
      <div className="frame" style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 10, alignSelf: 'start' }}>
        <Corners />
        <h3 style={{ fontSize: 22, letterSpacing: '.02em', textTransform: 'uppercase' }}>Message received.</h3>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: 'rgba(var(--ink), .8)', margin: 0 }}>
          We typically respond within one business day. Talk soon.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="frame" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 18 }}>
        <div>
          <label className="field-label" htmlFor="cf-name">Name</label>
          <input id="cf-name" name="name" type="text" required className="field" />
        </div>
        <div>
          <label className="field-label" htmlFor="cf-email">Email</label>
          <input id="cf-email" name="email" type="email" required className="field" />
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="cf-company">Company</label>
        <input id="cf-company" name="company" type="text" className="field" />
      </div>
      <div>
        <label className="field-label" htmlFor="cf-subject">Subject</label>
        <input id="cf-subject" name="subject" type="text" className="field" />
      </div>
      <div>
        <label className="field-label" htmlFor="cf-message">Message</label>
        <textarea id="cf-message" name="message" required className="field" />
      </div>
      {error && (
        <p style={{ fontSize: 13, color: '#ef4444', margin: 0 }}>{error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary"
        style={{ alignSelf: 'flex-start', padding: '12px 24px' }}
      >
        {pending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
