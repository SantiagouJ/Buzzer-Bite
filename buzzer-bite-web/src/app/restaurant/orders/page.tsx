import Link from "next/link";
import { Suspense } from "react";
import RefreshButton from "../../../components/refresh-button";
import { buzzerFetch } from "../../../lib/buzzer-api";
import { shortPickupCode } from "../../../lib/pickup-code";
import type { ApiOrder } from "../../../types/order";
import { OrdersListSkeleton } from "../../../components/skeletons";
import { requireMerchant } from "../session";

function formatPrice(value: number | string) {
  const numeric = Number(value ?? 0);
  return `$${numeric.toLocaleString("es-CO")}`;
}

function formatPickupWindow(start?: string, end?: string) {
  if (!start || !end) return "Hoy";
  const formatHour = (timeStr: string) => {
    const hour = Number(String(timeStr).split(":")[0] ?? 0);
    if (hour === 0) return "12 AM";
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return "12 PM";
    return `${hour - 12} PM`;
  };
  return `${formatHour(start)}-${formatHour(end)}`;
}

type OrdersPageProps = {
  searchParams: Promise<{ status?: string }>;
};

const tabs = [
  { key: "pending", label: "Pendientes", href: "/restaurant/orders" },
  {
    key: "claimed",
    label: "Entregadas",
    href: "/restaurant/orders?status=claimed",
  },
] as const;

function formatClaimedAt(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

// Pending = RESERVED orders waiting for the customer; delivered = CLAIMED orders, newest first.
async function OrdersContent({ searchParams }: OrdersPageProps) {
  await requireMerchant();
  const { status } = await searchParams;
  const currentTab = status === "claimed" ? "claimed" : "pending";

  const response = await buzzerFetch("/orders");
  const data = response?.ok ? await response.json().catch(() => null) : null;
  const allOrders = Array.isArray(data) ? (data as ApiOrder[]) : null;
  const visibleOrders = allOrders
    ? currentTab === "pending"
      ? allOrders.filter((order) => order.status === "RESERVED")
      : allOrders
          .filter((order) => order.status === "CLAIMED")
          .sort((a, b) =>
            (b.claimed_at ?? "").localeCompare(a.claimed_at ?? ""),
          )
    : null;

  return (
    <>
      <div
        role="tablist"
        aria-label="Filtrar órdenes"
        className="flex items-start gap-2"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            role="tab"
            aria-selected={currentTab === tab.key}
            className={`rounded-full px-[14px] py-[7px] text-[13px] font-semibold leading-4 whitespace-nowrap ${
              currentTab === tab.key
                ? "bg-[#f3f6f4] text-[#0b0d0c]"
                : "bg-[#1c211e] text-[#f3f6f4]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {currentTab === "pending" && (
        <Link
          href="/restaurant/orders/scan"
          className="flex w-full items-center justify-center gap-[10px] rounded-full bg-[#f3f6f4] py-[15px] text-[16px] font-semibold leading-[22px] text-[#0b0d0c]"
        >
          <img src="/icons/scan.svg" alt="" width={24} height={24} />
          <span>Escanear código</span>
        </Link>
      )}

      {/* polling cada 25 s para que las reservas nuevas aparezcan sin recargar */}
      <RefreshButton defaultAuto />

      {visibleOrders === null && (
        <p
          role="alert"
          className="text-[13px] font-normal leading-[18px] text-[#ff8f8f]"
        >
          No se pudieron consultar las órdenes del servidor
        </p>
      )}

      {visibleOrders?.length === 0 && (
        <p className="text-[14px] font-normal leading-5 text-[#8e9892]">
          {currentTab === "pending"
            ? "No hay órdenes por entregar en este momento"
            : "Todavía no has entregado órdenes"}
        </p>
      )}

      {visibleOrders && visibleOrders.length > 0 && (
        <section
          aria-label={
            currentTab === "pending"
              ? "Órdenes por entregar"
              : "Órdenes entregadas"
          }
          className="flex w-full flex-col items-start gap-3"
        >
          {visibleOrders.map((order) => {
            const customerName = order.consumer?.full_name || "Cliente Buzzer";
            const windowText = formatPickupWindow(
              order.pack?.pickup_start,
              order.pack?.pickup_end,
            );

            return (
              <article
                key={order.id}
                className="flex w-full flex-col items-start gap-2 rounded-[22px] bg-[#1c211e] px-4 py-[14px]"
              >
                <p className="font-mono text-[12px] font-medium leading-4 tracking-[0.35px] text-[#8e9892]">
                  {shortPickupCode(order.verification_code)}
                </p>
                <div className="flex w-full items-start justify-between gap-3 font-semibold">
                  <h2 className="min-w-0 truncate text-[16px] leading-[22px] tracking-[-0.1px] text-[#f3f6f4]">
                    {order.pack?.title || "Pack"} · x{order.quantity}
                  </h2>
                  <p className="shrink-0 text-[15px] leading-5 text-[#2ee07a]">
                    {formatPrice(order.total_price)}
                  </p>
                </div>
                <p className="text-[13px] font-normal leading-[18px] text-[#8e9892]">
                  {currentTab === "pending"
                    ? `${customerName} · ${windowText}`
                    : [customerName, formatClaimedAt(order.claimed_at)]
                        .filter(Boolean)
                        .join(" · Entregada ")}
                </p>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}

export default function RestaurantOrdersPage({
  searchParams,
}: OrdersPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-[400px] flex-col items-start gap-3 px-5 pt-[84px] pb-28">
      <h1 className="w-full text-[26px] font-bold leading-8 tracking-[-0.3px] text-[#f3f6f4]">
        Órdenes
      </h1>
      <Suspense fallback={<OrdersListSkeleton />}>
        <OrdersContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
