"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Status = "new" | "contacted" | "scheduled" | "closed";
const ACTIONS: { value: Exclude<Status, "new">; label: string }[] = [
  { value: "contacted", label: "Contactat" },
  { value: "scheduled", label: "Programat" },
  { value: "closed", label: "Închis" },
];

/** One-click status change for the reception dashboard (logged-in cookie → REST PATCH). */
export function StatusButtons({ id, status }: { id: number; status: Status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function set(next: Status) {
    setBusy(true);
    setError(false);
    const res = await fetch(`/api/booking-requests/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError(true);
    router.refresh();
  }

  return (
    <div className="hb-actions">
      {ACTIONS.map((a) => (
        <button key={a.value} type="button" disabled={busy} aria-pressed={status === a.value} onClick={() => set(a.value)} className="hb-btn">
          {a.label}
        </button>
      ))}
      {error && (
        <span role="alert" className="hb-error">
          Nu s-a putut salva
        </span>
      )}
    </div>
  );
}
