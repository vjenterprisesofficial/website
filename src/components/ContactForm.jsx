'use client';

import { useId, useRef, useState } from 'react';
import { services } from '../assets/siteData.js';
import { submitContactForm } from '../api/contactService.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactForm({ compact = false }) {
  const uid = useId();
  const mountedAtRef = useRef(Date.now());
  const [loading, setLoading] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [responseType, setResponseType] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validateFields = (values) => {
    const errors = {};
    if (values.name.length < 2) {
      errors.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_PATTERN.test(values.email)) {
      errors.email = 'Please enter a valid email address.';
    }
    const digitsOnly = values.phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      errors.phone = 'Please enter a valid phone number (at least 10 digits).';
    }
    if (!values.service) {
      errors.service = 'Please select a service.';
    }
    if (values.message.length < 10) {
      errors.message = 'Please share a brief message (at least 10 characters).';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    // Honeypot & minimum interaction timing check for automated spam protection
    const honeypotValue = form.company_website?.value?.trim();
    const elapsedMs = Date.now() - mountedAtRef.current;
    if (honeypotValue || elapsedMs < 1500) {
      setResponseType('success');
      setResponseMessage('Thank you! Your enquiry has been received.');
      form.reset();
      return;
    }

    const formData = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      service: form.service.value,
      message: form.message.value.trim(),
    };

    const errors = validateFields(formData);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setResponseType('error');
      setResponseMessage('Please review the highlighted fields before submitting.');
      const firstInvalid = Object.keys(errors)[0];
      form.elements[firstInvalid]?.focus();
      return;
    }

    setLoading(true);
    setResponseMessage('');
    setResponseType('');

    const result = await submitContactForm(formData);

    if (result.success) {
      setResponseType('success');
      setResponseMessage(
        'Thank you! Your enquiry has been submitted successfully. Our team will contact you shortly.'
      );
      setFieldErrors({});
      form.reset();
    } else {
      setResponseType('error');
      setResponseMessage(result.error || 'Unable to submit enquiry. Please try again.');
    }

    setLoading(false);
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <form
      id="gtm-lead-form"
      className={`contact-form ${compact ? 'compact' : ''}`}
      onSubmit={handleSubmit}
      noValidate
    >
      {/* Off-screen honeypot field for automated bot filtering */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor={`${uid}-website`}>Leave this field empty</label>
        <input
          id={`${uid}-website`}
          type="text"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <label htmlFor={`${uid}-name`}>
        Full Name
        <input
          id={`${uid}-name`}
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Your full name"
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? `${uid}-name-err` : undefined}
          onChange={() => clearFieldError('name')}
          required
        />
        {fieldErrors.name && (
          <span id={`${uid}-name-err`} className="field-error" role="alert">
            {fieldErrors.name}
          </span>
        )}
      </label>

      <label htmlFor={`${uid}-email`}>
        Email Address
        <input
          id={`${uid}-email`}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? `${uid}-email-err` : undefined}
          onChange={() => clearFieldError('email')}
          required
        />
        {fieldErrors.email && (
          <span id={`${uid}-email-err`} className="field-error" role="alert">
            {fieldErrors.email}
          </span>
        )}
      </label>

      <label htmlFor={`${uid}-phone`}>
        Phone Number
        <input
          id={`${uid}-phone`}
          type="tel"
          name="phone"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          aria-invalid={Boolean(fieldErrors.phone)}
          aria-describedby={fieldErrors.phone ? `${uid}-phone-err` : undefined}
          onChange={() => clearFieldError('phone')}
          required
        />
        {fieldErrors.phone && (
          <span id={`${uid}-phone-err`} className="field-error" role="alert">
            {fieldErrors.phone}
          </span>
        )}
      </label>

      <label htmlFor={`${uid}-service`}>
        Service Required
        <select
          id={`${uid}-service`}
          name="service"
          defaultValue=""
          aria-invalid={Boolean(fieldErrors.service)}
          aria-describedby={fieldErrors.service ? `${uid}-service-err` : undefined}
          onChange={() => clearFieldError('service')}
          required
        >
          <option value="" disabled>
            Select a service
          </option>
          {services.map((service) => (
            <option key={service.slug} value={service.title}>
              {service.title}
            </option>
          ))}
        </select>
        {fieldErrors.service && (
          <span id={`${uid}-service-err`} className="field-error" role="alert">
            {fieldErrors.service}
          </span>
        )}
      </label>

      <label htmlFor={`${uid}-message`} className="full">
        Project Details
        <textarea
          id={`${uid}-message`}
          name="message"
          rows="4"
          placeholder="Tell us about your website, marketing goals, and timeline."
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? `${uid}-message-err` : undefined}
          onChange={() => clearFieldError('message')}
          required
        />
        {fieldErrors.message && (
          <span id={`${uid}-message-err`} className="field-error" role="alert">
            {fieldErrors.message}
          </span>
        )}
      </label>

      <button
        type="submit"
        className="btn btn-primary full"
        disabled={loading}
      >
        {loading ? 'Sending Enquiry...' : 'Send Enquiry'}
      </button>

      {responseMessage && (
        <div
          className={`form-status-box full ${responseType === 'success' ? 'is-success' : 'is-error'}`}
          role={responseType === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {responseMessage}
        </div>
      )}
    </form>
  );
}
