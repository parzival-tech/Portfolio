import {
  PORTFOLIO_PROFILE,
  getPublishedCaseStudies,
} from "@open-studio/portfolio-schema";

export function buildPortfolioJsonLd(options: {
  siteUrl: string;
  apiUrl: string;
}): Record<string, unknown> {
  const siteUrl = options.siteUrl.replace(/\/+$/, "");
  const apiUrl = options.apiUrl.replace(/\/+$/, "");
  const projects = getPublishedCaseStudies();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: PORTFOLIO_PROFILE.name,
        jobTitle: "Product Manager",
        description: PORTFOLIO_PROFILE.headline,
        url: siteUrl,
        email: `mailto:${PORTFOLIO_PROFILE.contact.email}`,
        sameAs: [PORTFOLIO_PROFILE.contact.linkedinUrl],
        knowsAbout: PORTFOLIO_PROFILE.stack,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: `${PORTFOLIO_PROFILE.name} — Open Studio`,
        url: siteUrl,
        author: { "@id": `${siteUrl}/#person` },
      },
      {
        "@type": "WebAPI",
        "@id": `${apiUrl}/#api`,
        name: "Open Studio Portfolio API & Remote MCP",
        url: apiUrl,
        documentation: `${apiUrl}/openapi.json`,
        provider: { "@id": `${siteUrl}/#person` },
        additionalProperty: [
          {
            "@type": "PropertyValue",
            name: "mcpEndpoint",
            value: `${apiUrl}/mcp`,
          },
          {
            "@type": "PropertyValue",
            name: "llmsIndex",
            value: `${apiUrl}/llms.txt`,
          },
        ],
      },
      ...projects.map((project) => ({
        "@type": "CreativeWork",
        "@id": `${siteUrl}/projects/${project.id}`,
        name: `${project.title} (${project.eyebrow})`,
        headline: project.oneLiner,
        description: project.summary,
        url: `${siteUrl}/projects/${project.id}`,
        author: { "@id": `${siteUrl}/#person` },
        keywords: project.tags.join(", "),
      })),
    ],
  };
}
