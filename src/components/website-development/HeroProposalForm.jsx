'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { submitContactForm } from '../../api/contactService.js';

/**
 * Inline hero proposal form for /services/website-development.
 * Reuses the existing submitContactForm API — no new backend created.
 */
export default function HeroProposalForm({ selectedServicePreset = '' }) {
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedServicePreset) {
      setMessage((prev) =>
        prev.trim().length > 0
          ? prev
          : `Interested in ${selectedServicePreset}. `
      );
    }
  }, [selectedServicePreset]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (websiteTrap) {
      setSubmitted(true);
      return;
    }

    setLoading(true);
    setError('');

    const combinedMessage = companyName.trim()
      ? `${message.trim()}\n\n[Company: ${companyName.trim()}]`
      : message.trim();

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      service: selectedServicePreset || 'Website Development',
      message: combinedMessage,
      formType: 'website_development_proposal',
      submittedAt: new Date().toISOString(),
    };

    const result = await submitContactForm(payload);

    if (result.success) {
      setSubmitted(true);
      setName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } else {
      setError(result.error || 'Unable to send your request. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div id="wd-proposal-form" className="wd-hero-form-card wd-anim-4">
      {submitted ? (
        <div className="wd-form-success" role="status" aria-live="polite">
          <div className="wd-form-success-icon" aria-hidden="true">
            <CheckCircle2 size={36} />
          </div>
          <h3>Proposal Request Received</h3>
          <p>
            Thank you for reaching out to VJ Enterprises Digital Solutions. Our team will review your project details and get back to you with next steps.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSubmitted(false)}
          >
            Submit Another Enquiry
          </button>
        </div>
      ) : (
        <>
          <div className="wd-hero-form-head">
            <p className="wd-form-pre">Request a Free Proposal</p>
            <h2>Start Your Project</h2>
          </div>

          <form className="wd-hero-form" onSubmit={handleSubmit}>
            <div className="wd-hp" aria-hidden="true">
              <label htmlFor="wd-website-trap">Website</label>
              <input
                id="wd-website-trap"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
              />
            </div>

            {error && (
              <div className="wd-form-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="wd-field">
              <label htmlFor="wd-name" className="sr-only">
                Full Name
              </label>
              <input
                id="wd-name"
                type="text"
                name="name"
                required
                autoComplete="name"
                placeholder="Your Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="wd-field">
              <label htmlFor="wd-company" className="sr-only">
                Company Name
              </label>
              <input
                id="wd-company"
                type="text"
                name="company"
                autoComplete="organization"
                placeholder="Company / Business Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            <div className="wd-field-row">
              <div className="wd-field">
                <label htmlFor="wd-email" className="sr-only">
                  Email Address
                </label>
                <input
                  id="wd-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="wd-field">
                <label htmlFor="wd-phone" className="sr-only">
                  Phone Number
                </label>
                <input
                  id="wd-phone"
                  type="tel"
                  name="phone"
                  required
                  autoComplete="tel"
                  placeholder="Phone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="wd-field">
              <label htmlFor="wd-message" className="sr-only">
                Tell us about your project
              </label>
              <textarea
                id="wd-message"
                name="message"
                rows={3}
                required
                placeholder="Tell us about your website goals & requirements *"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary wd-hero-form-submit"
              disabled={loading}
            >
              {loading ? 'Sending Request...' : 'Request A Proposal'}
              {!loading && <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
