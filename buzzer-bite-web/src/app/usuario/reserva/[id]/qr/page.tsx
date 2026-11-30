import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Suspense } from "react";
import BackButton from "../../../../../components/back-button";
import CustomerTabBar from "../../../../../components/customer-tab-bar";
import { formatPrice, pickupLabel } from "../../../../../components/offer-format";
import RefreshButton from "../../../../../components/refresh-button";
import { buzzerFetch } from "../../../../../lib/buzzer-api";
import { shortPickupCode } from "../../../../../lib/pickup-code";
import { requireConsumer } from "../../../session";

type ReservationPageProps = {
  params: Promise<{ id: string }>;
};

const statusLabels: Record<string, string> = {
  RESERVED: "Reservada · muéstrale este código a la tienda",
  CLAIMED: "Completada · ya recogiste este pack",
  CANCELLED: "Cancelada",
  EXPIRED: "Vencida",
};

function record(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function formatPickupDay(value: string) {
  const day = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return "";
  const date = new Date(`${day}T12:00:00-05:00`);
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

async function ReservationContent({ params }: ReservationPageProps) {
  const { id } = await params;
  await requireConsumer();

  const orderRes = await buzzerFetch(`/orders/${encodeURIComponent(id)}`);
  if (orderRes?.status === 404 || orderRes?.status === 400) notFound();
  const order = record(orderRes?.ok ? await orderRes.json().catch(() => null) : null);
  if (!order || typeof order.id !== "string") {
    return (
      <p role="alert" className="text-[13px] leading-[18px] text-[#ff8f8f]">
        No se pudo cargar la reserva.
      </p>
    );
  }

  const pack = record(order.pack);
  const packId = text(pack?.id);
  // The order only embeds the pack; the pack endpoint adds the store for the address.
  const packRes = packId ? await buzzerFetch(`/packs/${encodeURIComponent(packId)}`) : null;
  const fullPack = record(packRes?.ok ? await packRes.json().catch(() => null) : null);
  const store = record(fullPack?.store);

  const code = text(order.verification_code);
  const status = text(order.status);
  const active = status === "RESERVED" && code !== "";
  const qr = active
    ? await QRCode.toDataURL(code, { margin: 1, width: 240, color: { dark: "#0b0d0c", light: "#f3f6f4" } })
    : null;

  const quantity = Number(order.quantity) || 1;
  const total = Number(order.total_price);
  const hours = pickupLabel(text(pack?.pickup_start) || null, text(pack?.pickup_end) || null);
  const day = formatPickupDay(text(pack?.pickup_date));

  const details = [
    { label: "Pack", value: text(pack?.title) || "Pack" },
    { label: "Cantidad", value: String(quantity) },
    { label: "Total", value: Number.isFinite(total) ? formatPrice(total) : "" },
    { label: "Recogida", value: [day, hours].filter(Boolean).join(" · ") },
    { label: "Dirección", value: text(store?.address) },
  ].filter((item) => item.value);

  return (
    <>
      <h1 className="w-full text-[26px] leading-8 font-bold tracking-[-0.3px] text-[#f3f6f4]">
        {text(store?.name) || "Tu reserva"}
      </h1>
      <p className="text-[14px] leading-5 text-[#8e9892]">{statusLabels[status] ?? status}</p>

      {active && qr ? (
        <section
          aria-label="Código de recogida"
          className="flex w-full flex-col items-center gap-3 rounded-[22px] bg-[#1c211e] p-5"
        >
          <img src={qr} alt="Código QR de recogida" width={240} height={240} className="rounded-[12px]" />
          <p className="text-[12px] leading-4 font-medium tracking-[0.35px] text-[#8e9892]">CÓDIGO</p>
          <p className="font-mono text-[28px] leading-8 font-bold tracking-[3px] text-[#f3f6f4]">
            {shortPickupCode(code)}
          </p>
        </section>
      ) : null}

      <dl className="flex w-full flex-col gap-3 rounded-[22px] bg-[#1c211e] px-4 py-[14px]">
        {details.map((item) => (
          <div key={item.label} className="flex items-start justify-between gap-4">
            <dt className="text-[13px] leading-[18px] text-[#8e9892]">{item.label}</dt>
            <dd className="text-right text-[14px] leading-5 font-semibold text-[#f3f6f4]">{item.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export default function ReservationPage({ params }: ReservationPageProps) {
  return (
    <main className="min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[396px] flex-col items-start gap-4 px-5 pt-6 pb-28">
        <BackButton fallbackHref="/usuario/perfil" />
        {/* polling silencioso: cuando la tienda entrega la orden, la pantalla se actualiza sola */}
        <RefreshButton hidden />
        <Suspense
          fallback={<p className="text-[15px] leading-[22px] text-[#8e9892]">Cargando reserva...</p>}
        >
          <ReservationContent params={params} />
        </Suspense>
      </div>
      <CustomerTabBar
        current="perfil"
        linkCurrent
        className="fixed bottom-5 left-1/2 w-[min(360px,calc(100%-40px))] -translate-x-1/2"
      />
    </main>
  );
}
