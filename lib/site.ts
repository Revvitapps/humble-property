/** Canonical origin. Set NEXT_PUBLIC_SITE_URL in Vercel; the prototype default is the Revvit preview. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://humble-property.revvit.io").replace(/\/$/, "");

/** SITE_INDEXING=on is the launch switch. Until then every page is noindex and robots.txt is closed. */
export const indexingEnabled = () => process.env.SITE_INDEXING === "on";
