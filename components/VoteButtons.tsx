"use client";

import { useState } from "react";

type Props = { promoId: string };
type VoteResponse = { error?: string; successRate?: number };

export default function VoteButtons({ promoId }: Props) {
  const [allowLocalId, setAllowLocalId] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleVote = async (voteType: "worked" | "failed") => {
    if (loading || !allowLocalId) return;
    setLoading(true);
    setMessage("");

    try {
      // Create a random browser ID only after an explicit feedback opt-in.
      // It helps suppress duplicate votes but cannot prove unique customers.
      let id = window.localStorage.getItem("fp");
      if (!id) {
        id = window.crypto.randomUUID();
        window.localStorage.setItem("fp", id);
      }

      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promoId, voteType, fingerprint: id }),
      });
      const data = (await res.json()) as VoteResponse;

      if (!res.ok) {
        setMessage(data.error || "Could not record feedback");
        return;
      }

      setMessage("Community report recorded. Reported success rate: " + String(data.successRate ?? 0) + "%");
    } catch {
      setMessage("Feedback is unavailable if browser storage or the service is blocked. You can still browse offers.");
    } finally {
      setLoading(false);
    }
  };

  const setConsent = (checked: boolean) => {
    setAllowLocalId(checked);
    setMessage("");
    if (!checked) {
      try {
        window.localStorage.removeItem("fp");
      } catch {
        // Browsing continues if storage is restricted.
      }
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <label className="flex items-start gap-2 text-sm text-gray-600">
        <input
          type="checkbox"
          checked={allowLocalId}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-1"
        />
        Allow a random identifier to be saved on this device to limit duplicate
        feedback. It is not proof of a purchase. You can turn this off to
        remove the identifier; browsing does not require it.
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleVote("worked")}
          disabled={loading || !allowLocalId}
          className="rounded bg-green-700 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Worked
        </button>
        <button
          type="button"
          onClick={() => handleVote("failed")}
          disabled={loading || !allowLocalId}
          className="rounded bg-red-700 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Didn&apos;t work
        </button>
      </div>
      {message && <p role="status" className="mt-2 text-sm font-medium">{message}</p>}
    </div>
  );
}
