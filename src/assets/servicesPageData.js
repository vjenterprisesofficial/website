import {
  Building2,
  Cpu,
  GraduationCap,
  HeartPulse,
  Rocket,
  ShoppingBag,
  Target,
  Truck,
  Trophy,
  Users,
  Wallet,
} from "lucide-react";

export const serviceHeroStats = [
  { value: "6", label: "Integrated service lines" },
  { value: "12h", label: "First response SLA" },
  { value: "90+", label: "Lighthouse speed target" },
  { value: "100%", label: "Responsive delivery" },
];

export const workStripSamples = [
  {
    title: "SaaS Growth Platform",
    category: "Web Design & UI/UX",
    image: "/portfolio/saas-landing.png",
    metric: "3.2x Conversion Lift",
  },
  {
    title: "Nunchaku Association of India",
    category: "National Portal & Social",
    image: "/portfolio/nunchaku-india.png",
    metric: "Pan-India Reach",
  },
  {
    title: "Karate Bharat Registry",
    category: "Custom Web Application",
    image: "/portfolio/karate-bharat.png",
    metric: "Automated Registries",
  },
  {
    title: "Swami Connector India",
    category: "B2B Catalog & Consulting",
    image: "/portfolio/swami-connector.png",
    metric: "B2B Lead Ready",
  },
  {
    title: "Sincere Advisors",
    category: "Meta Ads & Lead Funnel",
    image: "/portfolio/sincere-advisors.png",
    metric: "Lower Cost / Lead",
  },
  {
    title: "Admin Operations Suite",
    category: "Workflow Dashboard",
    image: "/portfolio/admin-workflow.png",
    metric: "Unified Operations",
  },
  {
    title: "Search & GEO Accelerator",
    category: "SEO & AI Search",
    image: "/portfolio/seo-growth.png",
    metric: "Organic Pipeline",
  },
  {
    title: "Brand Identity Refresh",
    category: "Branding & Design System",
    image: "/portfolio/brand-refresh.png",
    metric: "Cohesive Brand Kit",
  },
];

export const trustedBrands = [
  {
    name: "Nunchaku Association of India",
    sector: "National Sports Body",
    initials: "NA",
    work: "Official Website & Social",
  },
  {
    name: "Karate Bharat",
    sector: "National Sports Portal",
    initials: "KB",
    work: "Athlete & Event Registry",
  },
  {
    name: "Swami Connector India",
    sector: "Automotive & Electrical B2B",
    initials: "SC",
    work: "Product Catalog & Consulting",
  },
  {
    name: "Sincere Advisors",
    sector: "Wealth Management",
    initials: "SA",
    work: "Meta Ads & Lead Funnel",
  },
  {
    name: "Nunchaku Haryana",
    sector: "Regional Sports Body",
    initials: "NH",
    work: "Tournament Portal",
  },
  {
    name: "OM Group",
    sector: "Corporate & Enterprise",
    initials: "OG",
    work: "Digital Operations",
  },
  {
    name: "OM Public School",
    sector: "Education Institution",
    initials: "OP",
    work: "Institutional Web Platform",
  },
  {
    name: "Dhruv Khandesh Masale",
    sector: "Consumer & Retail",
    initials: "DK",
    work: "Brand & Digital Scale",
  },
];

export const serviceLines = [
  {
    index: "01",
    id: "web-engineering",
    serviceValue: "Website Development",
    title: "Website & Web Application Development",
    description:
      "Fast, conversion-focused websites, custom WordPress platforms, and bespoke React web applications built around how your buyers decide and how your team operates.",
    capabilities: [
      "Custom React & Vite Websites",
      "WordPress & WooCommerce",
      "Custom Web Portals & Dashboards",
      "API & CRM Integrations",
      "Core Web Vitals Optimization",
      "Landing Page Systems",
    ],
    ctaLabel: "Explore web development",
    detailPath: "/services/website-development",
    image: "/portfolio/saas-landing.png",
    imageAlt: "Custom high-converting website and SaaS interface built by VJ Enterprises",
    badgeLabel: "Performance First",
    badgeValue: "95+ Core Web Vitals",
  },
  {
    index: "02",
    id: "seo-growth",
    serviceValue: "SEO Services",
    title: "SEO, Local Search & AI Visibility",
    description:
      "Technical search foundations, structured schema, intent-led content, and Generative Engine Optimization (GEO) judged by qualified inbound enquiries—not vanity impressions.",
    capabilities: [
      "Technical SEO Audits",
      "On-Page & Schema Markup",
      "Local & National SEO",
      "AI Search & GEO Readiness",
      "Keyword & Competitor Mapping",
      "Search Console Attribution",
    ],
    ctaLabel: "Explore SEO services",
    image: "/portfolio/seo-growth.png",
    imageAlt: "SEO analytics and organic traffic growth reporting preview",
    badgeLabel: "Search & GEO",
    badgeValue: "Intent-Led Organic",
  },
  {
    index: "03",
    id: "paid-media",
    serviceValue: "Google Ads",
    title: "Paid Acquisition: Google & Meta Ads",
    description:
      "Full-funnel search, display, and Facebook/Instagram campaigns paired with dedicated landing pages and server-side conversion tracking so every rupee is accountable.",
    capabilities: [
      "Google Search & Display Ads",
      "Meta Ads (FB & Instagram)",
      "Meta Pixel & CAPI Tracking",
      "A/B Creative Testing",
      "Lead Funnel Architecture",
      "ROAS & CPL Reporting",
    ],
    ctaLabel: "Explore paid ads",
    image: "/portfolio/meta-ads.png",
    imageAlt: "Google Ads and Meta Ads performance campaign creative and metrics",
    badgeLabel: "Paid Media",
    badgeValue: "Tracked Lead Funnels",
  },
  {
    index: "04",
    id: "social-video",
    serviceValue: "Social Media Marketing",
    title: "Social Media & Video Production",
    description:
      "Scroll-stopping reels, ad creatives, product explainers, and consistent monthly social calendars engineered to turn attention into brand authority and warm leads.",
    capabilities: [
      "Reels & Short-Form Editing",
      "Motion Graphics & Promos",
      "Monthly Content Calendars",
      "Hook-First Ad Creatives",
      "Community Management",
      "Multi-Platform Formatting",
    ],
    ctaLabel: "Explore social & video",
    image: "/portfolio/video-kit.png",
    imageAlt: "Short-form video editing and social campaign production kit",
    badgeLabel: "Creative Studio",
    badgeValue: "Hook-First Storytelling",
  },
  {
    index: "05",
    id: "brand-uiux",
    serviceValue: "Branding and Design",
    title: "Branding, UI/UX & Design Systems",
    description:
      "Clear visual identities, interactive Figma prototypes, reusable component systems, and marketing collateral designed so users navigate effortlessly without friction.",
    capabilities: [
      "UI/UX Product Design",
      "Brand Identity & Guidelines",
      "Design Systems & UI Kits",
      "SaaS & Admin Dashboards",
      "Pitch Decks & Brochures",
      "Conversion UX Audits",
    ],
    ctaLabel: "Explore branding & UI/UX",
    image: "/portfolio/brand-refresh.png",
    imageAlt: "Modern brand identity and UI/UX design system components",
    badgeLabel: "Design Clarity",
    badgeValue: "Systemized Brand UI",
  },
  {
    index: "06",
    id: "technical-consulting",
    serviceValue: "Technical Consulting",
    title: "Technical Consulting & Digital Systems",
    description:
      "Practical architecture reviews, stack selection, workflow automation, and delivery leadership for growing companies replacing fragmented tools with unified digital systems.",
    capabilities: [
      "Architecture & Stack Audits",
      "Workflow Automation",
      "Registry & Portal Planning",
      "Vendor & Tool Selection",
      "Analytics & Tag Governance",
      "Post-Launch Support Plans",
    ],
    ctaLabel: "Explore technical consulting",
    image: "/portfolio/admin-workflow.png",
    imageAlt: "Operational workflow and technical systems architecture dashboard",
    badgeLabel: "Advisory",
    badgeValue: "Roadmap to Scale",
  },
];

export const timelineSteps = [
  {
    figure: "12",
    unit: "hours",
    when: "Within 12 hours of your message",
    index: "01",
    title: "Talk to our team",
    description:
      "Share your website, software, or marketing goal. We respond fast and schedule a focused 30-minute discovery call with the specialists who will actually deliver the work.",
    outputs: ["Confidentiality & NDA ready", "30-minute discovery call"],
  },
  {
    figure: "48",
    unit: "hours",
    when: "Within 48 hours of the call",
    index: "02",
    title: "Receive your scope",
    description:
      "You receive a clear written scope, milestone timeline, and transparent fixed or monthly pricing—no vague estimates or hidden deliverables.",
    outputs: ["Written scope document", "Clear timeline & pricing"],
  },
  {
    figure: "Day 1",
    unit: "kickoff",
    when: "From sign-off",
    index: "03",
    title: "Start delivery",
    description:
      "We ship in weekly visible stages—staging previews, campaign tests, and measurable check-ins—and stay alongside you for optimization after launch.",
    outputs: ["Staged weekly previews", "Post-launch optimization"],
  },
];

export const engagementModels = [
  {
    index: "01",
    icon: Rocket,
    title: "Fixed-Scope Project",
    servicePreset: "Website Development",
    summary:
      "We design, build, and launch a defined website, web portal, or brand identity to an agreed scope, timeline, and budget.",
    bestFor: "Best for launches, redesigns, portals, and brand refreshes with a clear finish line.",
    bullets: [
      "Milestone-based delivery & staging links",
      "Agreed scope & transparent fixed pricing",
      "Full source code & asset ownership",
    ],
  },
  {
    index: "02",
    icon: Target,
    title: "Monthly Growth Plan",
    servicePreset: "Digital Marketing",
    summary:
      "We run SEO, Google Ads, Meta Ads, social media, and video production month-to-month—focused on qualified leads in ad accounts you own.",
    bestFor: "Best for businesses ready to turn search and social into a predictable lead pipeline.",
    bullets: [
      "Full ad account & analytics ownership",
      "Weekly creative testing & optimization",
      "Clear CPL, traffic & enquiry reporting",
    ],
  },
  {
    index: "03",
    icon: Users,
    title: "Dedicated Retainer & Consulting",
    servicePreset: "Technical Consulting",
    summary:
      "Ongoing engineering, UI/UX updates, technical consulting, and priority maintenance embedded directly alongside your internal team.",
    bestFor: "Best for evolving platforms, multi-channel operations, and continuous product iteration.",
    bullets: [
      "Direct Slack/WhatsApp access to builders",
      "Priority sprints & technical advisory",
      "Continuous security, speed & UX upgrades",
    ],
  },
];

export const industrySectors = [
  {
    name: "Sports & Associations",
    detail: "Member registries, tournament portals & national reach",
    icon: Trophy,
  },
  {
    name: "Manufacturing & B2B",
    detail: "Product catalogs, distributor portals & B2B lead SEO",
    icon: Building2,
  },
  {
    name: "Financial & Advisory",
    detail: "High-trust funnels, Meta Ads & compliant lead capture",
    icon: Wallet,
  },
  {
    name: "Education & Training",
    detail: "Student admissions, cohort pages & enrollment campaigns",
    icon: GraduationCap,
  },
  {
    name: "E-Commerce & Retail",
    detail: "WooCommerce stores, checkout speed & ROAS campaigns",
    icon: ShoppingBag,
  },
  {
    name: "Healthcare & Wellness",
    detail: "Local SEO, appointment funnels & accessible interfaces",
    icon: HeartPulse,
  },
  {
    name: "Logistics & Operations",
    detail: "Custom admin workflows, tracking views & automation",
    icon: Truck,
  },
  {
    name: "Startups & SaaS",
    detail: "MVP interfaces, conversion landing pages & growth loops",
    icon: Cpu,
  },
];

export const serviceFaqs = [
  {
    question: "What services does VJ Enterprises Digital Solutions offer?",
    answer:
      "We operate across six integrated service lines: Website & Web Application Development, SEO & AI Search Visibility, Paid Media (Google Ads & Meta Ads), Social Media & Video Production, Branding & UI/UX Design, and Technical Consulting. You can start with one focused service or combine them under one roof.",
  },
  {
    question: "Can one team design, build, and market our product together?",
    answer:
      "Yes—and that is our biggest advantage. Because our web developers, UI/UX designers, and performance marketers sit on the same team, your landing pages, conversion tracking (Meta CAPI, GA4, GTM), and ad creatives are aligned from day one with zero handoff friction.",
  },
  {
    question: "How quickly can we get a proposal and start?",
    answer:
      "We reply to every enquiry within 12 hours to set up a 30-minute scoping call. Within 48 hours of that call, you receive a written scope, timeline, and transparent quote. Once approved, kickoff starts immediately.",
  },
  {
    question: "Do you publish fixed pricing packages?",
    answer:
      "Rather than forcing every business into generic tiers, we scope your exact requirements first and give you a clear fixed-project quote or monthly retainer plan. That way you only pay for what moves your business forward.",
  },
  {
    question: "Do we keep full ownership of our website, code, and ad accounts?",
    answer:
      "Always 100%. Your domain, hosting, source code, WordPress/React repositories, Google Ads, Meta Business Manager, and Analytics accounts remain completely under your ownership.",
  },
  {
    question: "What kind of post-launch support do you provide?",
    answer:
      "Every project includes launch stabilization and documentation, plus optional ongoing support retainers for performance monitoring, feature enhancements, security updates, and monthly marketing optimization.",
  },
];
