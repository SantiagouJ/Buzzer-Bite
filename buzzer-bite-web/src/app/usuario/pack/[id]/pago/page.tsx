import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import PackSummaryCard from "../../../../../components/pack-summary-card";
import PaymentForm from "../../../../../components/payment-form";
import { buzzerFetch } from "../../../../../lib/buzzer-api";
import { isPackOnSale } from "../../../../../lib/pack-expiry";
import { requireConsumer } from "../../../session";
import { PaymentSkeleton } from "../../../../../components/skeletons";

type PaymentPageProps = {
  params: Promise<{ id: string }>;
};

function record(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

// /auth/me does not return full_name, but orders and favorites embed the user with it.
async function customerName(userId: string) {
  for (const path of ["/orders", "/favorites"]) {
    const response = await buzzerFetch(path);
    const data = response?.ok ? await response.json().catch(() => null) : null;
    if (!Array.isArray(data)) continue;
    for (const item of data) {
      const owner = record(record(item)?.consumer) ?? record(record(item)?.user);
      const name = text(owner?.full_name).trim();
      if (owner?.id === userId && name) return name;
    }
  }
  return "";
}

async function PaymentContent({ params }: PaymentPageProps) {
  const { id } = await params;
  const { userId } = await requireConsumer();

  const response = await buzzerFetch(`/packs/${encodeURIComponent(id)}`);
  if (response?.status === 404 || response?.status === 400) notFound();
  const pack = record(response?.ok ? await response.json().catch(() => null) : null);
  if (!pack || typeof pack.id !== "string") {
    return (
      <p role="alert" className="text-[13px] leading-[18px] text-[#ff8f8f]">
        No se pudo cargar el pack.
      </p>
    );
  }
  // A pack that sold out or expired meanwhile goes back to its detail, which explains why.
  if (!isPackOnSale(pack)) redirect(`/usuario/pack/${pack.id}`);

  const store = record(pack.store);
  const originalPrice = Number(pack.original_price);
  const price = Number(pack.discount_price) || 0;
  const title = [text(pack.title) || "Pack", text(store?.name)].filter(Boolean).join(" de ");

  return (
    <>
      <PackSummaryCard
        title={title}
        address={text(store?.address)}
        pickupStart={text(pack.pickup_start)}
        pickupEnd={text(pack.pickup_end)}
        originalPrice={originalPrice}
        price={price}
      />

      <PaymentForm packId={pack.id} price={price} holderName={await customerName(userId)} />
    </>
  );
}

export default function PaymentPage({ params }: PaymentPageProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[400px] flex-col items-start gap-3 px-5 pt-6 pb-5">
      <h1 className="w-full text-[26px] leading-8 font-bold tracking-[-0.3px] text-[#f3f6f4]">Pago</h1>
      <p className="w-full text-[15px] leading-[22px] text-[#8e9892]">Confirma el pack y paga para reservarlo.</p>
      <Suspense fallback={<PaymentSkeleton />}>
        <PaymentContent params={params} />
      </Suspense>
    </main>
  );
}
