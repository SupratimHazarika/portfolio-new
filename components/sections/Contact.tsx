'use client';
import { useState, type FormEvent } from 'react';
import Burst from '@/components/ui/Burst';
import { Icon } from '@/components/ui/icons';
import { site } from '@/content/site';

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error';

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [mailto, setMailto] = useState(`mailto:${site.email}`);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus('sending');
    const draft = `mailto:${site.email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`)}`;
    setMailto(draft);
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (res.ok) { form.reset(); setStatus('sent'); return; }
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 400) { setError(body.error ?? 'Check the form and try again.'); setStatus('error'); return; }
      setStatus('mailto');
    } catch {
      setStatus('mailto');
    }
  }

  return (
    <section id="contact" className="section !pb-32">
      <div className="shell">
        <div className="box relative overflow-hidden bg-1 p-6 sm:p-12 lg:p-16">
          <span className="pointer-events-none absolute -right-24 -top-24 hidden lg:block" aria-hidden="true"><Burst size={380} color={2} spin /></span>
          <div className="relative grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1fr_.9fr]">
            <div className="min-w-0">
              <p className="pill bg-4 on mono !whitespace-normal"><span className="blink h-2.5 w-2.5 rounded-full bg-current" />{site.availability}</p>
              <h2 className="sec-title !text-[clamp(44px,7.4vw,124px)]" data-chars>
                <span className="sr-only">Let’s talk</span>
                <span aria-hidden="true">{["Let’s", 'talk'].map((w) => <span key={w} className="block">{[...w].map((ch, i) => <span key={i} className="ch">{ch}</span>)}</span>)}</span>
              </h2>
              <p className="mt-7 max-w-[46ch] text-xl leading-snug">{site.contactNote}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a className="pill max-w-full !whitespace-normal break-all !px-3.5 text-[15px] font-bold sm:text-[17px]" href={`mailto:${site.email}`}><Icon name="mail" /> {site.email}</a>
                <a className="pill font-bold" href={site.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <Icon name="arrow" size={16} /></a>
                <a className="pill font-bold" href={site.links.github} target="_blank" rel="noopener noreferrer"><Icon name="github" /> GitHub</a>
                {site.resumeUrl && <a className="pill bg-5 font-bold" href={site.resumeUrl} download>Download resume</a>}
              </div>
            </div>
            <form onSubmit={submit} className="box grid min-w-0 gap-4 p-5 text-ink sm:p-8" style={{ borderColor: 'var(--black)', boxShadow: '7px 8px 0 var(--black)' }}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="font-bold">Name<input className="field mt-1.5 font-normal" name="name" required maxLength={100} autoComplete="name" /></label>
                <label className="font-bold">Email<input className="field mt-1.5 font-normal" name="email" type="email" required maxLength={200} autoComplete="email" /></label>
              </div>
              <label className="font-bold">Subject<input className="field mt-1.5 font-normal" name="subject" required maxLength={150} /></label>
              <label className="font-bold">Message<textarea className="field mt-1.5 min-h-[140px] font-normal" name="message" required maxLength={4000} /></label>
              <label className="sr-only" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
              <button className="pill big bg-4" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
              <div role="status">
                {status === 'sent' && <p className="font-semibold">Sent. Thank you, I’ll get back to you by email.</p>}
                {status === 'error' && <p className="font-semibold">{error}</p>}
                {status === 'mailto' && <p className="font-semibold">The form couldn’t send your message. <a className="underline underline-offset-4" href={mailto}>Open it in your mail app</a> instead; everything you wrote is filled in.</p>}
              </div>
            </form>
          </div>
        </div>
        <footer className="mono mt-10 flex flex-wrap justify-between gap-4 text-mute"><span>© {new Date().getFullYear()} {site.name}</span><span>Next.js, WebGPU and too many thick borders</span><a href="#home" className="underline underline-offset-4">Back to top</a></footer>
      </div>
    </section>
  );
}
