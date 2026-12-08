export interface ServiceItem {
  id: string
  index: string
  title: string
  scope: string
  description: string
  deliverables: string[]
  timeline: string
}

export interface ProcessStep {
  number: string
  phase: string
  title: string
  duration: string
  description: string
  outputs: string[]
}

export interface TeamMember {
  name: string
  role: string
  initials: string
}

export const AGENCY = {
  name: 'orbitly',
  fullName: 'orbitly',
  tagline: 'Digital Design & Engineering',
  email: 'orbitlyofcl@gmail.com',
  instagram: 'orbitly.pro',
  phone: '+92 3334170342',
  location: 'EST / GMT+5 — Worldwide',
  availability: 'Available Q4',
  hero: {
    lines: ['Digital products', 'built with', 'restraint.'],
    italicIndex: 2,
    statement:
      'Independent design and web engineering studio for founders who care about craft.',
    cta: 'Start a project',
  },
  services: [
    {
      id: 'brand-digital',
      index: '01',
      title: 'Brand & Web Design',
      scope: 'Brand & Website',
      description: 'Visual identity, art direction, and flagship marketing sites.',
      deliverables: ['Identity', 'Art Direction', 'Web UI', 'Prototyping'],
      timeline: '3–5 Wks',
    },
    {
      id: 'web-engineering',
      index: '02',
      title: 'Web Engineering',
      scope: 'Web Application',
      description: 'Production React, TypeScript, and motion-driven frontends.',
      deliverables: ['React / Next.js', 'TypeScript', 'GSAP Motion', 'Headless CMS'],
      timeline: '4–8 Wks',
    },
    {
      id: 'design-systems',
      index: '03',
      title: 'Design Systems',
      scope: 'Design System',
      description: 'Tokenized component libraries built from Figma to code.',
      deliverables: ['Design Tokens', 'Component Kit', 'Documentation', 'Accessibility'],
      timeline: '3–6 Wks',
    },
    {
      id: 'growth-retainer',
      index: '04',
      title: 'Studio Retainer',
      scope: 'Studio Retainer',
      description: 'Embedded senior design and engineering on a monthly cadence.',
      deliverables: ['Weekly Sprints', 'Product UI', 'Frontend Dev', 'Performance'],
      timeline: 'Monthly',
    },
  ] satisfies ServiceItem[],
  process: [
    {
      number: '01',
      phase: 'Discovery',
      title: 'Positioning & Architecture',
      duration: '1-3 days',
      description: 'Sharp technical and creative direction before a single pixel is pushed.',
      outputs: ['Direction Brief', 'Site Architecture', 'Technical Spec'],
    },
    {
      number: '02',
      phase: 'Design',
      title: 'Visual Language & Motion',
      duration: '1-3 days',
      description: 'Typography, grid systems, and interactive prototypes reviewed live.',
      outputs: ['Art Direction', 'Screen System', 'Motion Studies'],
    },
    {
      number: '03',
      phase: 'Build',
      title: 'Production Engineering',
      duration: '1-2 weeks',
      description: 'Semantic React, GPU-composited motion, and sub-second load times.',
      outputs: ['Staging Builds', 'Responsive QA', 'Lighthouse 99+'],
    },
    {
      number: '04',
      phase: 'Launch',
      title: 'Deployment & Handoff',
      duration: 'Launch',
      description: 'Zero-downtime rollout, analytics, and clean documentation.',
      outputs: ['Production Deploy', 'Team Walkthrough', 'Post-Launch Care'],
    },
  ] satisfies ProcessStep[],
  about: {
    statement:
      'No account managers. No handoff gaps. The people designing your product are the ones shipping the code.',
    metrics: [
      { value: '40+', label: 'Shipped' },
      { value: '99', label: 'Lighthouse' },
      { value: '4.9', label: 'Rating' },
      { value: '48h', label: 'First Prototype' },
    ],
    team: [
      {
        name: 'Shozab Ali',
        role: 'Founder & Principal Engineer',
        initials: 'SA',
      },
      {
        name: 'Elena Vance',
        role: 'Design Director',
        initials: 'EV',
      },
      {
        name: 'Marcus Chen',
        role: 'Staff Frontend Engineer',
        initials: 'MC',
      },
    ] satisfies TeamMember[],
  },
  contact: {
    budgets: ['$5k–10k', '$10k–25k', '$25k–50k', '$50k+'],
    scopes: ['Brand & Website', 'Web Application', 'Design System', 'Studio Retainer'],
  },
}
