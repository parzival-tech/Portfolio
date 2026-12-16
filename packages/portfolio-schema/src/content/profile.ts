import { ProfileSchema, type PortfolioProfile } from "../profile.ts";

export const PORTFOLIO_PROFILE: PortfolioProfile = ProfileSchema.parse({
  name: "Jaran Arroyo",
  roleLabel: "Product manager who designs and builds.",
  location: "Puerto Rico → New York City",
  headline: "I ship AI agents, and the checks that catch them being wrong.",
  subhead:
    "Forward-deployed PM. I sit with customers, build the agent, and test whether it returned what they asked for—not just whether it ran. Prototyping kit used daily by 40+ Google Play alpha teams.",
  aboutSummary:
    "I lead discovery, prototype with AI, and help teams get products ready for release.",
  portraitUrl: "/assets/portrait/jaran-stipple.png",
  pedigreeCaption:
    "Industrial engineer by training. Same job, new material: build the gauge before trusting the line.",
  pedigree: [
    {
      organization: "Lockheed Martin Space",
      timeframe: "2019–2020",
      summary: "Field risk tools for 3 teams",
    },
    {
      organization: "General Motors",
      timeframe: "2021",
      summary: "Cadillac Lyriq quality benchmark",
    },
    {
      organization: "Eli Lilly",
      timeframe: "2022",
      summary: "SOPs across 3 functions",
    },
    {
      organization: "Deloitte",
      timeframe: "2022–Present",
      summary: "Product, AI agents & evals",
    },
  ],
  recognition:
    "Deloitte Outstanding Performance Award & Applause Award (May 2026)",
  experience: [
    {
      organization: "Deloitte Digital",
      role: "Product Manager",
      timeframe: "Jul 2024–Present",
      note: null,
    },
    {
      organization: "Deloitte",
      role: "Product Strategy Analyst",
      timeframe: "Jul 2022–Jul 2024",
      note: "Indiana eligibility: 5-dev Scrum, SQL",
    },
  ],
  education: [
    {
      institution: "Polytechnic University of Puerto Rico",
      credential: "B.S., Industrial Engineering (2022)",
    },
    {
      institution: "Stanford d.school",
      credential: "University Innovation Fellow (2017–2019)",
    },
  ],
  training: ["Anthropic FDE Basecamp", "Deloitte FDE Academy (2026)"],
  stack: [
    "AI agents",
    "MCP",
    "Visual & LLM evals",
    "Claude Code",
    "Python",
    "TypeScript",
    "React",
    "Next.js",
    "SQL",
    "Figma",
  ],
  languages: ["English (Native)", "Spanish (Native)"],
  contact: {
    email: "jaranarroyo@gmail.com",
    linkedinUrl: "https://linkedin.com/in/jaran-arroyo",
  },
});
