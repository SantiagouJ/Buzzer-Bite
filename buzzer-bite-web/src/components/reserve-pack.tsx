"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { reservePack } from "../app/usuario/restaurante/[id]/actions";

export default function ReservePack({ packId, stock }: { packId: string; stock: number }) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const max = Math.max(1, stock);

  function reserve() {
    setError(null);
    startTransition(async () => {
      const result = await reservePack(packId, quantity);
      if (result.ok) {
        router.push(`/usuario/reserva/${result.orderId}`);
      } else {
        setError(result.error);
        router.refresh();
      }
    });
  }

  const stepClass =
    "flex size-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#29332e] text-[20px] leading-none font-semibold text-[#f3f6f4] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="relative z-10 flex flex-col gap-2 px-4 pb-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Quitar una unidad"
          disabled={pending || quantity <= 1}
          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          className={stepClass}
        >
          −
        </button>
        <span aria-live="polite" className="w-6 text-center text-[16px] font-semibold text-[#f3f6f4]">
          {quantity}
        </span>
        <button
          type="button"
          aria-label="Agregar una unidad"
          disabled={pending || quantity >= max}
          onClick={() => setQuantity((value) => Math.min(max, value + 1))}
          className={stepClass}
        >
          +
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={reserve}
          className="flex flex-1 cursor-pointer items-center justify-center rounded-full bg-[#2ee07a] py-[12px] text-[15px] leading-5 font-semibold text-[#0b0d0c] disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Reservando..." : "Reservar"}
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-[13px] leading-[18px] text-[#ff8f8f]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
