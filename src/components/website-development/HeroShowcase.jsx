import { Globe2, Lock, Smartphone } from 'lucide-react';

const baseUrl = import.meta.env.BASE_URL;

/**
 * Original layered desktop browser + mobile preview composition
 * showcasing approved VJ Enterprises Digital Solutions website assets.
 */
export default function HeroShowcase() {
  return (
    <div className="wd-mockup-stage wd-anim-4">
      <div className="wd-browser-frame">
        <div className="wd-browser-chrome" aria-hidden="true">
          <div className="wd-browser-dots">
            <span />
            <span />
            <span />
          </div>
          <div className="wd-browser-url">
            <Lock size={11} />
            <span>vjenterprisesdigitalsolutions.com</span>
          </div>
          <Globe2 size={14} />
        </div>

        <div className="wd-browser-viewport">
          <picture>
            <source type="image/webp" srcSet={`${baseUrl}portfolio/swami-connector-640.webp`} />
            <img
              src={`${baseUrl}portfolio/swami-connector.png`}
              alt="Desktop business website preview developed by VJ Enterprises Digital Solutions for Swami Connector"
              width="640"
              height="400"
              decoding="async"
              fetchPriority="high"
            />
          </picture>
        </div>

        <div className="wd-browser-footer">
          <div>
            <strong>Desktop &amp; Mobile Ready</strong>
          </div>
          <span className="wd-browser-pill">Responsive Build</span>
        </div>
      </div>

      <div className="wd-phone-frame" aria-hidden="true">
        <div className="wd-phone-notch" />
        <div className="wd-phone-screen">
          <picture>
            <source type="image/webp" srcSet={`${baseUrl}portfolio/karate-bharat-640.webp`} />
            <img
              src={`${baseUrl}portfolio/karate-bharat.png`}
              alt=""
              width="240"
              height="180"
              decoding="async"
            />
          </picture>
          <div className="wd-phone-caption">
            <span>Mobile View</span>
            <strong>Karate Bharat Portal</strong>
          </div>
        </div>
      </div>

      <div className="wd-float-card">
        <div className="wd-float-icon" aria-hidden="true">
          <Smartphone size={18} />
        </div>
        <div>
          <strong>Cross-Device Experience</strong>
          <span>Structured for desktop, tablet &amp; mobile</span>
        </div>
      </div>
    </div>
  );
}
