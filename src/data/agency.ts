export interface ProcessStep {
  number: string
  phase: string
  title: string
  duration: string
  description: string
  outputs: string[]
}

export const AGENCY = {
  fullName: 'orbitly',
  email: 'orbitlyofcl@gmail.com',
  instagram: 'orbitly.pro',
  phone: '+92 3334170342',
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
}
