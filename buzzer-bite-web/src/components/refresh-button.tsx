"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const REFRESH_MS = 25_000;

// Polling to simulate real time: router.refresh() re-runs the Server Component and refetches the API.
// It only runs while the tab is visible. With `hidden`, it polls silently without showing controls.
export default function RefreshButton({
  defaultAuto = false,
  hidden = false,
}: {
  defaultAuto?: boolean;
  hidden?: boolean;
}) {
  const router = useRouter();
  const [autoRefresh, setAutoRefresh] = useState(defaultAuto || hidden);

  useEffect(() => {
    if (!autoRefresh) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, REFRESH_MS);

    return () => window.clearInterval(timer);
  }, [autoRefresh, router]);

  if (hidden) return null;

  return (
    <div className="flex w-full items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => router.refresh()}
        className="cursor-pointer rounded-full bg-[#1c211e] px-[14px] py-[7px] text-[13px] leading-4 font-semibold text-[#f3f6f4]"
      >
        Actualizar
      </button>
      <label className="flex cursor-pointer items-center gap-2 text-[13px] leading-4 text-[#8e9892]">
        <input
          type="checkbox"
          checked={autoRefresh}
          onChange={(event) => setAutoRefresh(event.target.checked)}
          className="size-4 accent-[#2ee07a]"
        />
        Actualizar automáticamente
      </label>
    </div>
  );
}
