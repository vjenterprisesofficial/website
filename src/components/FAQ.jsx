'use client';

import { useState } from 'react';
import SectionHeader from './SectionHeader.jsx';
import { faqs } from '../assets/siteData.js';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="section faq-section">
      <div className="container">
        <SectionHeader
          eyebrow="FAQ"
          title="Questions clients ask before we start"
          description="Straight answers about scope, launch, marketing, and lead capture."
          align="center"
        />
        <div className="faq-list">
          {faqs.map((item, idx) => (
            <details key={item.question} className="faq-item" open={openIndex === idx}>
              <summary
                onClick={(e) => {
                  e.preventDefault();
                  setOpenIndex((prev) => (prev === idx ? -1 : idx));
                }}
              >
                {item.question}
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
