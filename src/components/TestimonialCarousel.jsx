'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { testimonials } from '../assets/siteData.js';

export default function TestimonialCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = testimonials[index];

  const stars = useMemo(
    () => Array.from({ length: active.rating }, (_, itemIndex) => itemIndex),
    [active.rating]
  );

  useEffect(() => {
    if (paused) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % testimonials.length);
    }, 5500);
    return () => window.clearInterval(interval);
  }, [paused]);

  const move = (direction) => {
    setIndex((current) => (current + direction + testimonials.length) % testimonials.length);
  };

  return (
    <div
      className="testimonial-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <button
        className="icon-btn"
        type="button"
        onClick={() => move(-1)}
        aria-label="Previous testimonial"
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <article className="testimonial-slide" aria-live="off">
        <div
          className="stars"
          role="img"
          aria-label={`${active.rating} out of 5 stars`}
        >
          {stars.map((star) => (
            <Star key={star} size={18} fill="currentColor" aria-hidden="true" />
          ))}
        </div>
        <blockquote>{active.quote}</blockquote>
        <div>
          <strong>{active.name}</strong>
          <span>{active.role}</span>
        </div>
      </article>
      <button
        className="icon-btn"
        type="button"
        onClick={() => move(1)}
        aria-label="Next testimonial"
      >
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
