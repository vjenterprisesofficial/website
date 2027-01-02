import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Page Not Found',
  description:
    'The page you requested could not be found on the VJ Enterprises Digital Solutions website.',
  path: '/404',
  noIndex: true,
});

export default function NotFound() {
  return (
    <section className="page-hero not-found">
      <div className="container narrow">
        <p className="eyebrow">404 Page</p>
        <h1>This page is not available.</h1>
        <p>The link may have moved, or the page address may be incorrect.</p>
        <Link className="btn btn-primary" href="/">
          <ArrowLeft size={18} aria-hidden="true" /> Back to Home
        </Link>
      </div>
    </section>
  );
}
