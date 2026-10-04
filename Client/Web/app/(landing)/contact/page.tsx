import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { Reveal } from '@/components/Reveal';
import { LinkedInIcon, XIcon } from '@/components/icons';
import { PageHero, muted } from '@/components/ui';
import { EMAIL } from '@/lib/contacts';
import { getSocialLinks } from '@/_lib/Server/socialLinks';

export const metadata: Metadata = { title: 'Contact' };

const label = {
  display: 'block', fontSize: 12, letterSpacing: '.08em', textTransform: 'uppercase' as const,
  fontWeight: 600, color: muted(0.6), marginBottom: 6,
};

export default async function ContactPage() {
  const social = await getSocialLinks();

  return (
    <div className="container">
      <PageHero eyebrow="Contact" title="Let's talk about what you're building." />

      <Reveal className="split split-4-6" style={{ padding: '0 0 88px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div>
            <span style={label}>Email</span>
            <a href={`mailto:${EMAIL}`} style={{ fontSize: 16 }}>{EMAIL}</a>
          </div>
          <div>
            <span style={label}>Phone</span>
            <a href="tel:+254701045186" style={{ fontSize: 16 }}>+254 701 045 186</a>
            <span style={{ display: 'block', fontSize: 12, color: muted(0.55), marginTop: 2 }}>Austine Igunza, CEO</span>
          </div>
          <div>
            <span style={label}>Office</span>
            <span style={{ fontSize: 16, lineHeight: 1.5 }}>Nairobi 00100<br />Nairobi West, Madaraka Area</span>
          </div>
          {(social.linkedin || social.x) && (
            <div>
              <span style={label}>Elsewhere</span>
              <div style={{ display: 'flex', gap: 14 }}>
                {social.linkedin && (
                  <a href={social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="link-accent" style={{ display: 'inline-flex', padding: 6 }}><LinkedInIcon /></a>
                )}
                {social.x && (
                  <a href={social.x} target="_blank" rel="noopener noreferrer" aria-label="X" className="link-accent" style={{ display: 'inline-flex', padding: 6 }}><XIcon /></a>
                )}
              </div>
            </div>
          )}
        </div>
        <ContactForm />
      </Reveal>
    </div>
  );
}
