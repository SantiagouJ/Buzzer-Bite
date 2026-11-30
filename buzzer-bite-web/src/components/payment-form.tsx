"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { reservePack } from "../app/usuario/restaurante/[id]/actions";
import { formatPrice } from "./offer-format";

// Simulated checkout: the API has no payments, so card data is only validated in the browser,
// never sent anywhere. Paying creates the reservation and opens its QR.
const methods = ["Tarjeta", "Nequi", "PSE"] as const;
type Method = (typeof methods)[number];

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits;
}

function cardError(number: string, expiry: string, cvc: string) {
  if (number.replace(/\D/g, "").length !== 16) return "Escribe los 16 números de la tarjeta.";
  const [month, year] = expiry.split("/").map((part) => Number(part.trim()));
  if (!(month >= 1 && month <= 12) || !(year >= 0)) return "Escribe la fecha como MM / AA.";
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  if (year < currentYear || (year === currentYear && month < now.getMonth() + 1)) return "La tarjeta está vencida.";
  if (!/^\d{3,4}$/.test(cvc)) return "El CVC tiene 3 o 4 números.";
  return null;
}

const labelClass = "text-[12px] leading-4 font-medium tracking-[0.35px] text-[#8e9892]";
const fieldClass =
  "w-full rounded-[16px] bg-[#1c211e] px-4 py-[13px] text-[15px] leading-[22px] text-[#f3f6f4] outline-none placeholder:text-[#5f6862]";

export default function PaymentForm({
  packId,
  price,
  holderName,
}: {
  packId: string;
  price: number;
  holderName: string;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("Tarjeta");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const lastFour = number.replace(/\D/g, "").slice(-4);

  function pay(event: React.FormEvent) {
    event.preventDefault();
    const invalid = method === "Tarjeta" ? cardError(number, expiry, cvc) : null;
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await reservePack(packId, 1);
      if (result.ok) {
        router.replace(`/usuario/reserva/${result.orderId}`);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={pay} noValidate className="flex w-full flex-col items-start gap-3">
      <div role="tablist" aria-label="Método de pago" className="flex gap-2">
        {methods.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={method === item}
            onClick={() => {
              setMethod(item);
              setError(null);
            }}
            className={`cursor-pointer rounded-full px-[14px] py-[7px] text-[13px] leading-4 font-semibold whitespace-nowrap ${
              method === item ? "bg-[#f3f6f4] text-[#0b0d0c]" : "bg-[#161a18] text-[#f3f6f4]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {method === "Tarjeta" ? (
        <>
          <div
            aria-hidden
            className="relative flex h-[110px] w-[211px] shrink-0 items-start justify-between overflow-hidden rounded-[11.5px] p-[15.4px]"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.2) 100%), linear-gradient(-24.97deg, rgb(46,224,122) 17.9%, rgb(0,135,58) 86%)",
            }}
          >
            <img
              src="/pago/card-gradient.png"
              alt=""
              className="pointer-events-none absolute top-[-46.36%] left-0 h-[191.82%] w-full max-w-none"
            />
            <div className="relative flex h-full w-[106px] flex-col justify-center gap-[7.7px] text-white">
              <div className="flex flex-col gap-[2px]">
                <span className="text-[5.7px] text-[#e3cdff]">NÚMERO</span>
                <span className="text-[9px]">*{lastFour || "0000"}</span>
              </div>
              {holderName ? (
                <div className="flex flex-col gap-[2px]">
                  <span className="text-[5.7px] text-[#e3cdff]">TITULAR</span>
                  <span className="truncate text-[9px]">{holderName}</span>
                </div>
              ) : null}
            </div>
            <div className="relative flex flex-col items-center gap-[19px]">
              <img src="/pago/card-brand.png" alt="" className="h-[20.5px] w-[36.5px] object-cover" />
              <div className="relative h-[20.5px] w-[28.3px] overflow-hidden">
                <img
                  src="/pago/card-chip.png"
                  alt=""
                  className="absolute top-[-11.71%] left-[-5.42%] h-[133.63%] w-[112.32%] max-w-none"
                />
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-[6px]">
            <label htmlFor="card-number" className={labelClass}>
              Número de la Tarjeta
            </label>
            <div className="flex w-full items-center gap-[10px] rounded-[16px] bg-[#1c211e] px-4">
              <img src="/pago/credit-card.svg" alt="" width={24} height={24} className="shrink-0" />
              <input
                id="card-number"
                inputMode="numeric"
                autoComplete="off"
                placeholder="4242 4242 4242 4242"
                value={number}
                onChange={(event) => setNumber(formatCardNumber(event.target.value))}
                className="w-full bg-transparent py-[13px] text-[15px] leading-[22px] text-[#f3f6f4] outline-none placeholder:text-[#5f6862]"
              />
            </div>
          </div>

          <div className="flex w-full gap-[10px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
              <label htmlFor="card-expiry" className={labelClass}>
                Expira
              </label>
              <input
                id="card-expiry"
                inputMode="numeric"
                autoComplete="off"
                placeholder="MM / AA"
                value={expiry}
                onChange={(event) => setExpiry(formatExpiry(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
              <label htmlFor="card-cvc" className={labelClass}>
                CVC
              </label>
              <input
                id="card-cvc"
                inputMode="numeric"
                autoComplete="off"
                placeholder="123"
                value={cvc}
                onChange={(event) => setCvc(event.target.value.replace(/\D/g, "").slice(0, 4))}
                className={fieldClass}
              />
            </div>
          </div>
        </>
      ) : (
        <p className="w-full rounded-[16px] bg-[#1c211e] px-4 py-[13px] text-[14px] leading-5 text-[#8e9892]">
          Al pagar te enviaremos a {method} para confirmar la transacción.
        </p>
      )}

      <p className="text-[13px] leading-[18px] text-[#8e9892]">Recibes el QR al confirmar el pago.</p>

      {error ? (
        <p role="alert" className="text-[13px] leading-[18px] text-[#ff8f8f]">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full cursor-pointer items-center justify-center rounded-full bg-[#f3f6f4] py-[15px] text-[16px] leading-[22px] font-semibold text-[#0b0d0c] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? (
          "Procesando pago..."
        ) : (
          <>
            Pagar&nbsp;<span className="font-bold text-[#00913e]">{formatPrice(price)}</span>
          </>
        )}
      </button>
    </form>
  );
}
