import type { Metadata } from 'next';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import ContactForm from '@/components/ContactForm.jsx';
import SectionHeader from '@/components/SectionHeader.jsx';
import JsonLd from '@/components/JsonLd';
import { company } from '@/assets/siteData.js';
import { buildPageMetadata, getBreadcrumbSchema } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Us',
  description:
    'Contact VJ Enterprises Digital Solutions for websites, web applications, SEO, digital marketing, social media, ads, branding, video editing, and consulting.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ])}
      />
      <section className="page-hero">
        <div className="container narrow">
          <p className="eyebrow">Contact Us</p>
          <h1>Let us understand your goals and recommend the right digital next step.</h1>
          <p>Send an enquiry, call, email, or start a WhatsApp conversation.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <div>
            <SectionHeader title="Request a project discussion" />
            <ContactForm />
          </div>

          <aside className="contact-aside">
            <article>
              <Mail size={22} aria-hidden="true" />
              <h3>Email</h3>
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </article>
            <article>
              <Phone size={22} aria-hidden="true" />
              <h3>Phone</h3>
              <a href={`tel:${company.phone.replace(/\s/g, '')}`}>{company.phone}</a>
            </article>
            <article>
              <MapPin size={22} aria-hidden="true" />
              <h3>Address</h3>
              <p>{company.address}</p>
            </article>
            <a
              className="btn btn-primary"
              href={`https://wa.me/${company.whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} aria-hidden="true" /> WhatsApp Us
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}
