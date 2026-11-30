import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CustomerTabBar from "../../../../components/customer-tab-bar";
import PackSummaryCard from "../../../../components/pack-summary-card";
import RefreshButton from "../../../../components/refresh-button";
import { buzzerFetch } from "../../../../lib/buzzer-api";
import { requireConsumer } from "../../session";
import { ReservationSkeleton } from "../../../../components/skeletons";

type ReservationPageProps = {
  params: Promise<{ id: string }>;
};

const closedStatus: Record<string, string> = {
  CLAIMED: "Ya recogiste este pack.",
  CANCELLED: "Esta reserva fue cancelada.",
  EXPIRED: "Esta reserva venció.",
};

function record(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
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
  // The order only embeds the pack; the pack endpoint adds the store name and address.
  const packRes = packId ? await buzzerFetch(`/packs/${encodeURIComponent(packId)}`) : null;
  const store = record(record(packRes?.ok ? await packRes.json().catch(() => null) : null)?.store);

  const quantity = Number(order.quantity) || 1;
  const packTitle = text(pack?.title) || "Pack";
  const title = [quantity > 1 ? `${quantity} × ${packTitle}` : packTitle, text(store?.name)]
    .filter(Boolean)
    .join(" de ");
  const status = text(order.status);
  const surprise = /sorpresa/i.test(packTitle);

  return (
    <>
      <PackSummaryCard
        title={title}
        address={text(store?.address)}
        pickupStart={text(pack?.pickup_start)}
        pickupEnd={text(pack?.pickup_end)}
        originalPrice={Number(pack?.original_price) * quantity}
        price={Number(order.total_price) || 0}
      />

      {status === "RESERVED" ? (
        <>
          <section className="flex w-full flex-col gap-[6px] rounded-[18px] bg-[#1c211e] px-4 py-[14px] text-[#8e9892]">
            <h2 className="text-[12px] leading-4 font-medium tracking-[0.35px]">En el Restaurante</h2>
            <p className="text-[15px] leading-[22px]">
              Llega en el horario. Muestra el QR al staff.{surprise ? " El pack es sorpresa." : ""}
            </p>
          </section>
          <Link
            href={`/usuario/reserva/${order.id}/qr`}
            className="flex w-full items-center justify-center rounded-full bg-[#f3f6f4] py-[15px] text-[16px] leading-[22px] font-semibold text-[#0b0d0c]"
          >
            Ver código QR
          </Link>
        </>
      ) : (
        <p className="w-full rounded-[18px] bg-[#1c211e] px-4 py-[14px] text-[15px] leading-[22px] text-[#8e9892]">
          {closedStatus[status] ?? "Esta reserva ya no está activa."}
        </p>
      )}
    </>
  );
}

export default function ReservationPage({ params }: ReservationPageProps) {
  return (
    <main className="min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[400px] flex-col items-start gap-3 px-5 pt-6 pb-28">
        <h1 className="w-full text-[26px] leading-8 font-bold tracking-[-0.3px] text-[#f3f6f4]">Tu Reserva</h1>
        {/* polling silencioso: cuando la tienda entrega la orden, la pantalla se actualiza sola */}
        <RefreshButton hidden />
        <Suspense fallback={<ReservationSkeleton />}>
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
