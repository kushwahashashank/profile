export const CHAPTER_LINKS = [
  { label: "Home", fraction: 0 },
  { label: "About", fraction: 0.14 },
  { label: "Work", fraction: 0.315 },
  { label: "Craft", fraction: 0.69 },
  { label: "Experience", fraction: 0.84 },
  { label: "Contact", fraction: 1 },
] as const;

export function getActiveChapter(progress: number): number {
  if (progress < 0.08) return 0;
  if (progress < 0.24) return 1;
  if (progress < 0.62) return 2;
  if (progress < 0.76) return 3;
  if (progress < 0.91) return 4;
  return 5;
}

export function scrollToChapter(fraction: number) {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({
    top: Math.max(0, Math.round(fraction * maxScroll)),
    behavior: "smooth",
  });
}

export interface Project {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  description: string;
  impact: string;
  stack: string;
  tags: string[];
  highlights: string[];
  liveUrl: string;
  repoUrl: string;
}

export interface CapabilityItem {
  index: string;
  title: string;
  summary: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  summary: string;
}

export const SOCIAL_LINKS = [
  {
    id: "github",
    label: "GitHub Profile",
    href: "https://github.com/kushwahashashank/",
  },
  {
    id: "linkedin",
    label: "Connect on LinkedIn",
    href: "https://www.linkedin.com/in/kushwahashashank/",
  },
  {
    id: "clist",
    label: "Competitive Programming Profile",
    href: "https://clist.by/coder/kushwahashashank/",
  },
  {
    id: "instagram",
    label: "Follow on Instagram",
    href: "https://www.instagram.com/_kushwaha_shashank_/",
  },
] as const;

export const PORTFOLIO_PROFILE = {
  name: "Abhishek Kushwaha",
  initials: "AK",
  email: "iiitu20104@gmail.com",
  homeTextOne: {
    lines: [
      ["Hi,", "I’m", "Abhishek", "Kushwaha"],
      ["turning", "complex", "ideas", "into"],
      ["clean", "code", "and", "living", "interfaces."],
      ["Scroll", "to", "part", "the", "pages."],
    ],
    hint: "scroll down",
  },
  homeTextTwo: {
    lines: [
      ["Software", "developer,", "designer,"],
      ["and", "pencil", "artist", "building"],
      ["scalable,", "intuitive", "systems"],
      ["where", "technology", "meets", "art."],
    ],
    subline:
      "Focused on resilient architecture and thoughtful interface design, I bring the discipline and attention to detail of pencil sketching to every product I engineer—turning complex ideas into purposeful digital experiences.",
  },
  contact: {
    headlineLines: [
      ["Let's", "build", "scalable"],
      ["systems", "together."],
    ],
    note: "Specialist Programmer at Infosys (Pune) — open to impactful AI agent, backend, and full-stack engineering roles.",
    socials: [
      {
        label: "Instagram",
        href: "https://www.instagram.com/_kushwaha_shashank_/",
      },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/kushwahashashank/",
      },
      { label: "GitHub", href: "https://github.com/kushwahashashank/" },
      {
        label: "Coding Profiles",
        href: "https://clist.by/coder/kushwahashashank/",
      },
    ],
  },
};

export const PROJECTS: Project[] = [
  {
    index: "01",
    id: "kinetix-studio",
    title: "Kinetix Spatial Canvas",
    category: "Creative Dev",
    year: "2026",
    role: "Lead Frontend & Motion Architect",
    summary:
      "Multiplayer 3D scroll choreography studio compiling to React hooks.",
    description:
      "A browser-native motion authoring studio that lets product teams compose keyframed scroll timelines in 3D space and export zero-runtime React & Framer Motion hooks.",
    impact:
      "4,200+ active creators and 62% faster design-to-code motion handoff.",
    stack: "Next.js · WebGL · Motion",
    tags: ["Next.js 15", "TypeScript", "Framer Motion", "WebGL", "CRDT"],
    highlights: [
      "Sub-millisecond spring solver running cleanly off the main layout thread",
      "Real-time multiplayer cursor presence with conflict-free timeline sync",
      "One-click code export producing clean, typed React components",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "02",
    id: "aurora-ds",
    title: "Aurora Design System",
    category: "Design Systems",
    year: "2026",
    role: "Staff UI Systems Engineer",
    summary:
      "Multi-brand token pipeline and accessible primitives across 14 apps.",
    description:
      "Unified CSS-variable token architecture, headless accessible primitives, and automated visual regression suite powering enterprise fintech and analytics dashboards.",
    impact: "Cut new UI feature delivery time by 48% across 6 product squads.",
    stack: "React 19 · Radix · Storybook",
    tags: ["React 19", "Radix UI", "CSS Tokens", "Storybook", "Playwright"],
    highlights: [
      "WCAG AAA contrast enforcement automated directly inside pull-request CI",
      "Zero-runtime CSS variable theming with instant light/dark parity",
      "Interactive playground documentation with live prop & token inspection",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "03",
    id: "pulse-telemetry",
    title: "Pulse Edge Telemetry",
    category: "Web Apps",
    year: "2025",
    role: "Principal Product Engineer",
    summary:
      "Real-time observability cockpit streaming 120k events per second.",
    description:
      "High-density operational dashboard engineered to keep 60fps chart scrubbing, log virtualization, and anomaly drilldowns responsive under massive streaming load.",
    impact:
      "Reduced average incident triage time from 18 minutes to under 3 minutes.",
    stack: "Next.js · Canvas 2D · WS",
    tags: ["Next.js", "Canvas 2D", "WebSockets", "ClickHouse", "Zustand"],
    highlights: [
      "Virtualized log viewer rendering 500k+ rows with zero DOM bloat",
      "Keyboard-first command palette for instant distributed trace filtering",
      "Adaptive Web Worker downsampling keeping frame budgets under 8ms",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "04",
    id: "verve-commerce",
    title: "Verve Editorial Store",
    category: "Creative Dev",
    year: "2025",
    role: "Creative Technologist",
    summary: "Scroll-choreographed flagship launch with edge-cached checkout.",
    description:
      "An experimental flagship storefront blending editorial paper-inspired typography, Z-axis parallax depth layers, and instant edge-cached checkout.",
    impact: "+34% launch conversion lift and Site of the Day nominee.",
    stack: "App Router · TS · Stripe",
    tags: ["App Router", "Framer Motion", "Edge SSR", "TypeScript", "Stripe"],
    highlights: [
      "Custom scroll-linked depth choreography with reduced-motion parity",
      "Prefetched product detail routes achieving sub-90ms transitions",
      "Tactile editorial layout balancing crisp readability and rich motion",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "05",
    id: "meridian-atlas",
    title: "Meridian Geo Atlas",
    category: "Data Viz",
    year: "2025",
    role: "Visualization Engineer",
    summary: "Interactive WebGL globe mapping global logistics corridors live.",
    description:
      "Spatial freight intelligence platform rendering 40,000+ shipping arcs with custom GLSL shaders and instant port-level drilldowns.",
    impact: "Adopted by 180+ supply chain analysts across Europe and APAC.",
    stack: "Three.js · GLSL · Next.js",
    tags: ["Three.js", "GLSL", "Next.js", "GeoJSON", "WebWorkers"],
    highlights: [
      "Instanced particle shaders maintaining 60fps across mid-tier laptops",
      "Smooth fly-to camera transitions synced to URL search state",
      "Accessible tabular fallback synchronized with 3D map selections",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "06",
    id: "folio-press",
    title: "Monograph Ink Press",
    category: "Editorial",
    year: "2025",
    role: "Design Engineer",
    summary:
      "Digital literary journal with tactile page-turn physics and notes.",
    description:
      "Long-form reading platform inspired by archival print broadsheets, pairing optical margin notes with whisper-quiet scroll transitions.",
    impact: "2.4x average article completion rate vs. legacy CMS layout.",
    stack: "Next.js · MDX · Tailwind",
    tags: ["Next.js", "MDX", "Typography", "Tailwind CSS", "RSS"],
    highlights: [
      "Optical baseline grid and fluid type scaling across breakpoints",
      "Inline margin annotations that dock cleanly on wide viewports",
      "Instant static pre-rendering with zero client hydration flicker",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "07",
    id: "forma-cad",
    title: "Forma Browser CAD",
    category: "Web Apps",
    year: "2024",
    role: "Frontend Architect",
    summary:
      "Parametric 2D/3D vector sketcher running locally via WebAssembly.",
    description:
      "Collaborative browser workspace for rapid industrial prototyping with constraint snapping, boolean path ops, and instant SVG/STEP export.",
    impact: "Sub-12ms constraint solving directly inside the browser tab.",
    stack: "React · WASM · Canvas",
    tags: ["React", "WebAssembly", "Rust", "Canvas", "IndexedDB"],
    highlights: [
      "Zero-latency local-first undo/redo history persisted to IndexedDB",
      "Precision snap guides rendered in an isolated overlay canvas",
      "Modular tool palette driven by customizable keyboard chords",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "08",
    id: "sonance-synth",
    title: "Sonance Web Synth",
    category: "Creative Dev",
    year: "2024",
    role: "Audio & UI Developer",
    summary: "Polyphonic modular synthesizer built on AudioWorklet nodes.",
    description:
      "Interactive sound design playground with patchable oscillators, real-time FFT oscilloscope, and tactile rotary controls.",
    impact: "Featured in Web Audio Showcase with 85k+ shared patches.",
    stack: "WebAudio · TypeScript · SVG",
    tags: ["AudioWorklet", "TypeScript", "SVG", "MIDI", "Next.js"],
    highlights: [
      "Sample-accurate DSP graph running in a dedicated AudioWorklet thread",
      "WebMIDI plug-and-play controller mapping with visual feedback",
      "Shareable URL-encoded patch presets under 400 bytes",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "09",
    id: "ledger-flow",
    title: "Ledger Treasury UI",
    category: "Fintech",
    year: "2024",
    role: "Senior Product Engineer",
    summary: "Multi-currency cashflow workbench for high-volume finance teams.",
    description:
      "Keyboard-driven reconciliation and FX forecasting interface handling multi-million-dollar settlement batches with audit clarity.",
    impact: "Saved finance ops teams 14 hours/week in manual CSV matching.",
    stack: "Next.js · TanStack · TS",
    tags: ["Next.js", "TanStack Table", "TypeScript", "Zod", "PostgreSQL"],
    highlights: [
      "Optimistic batch approvals with deterministic rollback states",
      "Strict decimal arithmetic avoiding floating-point drift",
      "Role-aware audit trail timeline with instant diff previews",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "10",
    id: "lumen-docs",
    title: "Lumen Interactive Docs",
    category: "Developer Tools",
    year: "2024",
    role: "DX & Frontend Lead",
    summary:
      "Live API playground and runnable SDK guides in one unified shell.",
    description:
      "Documentation engine combining MDX prose, live request runners, and syntax-aware response diffs for developer APIs.",
    impact: "Time-to-first-200-OK dropped from 22 mins to 4 mins.",
    stack: "Next.js · Shiki · Edge",
    tags: ["Next.js", "Shiki", "MDX", "OpenAPI", "Edge Runtime"],
    highlights: [
      "Auto-generated request builders directly from OpenAPI 3.1 specs",
      "Instant fuzzy search index compiled at build time (< 45KB)",
      "Copy-ready snippets across TypeScript, Python, and cURL",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "11",
    id: "orbit-notes",
    title: "Orbit Spatial Notes",
    category: "Productivity",
    year: "2023",
    role: "Solo Creator",
    summary:
      "Infinite zoomable canvas for linking research papers and sketches.",
    description:
      "Local-first thinking workspace blending markdown cards, bidirectional backlinks, and smooth pinch-to-zoom spatial clustering.",
    impact: "12k+ downloads and 4.9★ community rating.",
    stack: "React · CRDT · IndexedDB",
    tags: ["React", "Yjs", "IndexedDB", "Markdown", "Motion"],
    highlights: [
      "Viewport culling keeping 2,000+ canvas cards buttery smooth",
      "Full offline support with peer-to-peer encrypted sync",
      "Command-K instant jump to any cluster or backlink",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "12",
    id: "prism-color",
    title: "Prism Perceptual Lab",
    category: "Design Systems",
    year: "2023",
    role: "Design Technologist",
    summary:
      "OKLCH perceptual palette generator with live APCA contrast curves.",
    description:
      "Color engineering utility helping design teams craft harmonious dark/light ramps that stay mathematically accessible across hues.",
    impact: "Used daily by 3,000+ product designers and UI engineers.",
    stack: "TypeScript · OKLCH · CSS",
    tags: ["OKLCH", "APCA", "TypeScript", "CSS Variables", "React"],
    highlights: [
      "Real-time gamut mapping for P3 and sRGB displays",
      "One-click export to Tailwind config and Figma Variables JSON",
      "Interactive lightness curve editor with live UI preview",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "13",
    id: "beacon-status",
    title: "Beacon Global Status",
    category: "Web Apps",
    year: "2023",
    role: "Frontend Lead",
    summary: "Zero-dependency edge status portal built for sub-100ms loads.",
    description:
      "Ultra-resilient incident communication portal engineered to stay fast and legible during peak traffic spikes.",
    impact: "99.99% uptime and 100/100 Lighthouse across all regions.",
    stack: "Next.js · Edge · Tailwind",
    tags: ["Next.js", "Edge SSR", "SSE", "Tailwind CSS", "A11y"],
    highlights: [
      "Server-Sent Events live status badges without heavy polling",
      "Under 35KB total JavaScript shipped to the browser",
      "Screen-reader live region announcements for incident updates",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
  {
    index: "14",
    id: "atelier-archive",
    title: "Atelier Type Archive",
    category: "Creative Dev",
    year: "2023",
    role: "Interactive Developer",
    summary:
      "Variable font specimen gallery driven by cursor & scroll physics.",
    description:
      "Interactive typographic exhibition exploring weight, optical size, and kinetic spacing axes in real time.",
    impact: "Showcased in 6 international design & creative dev annuals.",
    stack: "Next.js · Variable Fonts",
    tags: ["Variable Fonts", "Framer Motion", "Next.js", "CSS 3D"],
    highlights: [
      "Live variable-axis scrubbing tied to scroll velocity",
      "GPU-composited glyph dispersion without layout recalculation",
      "Zero external media assets—100% vector & font-driven",
    ],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com",
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: "01",
    title: "Languages & Competitive Programming",
    summary:
      "C++, C, Python, TypeScript, SQL • 1500+ DSA problems solved; LeetCode Knight (1933), CodeChef (1677), Codeforces (1346).",
  },
  {
    index: "02",
    title: "AI Agents, ETL & Backend Systems",
    summary:
      "Google ADK agents on Infosys Topaz Fabric, Python ETL pipelines (200K+ records/hr), FastAPI, Flask, Node.js, and Express.js.",
  },
  {
    index: "03",
    title: "Frontend & Full-Stack Web",
    summary:
      "Next.js, React, Redux, Angular, HTML5, CSS, and TypeScript products serving 10,000+ users.",
  },
  {
    index: "04",
    title: "Databases, Auth & Leadership",
    summary:
      "MySQL, MongoDB, Firebase, Azure AD auth (5,000+ users), Git, Docker • HackWithInfy Grand Finale team lead.",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: "NOV 2024 — PRESENT",
    role: "Specialist Programmer",
    company: "Infosys • Pune",
    summary:
      "Architected Python ETL pipelines (200K+ records/hr, +50% throughput) and Google ADK agentic workflows on Topaz Fabric to automate Infosys Help Desk (IHD) access-request ticket resolution.",
  },
  {
    period: "MAY 2024 — AUG 2024",
    role: "Software Engineer",
    company: "MAQ Software • Noida",
    summary:
      "Delivered 20+ C# RESTful APIs and optimized SQL stored procedures, securing Azure AD authentication for 5,000+ users alongside Next.js and TypeScript interfaces serving 10,000+ users.",
  },
  {
    period: "DEC 2020 — MAY 2024",
    role: "B.Tech in Computer Science & Engineering",
    company: "IIIT Una • CGPA 7.93 / 10",
    summary:
      "Captained a 5-member HackWithInfy Grand Finale finalist team (40-hour AI hackathon at Infosys Pune) and directed MERAKI & NoScope technical events for 200+ participants.",
  },
];
