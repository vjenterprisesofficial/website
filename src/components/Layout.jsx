import { Suspense, lazy, useState } from 'react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import FloatingActions from './FloatingActions.jsx';

const ProposalModal = lazy(() => import('./ProposalModal.jsx'));

export default function Layout({ children }) {
  const [isProposalOpen, setIsProposalOpen] = useState(false);

  return (
    <>
      <Navbar onGetProposalClick={() => setIsProposalOpen(true)} />
      <main id="main-content">{children}</main>
      <Footer />
      <FloatingActions />

      {isProposalOpen && (
        <Suspense fallback={null}>
          <ProposalModal
            isOpen={isProposalOpen}
            onClose={() => setIsProposalOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}
