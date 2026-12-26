import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CTA({
  heading = 'Ready to Grow Your Business Online?',
  description = "Let's discuss how the right digital solutions can support your business goals.",
  ctaLabel = "Let's Talk About Your Project",
  to = '/contact',
}) {
  return (
    <section className="cta-band">
      <div className="container cta-inner">
        <div>
          <h2>{heading}</h2>
          <p>{description}</p>
        </div>
        <Link className="btn btn-light" to={to}>
          {ctaLabel} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
