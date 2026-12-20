"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const STORAGE_KEY = "weavr:demo-tour-open";

type TourIds = {
  cosmoId?: string;
  pulsarId?: string;
  nebulaId?: string;
  nebulaAlertId?: string | null;
};

export function DemoTourPill() {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [ids, setIds] = useState<TourIds | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (searchParams.get("tour") === "1") {
      setOpen(true);
      sessionStorage.setItem(STORAGE_KEY, "1");
    } else if (sessionStorage.getItem(STORAGE_KEY) === "1") {
      setOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!open || ids !== null) return;
    let cancelled = false;
    fetch("/api/room", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((room: { students?: Array<{ id: string; firstName: string; alert?: { blockEventId?: string } | null }> } | null) => {
        if (cancelled || !room?.students) return;
        const byName = (name: string) => room.students!.find((s) => s.firstName === name);
        const nebula = byName("Nebula");
        setIds({
          cosmoId: byName("Cosmo")?.id,
          pulsarId: byName("Pulsar")?.id,
          nebulaId: nebula?.id,
          nebulaAlertId: nebula?.alert?.blockEventId ?? null,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, ids]);

  const toggle = (next: boolean) => {
    setOpen(next);
    sessionStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  };

  const resetDemo = async () => {
    if (resetting) return;
    setResetting(true);
    try {
      await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset", profile: "sales_walkthrough" }),
      });
      setIds(null);
      router.refresh();
    } finally {
      setResetting(false);
    }
  };

  const beat = pathname.startsWith("/s/") ? 2 : pathname.startsWith("/students/") ? 3 : 1;
  const cosmoHref = ids?.cosmoId ? `/s/demo-space-lesson?student=${ids.cosmoId}` : "/s/demo-space-lesson";
  const pulsarHref = ids?.pulsarId ? `/s/demo-space-lesson?student=${ids.pulsarId}` : "/s/demo-space-lesson";
  const nebulaHref = ids?.nebulaId
    ? `/students/${ids.nebulaId}${ids.nebulaAlertId ? `?alert=${encodeURIComponent(ids.nebulaAlertId)}` : ""}`
    : "/";

  if (!open) {
    return (
      <button
        type="button"
        data-testid="demo-tour-toggle"
        onClick={() => toggle(true)}
        className="fixed bottom-4 left-4 z-40 rounded-full border border-white/15 bg-[#0c1222]/90 px-3 py-1.5 text-[11px] font-bold text-[#93c5fd] shadow-lg backdrop-blur-md transition-colors hover:border-[#58b6fa] hover:text-white"
      >
        90s Tour
      </button>
    );
  }

  return (
    <aside
      data-testid="demo-tour-card"
      data-ready={ids ? "true" : "false"}
      aria-label="90-second demo tour"
      className="fixed bottom-4 left-4 z-40 w-64 rounded-2xl border border-[#2a344d] bg-[#0c1222]/95 p-3 text-xs text-[#f6f1ea] shadow-2xl backdrop-blur-md"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#58b6fa]">
          90s Demo Tour
        </span>
        <button
          type="button"
          data-testid="demo-tour-close"
          onClick={() => toggle(false)}
          className="rounded-full px-2 py-0.5 text-[11px] text-[#8892b0] hover:bg-white/10 hover:text-white"
        >
          Hide
        </button>
      </div>
      <div className="flex flex-col gap-1.5">
        <Link
          href="/"
          prefetch={false}
          data-testid="demo-tour-beat-1"
          className={`rounded-xl border px-2.5 py-1.5 transition-colors ${beat === 1 ? "border-[#58b6fa] bg-[#58b6fa]/15" : "border-white/10 bg-white/[0.03] hover:bg-white/10"}`}
        >
          <span className="block font-bold">1. Galaxy &amp; Pace</span>
          <span className="text-[10px] text-[#94a3b8]">Interest groups · press C for Pace</span>
        </Link>
        <div
          className={`rounded-xl border px-2.5 py-1.5 ${beat === 2 ? "border-[#58b6fa] bg-[#58b6fa]/15" : "border-white/10 bg-white/[0.03]"}`}
        >
          <span className="block font-bold">2. Student 3D World</span>
          <span className="text-[10px] text-[#94a3b8]">Same standards, different worlds:</span>
          <div className="mt-1 flex gap-1.5">
            <Link
              href={cosmoHref}
              prefetch={false}
              data-testid="demo-tour-cosmo"
              className="rounded-full bg-[#38bdf8]/20 px-2 py-0.5 text-[10px] font-bold text-[#7dd3fc] hover:bg-[#38bdf8]/35"
            >
              Space (Cosmo)
            </Link>
            <Link
              href={pulsarHref}
              prefetch={false}
              data-testid="demo-tour-pulsar"
              className="rounded-full bg-[#48e29a]/20 px-2 py-0.5 text-[10px] font-bold text-[#6ee7b7] hover:bg-[#48e29a]/35"
            >
              Animals (Pulsar)
            </Link>
          </div>
        </div>
        <Link
          href={nebulaHref}
          prefetch={false}
          data-testid="demo-tour-beat-3"
          className={`rounded-xl border px-2.5 py-1.5 transition-colors ${beat === 3 ? "border-[#58b6fa] bg-[#58b6fa]/15" : "border-white/10 bg-white/[0.03] hover:bg-white/10"}`}
        >
          <span className="block font-bold">3. Struggle → Coach</span>
          <span className="text-[10px] text-[#94a3b8]">Offline 3-step plan clears alert</span>
        </Link>
      </div>
      <button
        type="button"
        data-testid="demo-tour-reset"
        disabled={resetting}
        onClick={() => void resetDemo()}
        className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 py-1.5 text-[11px] font-semibold text-[#cbd5e1] hover:bg-white/10 disabled:opacity-50"
      >
        {resetting ? "Resetting..." : "Reset Demo"}
      </button>
    </aside>
  );
}
