"use client";

import { NEEDS_CONSENT } from "../../lib/analytics";
import { setConsent } from "../../lib/consent";

/** Footer link that reopens the consent banner. Hidden when no cookie-based tool is on. */
export default function CookieSettingsButton({ className }: { className?: string }) {
  if (!NEEDS_CONSENT) return null;
  return (
    <>
      <span className="meta-sep">&middot;</span>
      <button
        type="button"
        className={className}
        onClick={() => setConsent("unset")}
        style={{ background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit", color: "inherit" }}
      >
        Cookie settings
      </button>
    </>
  );
}
