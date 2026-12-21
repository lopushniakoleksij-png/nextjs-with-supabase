"use client";

import { useState } from "react";

export default function UseCodeButton({
  code,
  promoId,
}: {
  code: string;
  promoId: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleClick = () => {
    // Open within the trusted user interaction: opening after an awaited
    // clipboard permission prompt can be blocked as a popup on iPhone Safari.
    let fingerprint = "";
    try {
      fingerprint = window.localStorage.getItem("fp") || "";
    } catch {
      // Browsing and deal navigation remain available if storage is blocked.
    }

    const destination = fingerprint
      ? `/go/${promoId}?fp=${encodeURIComponent(fingerprint)}`
      : `/go/${promoId}`;

    window.open(destination, "_blank", "noopener,noreferrer");

    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code).then(
        () => setCopied(true),
        () => setCopied(false),
      );
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="bg-black text-white px-3 py-1 mt-3 hover:bg-gray-800 rounded"
    >
      {copied ? "Code copied" : "Use Code"}
    </button>
  );
}
