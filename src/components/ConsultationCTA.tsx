import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function ConsultationCTA() {
  return (
    <section
      className="overflow-hidden rounded-2xl border border-[#e4422d]/25 bg-gradient-to-br from-[#26221e] via-[#342a22] to-[#4a2018] p-6 text-white shadow-lg sm:p-8"
      aria-labelledby="seo-cta-heading"
    >
      <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7bf45]/20 px-3 py-1 text-xs font-semibold text-[#f7bf45]">
            <Sparkles size={13} aria-hidden="true" />
            Expert SEO Support
          </span>
          <h2 id="seo-cta-heading" className="text-2xl font-extrabold tracking-tight text-white">
            Need Help Improving Your Website SEO?
          </h2>
          <p className="text-sm leading-relaxed text-amber-50/85">
            Our team at VJ Enterprises Digital Solutions can help you improve your website&apos;s SEO, performance, and digital presence.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e4422d] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#f7bf45] hover:text-[#26221e]"
          >
            <span>Get Free SEO Consultation</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            to="/services"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <span>Explore Our Services</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
