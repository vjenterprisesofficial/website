'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import FloatingActions from './FloatingActions.jsx';

const ProposalModal = dynamic(() => import('./ProposalModal.jsx'), {
  ssr: false,
});

export default function Layout({ children }) {
  const [isProposalOpen, setIsProposalOpen] = useState(false);

  return (
    <>
      <Navbar onGetProposalClick={() => setIsProposalOpen(true)} />
      <main id="main-content">{children}</main>
      <Footer />
      <FloatingActions />

      {isProposalOpen && (
        <ProposalModal
          isOpen={isProposalOpen}
          onClose={() => setIsProposalOpen(false)}
        />
      )}
    </>
  );
}
