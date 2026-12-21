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
    // Open within the trusted user interaction: waiting for clipboard permission
    // before opening a window could trigger popup blocking on iPhone Safari.
    // Outbound navigation does not need a persistent browser identifier.
    // The server records a raw intent event, not a verified purchase.
    window.open(`/go/${promoId}`, "_blank", "noopener,noreferrer");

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
