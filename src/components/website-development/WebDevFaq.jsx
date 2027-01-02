'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

/**
 * Accessible hairline FAQ accordion for the Website Development Services page.
 */
export default function WebDevFaq({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!items.length) {
    return null;
  }

  return (
    <div className="wd-faq-list" data-wd-reveal="">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const buttonId = `wd-faq-btn-${idx}`;
        const panelId = `wd-faq-panel-${idx}`;

        return (
          <div key={item.question} className={`wd-faq-item ${isOpen ? 'is-open' : ''}`}>
            <button
              type="button"
              id={buttonId}
              className="wd-faq-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex((prev) => (prev === idx ? -1 : idx))}
            >
              <span className="wd-faq-q">
                <span className="wd-faq-num" aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item.question}</span>
              </span>
              <span className="wd-faq-icon" aria-hidden="true">
                {isOpen ? <Minus size={17} /> : <Plus size={17} />}
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="wd-faq-panel"
              aria-hidden={!isOpen}
            >
              <div className="wd-faq-panel-inner">
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
