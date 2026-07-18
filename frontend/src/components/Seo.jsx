import React from "react";
import { Helmet } from "react-helmet-async";

const SITE = process.env.REACT_APP_SITE_URL || "";
const DEFAULT_IMAGE = `${SITE}/og-cover.png`;

/**
 * Per-page SEO wrapper.
 * Usage: <Seo title="..." description="..." canonical="/pricing" />
 */
export default function Seo({
  title,
  description,
  canonical,
  image = DEFAULT_IMAGE,
  type = "website",
  schema,
  noIndex = false,
}) {
  const fullTitle = title ? `${title} · Cyber Legal Aid` : "Cyber Legal Aid — Professional cybercrime complaint filing assistance in India";
  const desc = description || "Prepare your cybercrime complaint, organise evidence, receive filing assistance and optionally consult a verified advocate.";
  const url = canonical ? `${SITE}${canonical}` : SITE;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <meta name="theme-color" content="#152a55" />
      {noIndex ? <meta name="robots" content="noindex,nofollow" /> : <meta name="robots" content="index,follow" />}
      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:site_name" content="Cyber Legal Aid" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={image} />

      {schema && <script type="application/ld+json">{JSON.stringify(schema)}</script>}
    </Helmet>
  );
}
