import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Services from './pages/Services.jsx';
import Portfolio from './pages/Portfolio.jsx';
import Career from './pages/Career.jsx';
import Contact from './pages/Contact.jsx';
import PrivacyPolicy from './pages/PrivacyPolicy.jsx';
import TermsConditions from './pages/TermsConditions.jsx';
import NotFound from './pages/NotFound.jsx';
import SummerInternship from './pages/SummerInternship.jsx';
import Blog from './pages/Blog.jsx';
import BlogPost from './pages/BlogPost.jsx';
import WhoisLookup from './pages/WhoisLookup.jsx';

const WebsiteDevelopment = lazy(() => import('./pages/WebsiteDevelopment.jsx'));

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route
          path="/services/website-development"
          element={
            <Suspense fallback={<div className="route-loader" aria-busy="true" />}>
              <WebsiteDevelopment />
            </Suspense>
          }
        />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/careers" element={<Career />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsConditions />} />
        <Route path="/summer-internship" element={<SummerInternship />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/tools/whois-lookup" element={<WhoisLookup />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
