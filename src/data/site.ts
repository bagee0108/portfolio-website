import type { ImageMetadata } from 'astro';
import marketlensLanding from '../assets/work/marketlens-landing.png';
import coppellHome from '../assets/work/coppell-community-hub.png';
import treewidthHome from '../assets/work/treewidth.png';

export const person = {
  name: 'Bageerathan Saravanakumar',
  given: 'Bageerathan',
  surname: 'Saravanakumar',
  short: 'B. Saravanakumar',
  email: 'bageesaravanan@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bageerathan-saravanakumar',
  github: 'https://github.com/bagee0108',
  // TODO: add public/resume.pdf. Every resume link points here.
  resume: '/resume.pdf',
} as const;

export const nav = [
  { label: 'Work', href: '/#work' },
  { label: 'Experience', href: '/#experience' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;

export const results = [
  { value: '75%', text: 'of AI-drafted support replies sent without edits' },
  { value: '24h → 6h', text: 'average reply time, before vs. after', label: '24 hours to 6 hours' },
  { value: '607', text: 'unit tests behind Treewidth, my DSA visualizer' },
  { value: '2nd', text: 'TSA State Webmaster (Texas)' },
] as const;

export type Tag = 'AI' | 'Web' | 'C++';
export const filters = ['All', 'AI', 'Web', 'C++'] as const;

type Visual =
  | { kind: 'image'; src: ImageMetadata; alt: string }
  | { kind: 'swiftrade' }
  | { kind: 'placeholder'; text: string };

export interface Project {
  id: string;
  title: string;
  tags: Tag[];
  /** Big cards take the 7-column slot in the alternating 7/5 grid. */
  big: boolean;
  meta: [string, string];
  text: string;
  visual: Visual;
  /** Where the card leads: a case study, a live site, or nowhere. */
  href?: string;
  external?: boolean;
  cta?: string;
  /** Case study page, when the card itself leads to a live site. */
  caseStudy?: string;
  note?: string;
}

export const projects: Project[] = [
  {
    id: 'marketlens',
    title: 'MarketLens',
    tags: ['AI', 'Web'],
    big: true,
    meta: ['AI Society, UTD · Team project', 'React · FastAPI · XGBoost · Cloud Run'],
    text: 'Tells Amazon sellers if a product idea is worth stocking: a 0–100 score from an XGBoost model, plus a profit forecast. I’m the top committer on the team, with work across the frontend and both APIs.',
    visual: {
      kind: 'image',
      src: marketlensLanding,
      alt: 'MarketLens landing page: the headline “Know if it’ll sell before you source it” next to a sample product scored 70 out of 100, with positive and negative factors listed.',
    },
    href: '/work/marketlens',
    cta: 'Read the case study',
  },
  {
    id: 'swiftrade',
    title: 'AI customer support at SwifTrade',
    tags: ['AI'],
    big: false,
    meta: ['SwifTrade · Internship', 'Python · AWS'],
    text: 'Built an AI system that drafts replies to customer emails, and a chatbot for the company’s customer portal. 75% of drafts went out with no edits.',
    visual: { kind: 'swiftrade' },
    note: 'Internal company work, so no code or screenshots here. Happy to talk about it in an interview.',
  },
  {
    id: 'treewidth',
    title: 'Treewidth',
    tags: ['Web'],
    big: false,
    meta: ['Personal project · Live', 'TypeScript · React · Vitest'],
    text: 'A DSA visualizer. Step through 30 algorithms, from sorting and trees to graphs and dynamic programming, forwards or backwards. Every frame is computed ahead of time, so you can jump to any point. 607 tests.',
    visual: {
      kind: 'image',
      src: treewidthHome,
      alt: 'Treewidth home page on a dark theme: the headline “Watch the algorithm think.” beside a player panel for an AVL tree run.',
    },
    href: 'https://dsa-visualizer-bagee0108.vercel.app',
    external: true,
    cta: 'Open the live site',
    caseStudy: '/work/treewidth',
  },
  {
    id: 'coppell-community-hub',
    title: 'Coppell Community Hub',
    tags: ['Web'],
    big: true,
    meta: ['TSA State · 2nd place', 'React · Firebase · Vite'],
    text: 'Our TSA team’s community site. I was lead dev on a team of 6 and wrote most of the code. We took 2nd at state.',
    visual: {
      kind: 'image',
      src: coppellHome,
      alt: 'Coppell Community Resource Hub home page: the headline “Connecting Coppell Residents with Local Support and Services” above buttons to explore or submit a resource.',
    },
    href: 'https://coppellcommunityhub.netlify.app',
    external: true,
    cta: 'Open the live site',
    caseStudy: '/work/coppell-community-hub',
  },
  {
    id: 'vehicle-dynamics',
    title: 'Vehicle Dynamics Simulation',
    tags: ['C++'],
    big: false,
    meta: ['Personal project', 'C++ · Unreal Engine 5'],
    text: 'A C++ sim in Unreal Engine 5 that models how tires wear down on different terrain and in different weather.',
    // TODO: replace with a clip of the simulation.
    visual: { kind: 'placeholder', text: 'Clip coming soon' },
  },
];

export const experience = [
  {
    when: 'Fall 2026 – now',
    role: 'Developer, MarketLens team',
    org: 'AI Society, UT Dallas',
    text: 'Top committer on a student team building a product-scoring and forecasting tool for Amazon sellers. Worked on the React frontend, the scoring API on Cloud Run, and the forecast service.',
  },
  {
    when: 'Mar – Oct 2026',
    role: 'Software Engineer & Operations Intern',
    org: 'SwifTrade',
    text: 'Built an AI system in Python that drafts replies to customer emails using live order data. Reply time dropped from 18–24 hours to under 6. Later I pitched a chatbot for the B2B customer portal, built it, and deployed it on AWS.',
  },
  {
    when: 'Jan – May 2023',
    role: 'Web Development Intern',
    org: 'Life Skill Learnings',
    text: 'Built a React site for the organization and kept its content up to date.',
  },
] as const;

export const toolbox = [
  { label: 'Core languages', items: ['Java', 'C++', 'Python', 'TypeScript', 'SQL'] },
  { label: 'AI / ML', items: ['XGBoost', 'scikit-learn', 'ONNX', 'OpenAI', 'RAG', 'FastAPI'] },
  { label: 'Web', items: ['React', 'Node.js', 'Spring Boot', 'Tailwind', 'Firebase', 'Vitest'] },
  { label: 'Shipping it', items: ['AWS EC2/S3', 'Nginx', 'Vercel', 'Git', 'OAuth 2.0'] },
] as const;

export const honours = [
  'National Merit Commended Scholar',
  'Two papers, Journal of High School Science (2024, 2025)',
  'AP Scholar with Distinction',
  'AI Society, MarketLens team',
] as const;
