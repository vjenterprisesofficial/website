import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

export default function ServiceCard({ service }) {
  const Icon = service.icon;
  const target = service.to || '/services';

  return (
    <article className="service-card">
      <div className="icon-wrap" aria-hidden="true">
        <Icon size={24} />
      </div>
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <ul className="benefit-list">
        {service.benefits.map((benefit) => (
          <li key={benefit}>
            <Check size={16} aria-hidden="true" />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>
      <Link className="text-link" to={target}>
        {service.cta}
        <span className="sr-only"> about {service.title}</span>
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </article>
  );
}
