import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Globe2,
  Info,
  Loader2,
  Lock,
  Mail,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import SEO from '../components/SEO.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import {
  WHOIS_CANONICAL_URL,
  WHOIS_EXCLUDED_FIELDS,
  WHOIS_FAQS,
  WHOIS_HOW_TO_STEPS,
  WHOIS_PUBLIC_FIELDS,
  WHOIS_SEO,
  WHOIS_USE_CASES,
  buildWhoisSchemas,
} from '../assets/whoisSeoData.js';
import { formatDisplayDate } from '../services/whois/domainUtils.js';
import { performWhoisLookup } from '../services/whois/whoisLookup.js';
import '../styles/whois.css';

function StatusIcon({ variant, size = 16 }) {
  if (variant === 'active') return <CheckCircle2 size={size} aria-hidden="true" />;
  if (variant === 'expiring') return <AlertTriangle size={size} aria-hidden="true" />;
  if (variant === 'expired') return <XCircle size={size} aria-hidden="true" />;
  return <Info size={size} aria-hidden="true" />;
}

export default function WhoisLookup() {
  const [query, setQuery] = useState('');
  const [validationError, setValidationError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const abortRef = useRef(null);
  const overviewRef = useRef(null);

  const seoSchema = useMemo(() => buildWhoisSchemas(), []);

  // Cancel any in-flight lookup on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setResult(null);

    try {
      const lookupResult = await performWhoisLookup(query, controller.signal);
      if (controller.signal.aborted) return;

      if (!lookupResult.ok) {
        setValidationError(lookupResult.validationError);
        setLoading(false);
        return;
      }

      setResult(lookupResult);
      setLoading(false);

      // Smoothly bring the Domain Overview section into view on lookup completion
      window.setTimeout(() => {
        overviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setValidationError('An unexpected error occurred while checking this domain. Please try again.');
      setLoading(false);
    }
  };

  const daysRemainingDisplay =
    typeof result?.status?.daysRemaining === 'number'
      ? result.status.daysRemaining < 0
        ? `Expired ${Math.abs(result.status.daysRemaining)} day${Math.abs(result.status.daysRemaining) === 1 ? '' : 's'} ago`
        : `${result.status.daysRemaining} day${result.status.daysRemaining === 1 ? '' : 's'}`
      : 'Not Available';

  const partialFailureNotices = [];
  if (result) {
    if (!result.rdap.available || !result.rdap.found) {
      partialFailureNotices.push(result.rdap.error || 'RDAP registration data is unavailable for this domain.');
    }
    if (result.dns.error) {
      partialFailureNotices.push(result.dns.error);
    }
    if (!result.ssl.available && result.ssl.error) {
      partialFailureNotices.push(result.ssl.error);
    }
  }

  return (
    <div className="whois-page">
      <SEO
        title={WHOIS_SEO.title}
        exactTitle
        description={WHOIS_SEO.description}
        canonicalUrl={WHOIS_CANONICAL_URL}
        path="/tools/whois-lookup/"
        image={WHOIS_SEO.image}
        imageAlt={WHOIS_SEO.imageAlt}
        keywords={WHOIS_SEO.keywords}
        schema={seoSchema}
      />

      {/* 1. Hero Section with Domain Search Box */}
      <section className="page-hero whois-hero">
        <div className="container whois-hero-inner">
          <nav className="whois-breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><Link to="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">WHOIS Lookup</li>
            </ol>
          </nav>
          <p className="eyebrow">Free Domain Information</p>
          <h1>WHOIS Lookup</h1>
          <p className="whois-hero-desc">
            Free domain information checker for .com, .in, and supported extensions. Instantly look up domain registrar,
            registration and expiry dates, days remaining, DNS &amp; SPF records, hosting network details, and live SSL
            certificate status via official ICANN/RDAP and public DNS services.
          </p>

          <form className="whois-search-form" onSubmit={handleSubmit} noValidate aria-label="Domain WHOIS lookup form">
            <label htmlFor="whois-domain-input" className="sr-only">
              Domain name
            </label>
            <div className="whois-input-group">
              <Search size={19} className="whois-input-icon" aria-hidden="true" />
              <input
                id="whois-domain-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (validationError) setValidationError('');
                }}
                placeholder="Enter a domain name (e.g., example.com or example.in)"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck="false"
                maxLength={253}
                disabled={loading}
              />
            </div>
            <button type="submit" className="btn btn-primary whois-submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={18} className="whois-spin" aria-hidden="true" />
                  Checking…
                </>
              ) : (
                <>
                  <Search size={18} aria-hidden="true" />
                  Lookup Domain
                </>
              )}
            </button>
          </form>

          {validationError && (
            <div className="whois-alert whois-alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="whois-hero-badges" aria-label="Data sources and privacy">
            <span><ShieldCheck size={14} aria-hidden="true" /> Official ICANN / IANA RDAP</span>
            <span><Globe2 size={14} aria-hidden="true" /> Google Public DNS</span>
            <span><Lock size={14} aria-hidden="true" /> No Private WHOIS Data Collected</span>
          </div>
        </div>
      </section>

      {/* 2. Domain Overview (shown only when loading or data is available) */}
      {(loading || result) && (
        <>
      <section className="section whois-section" id="domain-overview" ref={overviewRef} aria-live="polite">
        <div className="container">
          <SectionHeader
            eyebrow="Registration Summary"
            title="Domain Overview"
            description="Public registration metadata retrieved from the authoritative registry RDAP server and reconciled with live DNS checks."
          />

          {loading && (
            <div className="whois-loading-card" role="status">
              <Loader2 size={28} className="whois-spin" aria-hidden="true" />
              <div>
                <h3>Querying official domain sources…</h3>
                <p>Checking IANA/ICANN RDAP, Google Public DNS, IP/ASN network data, and live SSL status.</p>
              </div>
            </div>
          )}

          {!loading && result && (
            <div className="whois-results-stack">
              {result.isSubdomain && (
                <div className="whois-alert whois-alert-info">
                  <Info size={18} aria-hidden="true" />
                  <span>
                    RDAP registration data is queried for the registrable domain <strong>{result.registrableDomain}</strong>,
                    while DNS and SSL checks inspect <strong>{result.domain}</strong>.
                  </span>
                </div>
              )}

              {result.rdap.isRedacted && (
                <div className="whois-alert whois-alert-warning">
                  <ShieldAlert size={18} aria-hidden="true" />
                  <span>
                    Some fields in this registry response are redacted under registry privacy policies. Only publicly
                    disclosed technical information is shown.
                  </span>
                </div>
              )}

              {partialFailureNotices.length > 0 && (
                <div className="whois-alert whois-alert-warning">
                  <AlertTriangle size={18} aria-hidden="true" />
                  <div>
                    <strong>Partial results notice:</strong>
                    <ul className="whois-notice-list">
                      {partialFailureNotices.map((msg, idx) => (
                        <li key={idx}>{msg}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="whois-kpi-grid">
                <article className="whois-kpi-card">
                  <span className="whois-kpi-label"><Globe2 size={15} aria-hidden="true" /> Domain Name</span>
                  <strong className="whois-kpi-value whois-break">{result.rdap.domainName || result.domain}</strong>
                </article>

                <article className="whois-kpi-card">
                  <span className="whois-kpi-label"><Shield size={15} aria-hidden="true" /> Registrar</span>
                  <strong className="whois-kpi-value">
                    {result.rdap.registrar || 'Not Available'}
                  </strong>
                  {result.rdap.registrarIanaId && (
                    <span className="whois-kpi-sub">IANA ID: {result.rdap.registrarIanaId}</span>
                  )}
                </article>

                <article className="whois-kpi-card">
                  <span className="whois-kpi-label"><CalendarClock size={15} aria-hidden="true" /> Registration Date</span>
                  <strong className="whois-kpi-value">{formatDisplayDate(result.rdap.registrationDate)}</strong>
                </article>

                <article className="whois-kpi-card">
                  <span className="whois-kpi-label"><CalendarClock size={15} aria-hidden="true" /> Expiry Date</span>
                  <strong className="whois-kpi-value">{formatDisplayDate(result.rdap.expiryDate)}</strong>
                </article>

                <article className="whois-kpi-card">
                  <span className="whois-kpi-label"><Clock size={15} aria-hidden="true" /> Days Remaining</span>
                  <strong className="whois-kpi-value">{daysRemainingDisplay}</strong>
                  {typeof result.status.daysRemaining === 'number' && result.status.daysRemaining >= 0 && result.status.daysRemaining <= 30 && (
                    <span className="whois-kpi-sub whois-text-warning">Renewal recommended soon</span>
                  )}
                </article>

                <article className="whois-kpi-card">
                  <span className="whois-kpi-label"><ShieldCheck size={15} aria-hidden="true" /> Domain Status</span>
                  <div className="whois-status-wrap">
                    <span className={`whois-badge whois-badge-${result.status.variant}`}>
                      <StatusIcon variant={result.status.variant} size={14} />
                      {result.status.label}
                    </span>
                  </div>
                  {result.rdap.lastChangedDate && (
                    <span className="whois-kpi-sub">Updated: {formatDisplayDate(result.rdap.lastChangedDate)}</span>
                  )}
                </article>
              </div>

              {/* Detailed RDAP status codes & nameservers */}
              <div className="whois-detail-two-col">
                <article className="whois-panel-card">
                  <h3>Original Domain Status Codes (EPP / RDAP)</h3>
                  {result.rdap.rawStatuses.length > 0 ? (
                    <ul className="whois-chip-list">
                      {result.rdap.rawStatuses.map((code) => (
                        <li key={code} className="whois-code-chip">{code}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whois-muted">Not Available — registry did not publish EPP status codes.</p>
                  )}
                  {result.rdap.dnssecSigned !== null && (
                    <p className="whois-inline-meta">
                      DNSSEC Delegation Signed: <strong>{result.rdap.dnssecSigned ? 'Yes' : 'No'}</strong>
                    </p>
                  )}
                </article>

                <article className="whois-panel-card">
                  <h3>Authoritative Nameservers</h3>
                  {result.nameservers.length > 0 ? (
                    <ul className="whois-record-list">
                      {result.nameservers.map((ns) => (
                        <li key={ns} className="whois-mono">{ns}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whois-muted">Not Available</p>
                  )}
                </article>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. DNS and Hosting Information (shown only when loading or data is available) */}
      <section className="section alt whois-section" id="dns-hosting">
        <div className="container">
          <SectionHeader
            eyebrow="Technical Infrastructure"
            title="DNS and Hosting Information"
            description="Public DNS records via Google Public DNS (DoH), network/ASN provider attribution, and live SSL/TLS certificate status."
          />

          {loading && (
            <div className="whois-loading-card" role="status">
              <Loader2 size={24} className="whois-spin" aria-hidden="true" />
              <div>
                <h3>Fetching DNS records, hosting provider, and SSL status…</h3>
                <p>Each data source loads independently so partial information is preserved if one provider fails.</p>
              </div>
            </div>
          )}

          {result && !loading && (
            <div className="whois-results-stack">
              {/* Hosting & SSL Highlights */}
              <div className="whois-detail-two-col">
                <article className="whois-panel-card">
                  <div className="whois-card-title-row">
                    <Server size={19} aria-hidden="true" />
                    <h3>Hosting / Network Provider</h3>
                  </div>

                  <dl className="whois-dl">
                    <div>
                      <dt>Network / Provider</dt>
                      <dd>{result.hosting.provider || 'Not Available'}</dd>
                    </div>
                    <div>
                      <dt>Visible IP Address</dt>
                      <dd className="whois-mono">{result.hosting.ip || 'Not Available'}</dd>
                    </div>
                    <div>
                      <dt>ASN</dt>
                      <dd className="whois-mono">{result.hosting.asn || 'Not Available'}</dd>
                    </div>
                    <div>
                      <dt>Network Location</dt>
                      <dd>{result.hosting.location || 'Not Available'}</dd>
                    </div>
                    {result.hosting.rir && (
                      <div>
                        <dt>Regional Registry (RIR)</dt>
                        <dd>{result.hosting.rir}</dd>
                      </div>
                    )}
                  </dl>

                  {result.hosting.isProxyOrCdn && (
                    <div className="whois-alert whois-alert-warning whois-compact-alert">
                      <AlertTriangle size={16} aria-hidden="true" />
                      <span>
                        <strong>CDN / Proxy Detected ({result.hosting.cdnLabel}):</strong>{' '}
                        {result.hosting.cdnNote}
                      </span>
                    </div>
                  )}

                  {!result.hosting.isProxyOrCdn && result.hosting.cdnNote && (
                    <p className="whois-inline-meta">{result.hosting.cdnNote}</p>
                  )}

                  {result.hosting.error && (
                    <p className="whois-inline-note">{result.hosting.error}</p>
                  )}
                </article>

                <article className="whois-panel-card">
                  <div className="whois-card-title-row">
                    <Lock size={19} aria-hidden="true" />
                    <h3>SSL Certificate Details</h3>
                  </div>

                  <dl className="whois-dl">
                    <div>
                      <dt>SSL Availability / Status</dt>
                      <dd>
                        <span className={`whois-badge whois-badge-${result.ssl.variant}`}>
                          <StatusIcon variant={result.ssl.variant} size={13} />
                          {result.ssl.status}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt>Certificate Issuer</dt>
                      <dd>{result.ssl.issuer || 'Not Available'}</dd>
                    </div>
                    <div>
                      <dt>Valid From</dt>
                      <dd>{formatDisplayDate(result.ssl.validFrom)}</dd>
                    </div>
                    <div>
                      <dt>Valid Until</dt>
                      <dd>{formatDisplayDate(result.ssl.validTo)}</dd>
                    </div>
                    {result.ssl.protocol && (
                      <div>
                        <dt>TLS Protocol</dt>
                        <dd className="whois-mono">{result.ssl.protocol}</dd>
                      </div>
                    )}
                    {typeof result.ssl.daysUntilExpiry === 'number' && (
                      <div>
                        <dt>Certificate Days Left</dt>
                        <dd>
                          {result.ssl.daysUntilExpiry < 0
                            ? `Expired ${Math.abs(result.ssl.daysUntilExpiry)} days ago`
                            : `${result.ssl.daysUntilExpiry} days`}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {result.ssl.authorizationError && (
                    <div className="whois-alert whois-alert-error whois-compact-alert">
                      <XCircle size={16} aria-hidden="true" />
                      <span>Certificate verification error: {result.ssl.authorizationError}</span>
                    </div>
                  )}

                  {result.ssl.error && (
                    <p className="whois-inline-note">{result.ssl.error}</p>
                  )}

                  <p className="whois-inline-meta">
                    Note: Historical Certificate Transparency (CT) logs are never treated as proof of current SSL validity.
                  </p>
                </article>
              </div>

              {/* SPF Detection Card */}
              <article className="whois-panel-card">
                <div className="whois-card-title-row">
                  <Mail size={19} aria-hidden="true" />
                  <h3>SPF Information (Extracted from TXT Records)</h3>
                </div>
                {result.dns.spf.length > 0 ? (
                  <ul className="whois-record-list">
                    {result.dns.spf.map((spf, idx) => (
                      <li key={idx} className="whois-mono whois-wrap">{spf}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="whois-muted">
                    No SPF record (starting with <code>v=spf1</code>) was found in the domain’s TXT records.
                  </p>
                )}
              </article>

              {/* DNS Records Grid */}
              <div className="whois-dns-grid">
                <article className="whois-panel-card">
                  <h3>A Records (IPv4)</h3>
                  {result.dns.a.length > 0 ? (
                    <ul className="whois-record-list">
                      {result.dns.a.map((r, idx) => (
                        <li key={idx} className="whois-mono">
                          <span>{r.value}</span>
                          {r.ttl !== null && <small>TTL {r.ttl}s</small>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whois-muted">No A records found.</p>
                  )}
                </article>

                <article className="whois-panel-card">
                  <h3>AAAA Records (IPv6)</h3>
                  {result.dns.aaaa.length > 0 ? (
                    <ul className="whois-record-list">
                      {result.dns.aaaa.map((r, idx) => (
                        <li key={idx} className="whois-mono whois-wrap">
                          <span>{r.value}</span>
                          {r.ttl !== null && <small>TTL {r.ttl}s</small>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whois-muted">No AAAA records found.</p>
                  )}
                </article>

                <article className="whois-panel-card">
                  <h3>CNAME Records</h3>
                  {result.dns.cname.length > 0 ? (
                    <ul className="whois-record-list">
                      {result.dns.cname.map((r, idx) => (
                        <li key={idx} className="whois-mono whois-wrap">
                          <span>{r.value}</span>
                          {r.ttl !== null && <small>TTL {r.ttl}s</small>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whois-muted">No CNAME records found for this hostname.</p>
                  )}
                </article>

                <article className="whois-panel-card">
                  <h3>MX Records (Mail)</h3>
                  {result.dns.mx.length > 0 ? (
                    <ul className="whois-record-list">
                      {result.dns.mx.map((r, idx) => (
                        <li key={idx} className="whois-mono whois-wrap">
                          <span>
                            {r.priority !== null ? `[${r.priority}] ` : ''}
                            {r.value}
                          </span>
                          {r.ttl !== null && <small>TTL {r.ttl}s</small>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whois-muted">No MX records found.</p>
                  )}
                </article>

                <article className="whois-panel-card">
                  <h3>NS Records</h3>
                  {result.dns.ns.length > 0 ? (
                    <ul className="whois-record-list">
                      {result.dns.ns.map((r, idx) => (
                        <li key={idx} className="whois-mono whois-wrap">
                          <span>{r.value}</span>
                          {r.ttl !== null && <small>TTL {r.ttl}s</small>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whois-muted">No NS records found.</p>
                  )}
                </article>

                <article className="whois-panel-card whois-dns-span">
                  <h3>TXT Records</h3>
                  {result.dns.txt.length > 0 ? (
                    <ul className="whois-record-list">
                      {result.dns.txt.map((r, idx) => (
                        <li key={idx} className="whois-mono whois-wrap">
                          <span>{r.value}</span>
                          {r.ttl !== null && <small>TTL {r.ttl}s</small>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whois-muted">No TXT records found.</p>
                  )}
                </article>
              </div>
            </div>
          )}
        </div>
      </section>
        </>
      )}

      {/* 4. About WHOIS Lookup */}
      <section className="section whois-section" id="about-whois">
        <div className="container">
          <SectionHeader
            eyebrow="About This Tool"
            title="About WHOIS Lookup"
            description="Built for website owners, developers, and digital marketers who need accurate public domain diagnostics without clutter or privacy risks."
          />

          <div className="whois-about-grid">
            <article className="whois-panel-card">
              <h3>Official Standards, Real-Time Sources</h3>
              <p>
                Our WHOIS Lookup tool uses the official{' '}
                <a href="https://www.icann.org/rdap" target="_blank" rel="noreferrer" className="whois-ext-link">
                  ICANN RDAP protocol
                </a>{' '}
                via the{' '}
                <a href="https://data.iana.org/rdap/dns.json" target="_blank" rel="noreferrer" className="whois-ext-link">
                  IANA DNS Bootstrap Registry
                </a>
                ,{' '}
                <a href="https://developers.google.com/speed/public-dns/docs/doh" target="_blank" rel="noreferrer" className="whois-ext-link">
                  Google Public DNS (DoH)
                </a>
                , authorized public IP/ASN lookup services, and live TLS certificate inspection. Need help fixing DNS,
                SSL, or website performance issues? Explore our{' '}
                <Link to="/services" className="whois-ext-link">IT &amp; Technical Consulting Services</Link>, read our{' '}
                <Link to="/blog/why-business-needs-digital-presence-2027" className="whois-ext-link">digital presence guide</Link>{' '}
                and <Link to="/blog/top-it-trends-2027" className="whois-ext-link">2027 IT trends overview</Link>,
                or <Link to="/contact" className="whois-ext-link">contact our team</Link>.
              </p>
            </article>

            <article className="whois-panel-card whois-privacy-card">
              <h3><ShieldCheck size={18} aria-hidden="true" /> Privacy Notice &amp; Disclaimer</h3>
              <p>
                <strong>Public Data Only:</strong> This tool queries and displays publicly available technical domain registration,
                DNS, network, and SSL information only. It never collects or displays private WHOIS contact records, personal
                registrant details, or unnecessary visitor information, in alignment with applicable Indian privacy and data
                protection requirements including the <strong>Digital Personal Data Protection Act, 2023 (DPDP Act, 2023)</strong>{' '}
                and applicable rules and commencement notifications.
              </p>
              <p>
                <strong>Accuracy Disclaimer:</strong> Some domain details may be unavailable, delayed, redacted, or inaccurate
                due to registry policies, CORS restrictions, caching, or upstream data availability. Results are provided for
                informational purposes only and do <strong>not</strong> constitute a legal or domain-ownership verification service.
                Read our full <Link to="/privacy-policy" className="whois-ext-link">Privacy Policy</Link> and{' '}
                <Link to="/terms-and-conditions" className="whois-ext-link">Terms &amp; Conditions</Link>.
              </p>
            </article>
          </div>

          <div className="whois-use-cases-grid" aria-label="Common WHOIS lookup use cases">
            {WHOIS_USE_CASES.map((item) => (
              <article key={item.title} className="whois-use-case-card">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How to Use Our Tool */}
      <section className="section alt whois-section" id="how-to-use">
        <div className="container">
          <SectionHeader
            eyebrow="Step-by-Step Guide"
            title="How to Use Our Tool"
            description="Run a complete public domain, DNS, network, and SSL check in seconds."
            align="center"
          />

          <div className="whois-steps-grid">
            {WHOIS_HOW_TO_STEPS.map((item) => (
              <article key={item.step} className="whois-step-card">
                <span className="whois-step-num">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. What Information Appears in Search Results */}
      <section className="section whois-section" id="results-guide">
        <div className="container">
          <SectionHeader
            eyebrow="Transparency"
            title="What Information Appears in Search Results"
            description="We are transparent about the public technical signals we display and the private personal details we strictly exclude."
          />

          <div className="whois-detail-two-col">
            <article className="whois-panel-card whois-include-card">
              <h3>Publicly Available Technical Data Shown</h3>
              <ul className="whois-check-list">
                {WHOIS_PUBLIC_FIELDS.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="whois-panel-card whois-exclude-card">
              <h3>Strictly Excluded Data &amp; Practices</h3>
              <ul className="whois-check-list is-excluded">
                {WHOIS_EXCLUDED_FIELDS.map((item) => (
                  <li key={item}>
                    <XCircle size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions */}
      <section className="section alt faq-section" id="whois-faq">
        <div className="container">
          <SectionHeader
            eyebrow="FAQ"
            title="Frequently Asked Questions"
            description="Clear answers about RDAP, redacted WHOIS fields, DNS records, CDN proxies, SSL verification, and privacy."
            align="center"
          />

          <div className="faq-list">
            {WHOIS_FAQS.map((item, idx) => (
              <details key={item.question} className="faq-item" open={openFaqIndex === idx}>
                <summary
                  onClick={(e) => {
                    e.preventDefault();
                    setOpenFaqIndex((prev) => (prev === idx ? -1 : idx));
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
    </div>
  );
}
