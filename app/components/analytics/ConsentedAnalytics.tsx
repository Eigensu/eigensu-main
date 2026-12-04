"use client";

import { GoogleTagManager } from "@next/third-parties/google";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useSyncExternalStore } from "react";
import { CLARITY_ID, GTM_ID, NEEDS_CONSENT } from "../../lib/analytics";
import { readConsent, subscribeConsent, type ConsentState } from "../../lib/consent";
import ConsentBanner from "./ConsentBanner";

// The ID is inlined into a script, so allow only the characters Clarity uses.
const SAFE_CLARITY_ID = /^[a-z0-9]{6,20}$/i.test(CLARITY_ID) ? CLARITY_ID : "";

const CLARITY_SNIPPET = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${SAFE_CLARITY_ID}");window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"granted"});`;

/**
 * Loads the cookie-based tools (Tag Manager, Clarity) only after the visitor
 * accepts, and shows the banner until they choose. Renders nothing when
 * neither tool is configured, or outside production builds.
 */
export default function ConsentedAnalytics() {
  const consent = useSyncExternalStore<ConsentState>(subscribeConsent, readConsent, () => "unknown");
  // No cookie banner or tracking on the private /admin pages.
  const isAdmin = usePathname()?.startsWith("/admin") ?? false;
  if (!NEEDS_CONSENT || isAdmin) return null;
  return (
    <>
      {consent === "granted" && GTM_ID && <GoogleTagManager gtmId={GTM_ID} />}
      {consent === "granted" && SAFE_CLARITY_ID && (
        <Script id="ms-clarity" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: CLARITY_SNIPPET }} />
      )}
      {consent === "unset" && <ConsentBanner />}
    </>
  );
}
