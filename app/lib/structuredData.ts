import { SITE_NAME, SITE_URL } from "./seo";

/**
 * Site-wide structured data (schema.org JSON-LD), rendered once in the root layout.
 * Organization tells Google which logo, name and profiles belong to Eigensu;
 * WebSite gives the site name Google shows above results. Neither can force
 * sitelinks (Google picks those itself), but both help it understand the site.
 */
export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      email: "contact@eigensu.in",
      description: "Eigensu is a Mumbai software studio. We build custom software, websites and products such as Dishigen, our restaurant software.",
      address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressRegion: "Maharashtra", addressCountry: "IN" },
      foundingDate: "2025",
      areaServed: ["IN", "US"],
      knowsAbout: ["Custom software development", "Internal tools", "CRM development", "Inventory management software", "Recruitment software", "Website development", "Shopify maintenance", "WhatsApp marketing"],
      sameAs: ["https://www.linkedin.com/company/eigensu/", "https://github.com/Eigensu"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};
