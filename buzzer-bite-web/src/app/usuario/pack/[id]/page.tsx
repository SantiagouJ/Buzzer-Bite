import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BackButton from "../../../../components/back-button";
import { formatPrice } from "../../../../components/offer-format";
import PackDistance from "../../../../components/pack-distance";
import { buzzerFetch } from "../../../../lib/buzzer-api";
import { isPackOnSale } from "../../../../lib/pack-expiry";
import { requireConsumer } from "../../session";
import { PackDetailSkeleton } from "../../../../components/skeletons";

type PackPageProps = {
  params: Promise<{ id: string }>;
};

function record(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function formatClock(value: string) {
  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return "";
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

async function PackContent({ params }: PackPageProps) {
  const { id } = await params;
  const { center } = await requireConsumer();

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

  const store = record(pack.store);
  const stock = Number(pack.stock) || 0;
  const onSale = isPackOnSale(pack);
  const originalPrice = Number(pack.original_price);
  const discountPrice = Number(pack.discount_price);
  const start = formatClock(text(pack.pickup_start));
  const end = formatClock(text(pack.pickup_end));
  const imageUrl = text(pack.image_url) || text(store?.image_url);
  const description = text(pack.description);

  return (
    <div className="flex w-full flex-col items-start gap-3">
      <div className="relative h-[144px] w-full overflow-hidden rounded-[20px] bg-[#1c211e]">
        {imageUrl ? <img src={imageUrl} alt="" className="absolute inset-0 size-full object-cover" /> : null}
        {onSale ? (
          <span className="absolute top-3 right-3 flex h-[26px] items-center gap-1 rounded-full bg-[#f3f6f4] pr-3 pl-[11px]">
            <img src="/pack-detail/bag.svg" alt="" width={16} height={16} className="shrink-0" />
            <span className="text-[13px] leading-4 font-medium whitespace-nowrap text-[#101311]">Solo {stock}</span>
          </span>
        ) : null}
      </div>

      {text(store?.category) ? (
        <p className="text-[13px] leading-[18px] font-medium text-[#3aa66a]">{text(store?.category)}</p>
      ) : null}
      <h1 className="w-full text-[26px] leading-8 font-bold tracking-[-0.4px] text-[#f0f3f1]">
        {text(store?.name) || "Restaurante"}
      </h1>
      {text(store?.address) ? (
        <div className="flex items-center gap-1">
          <img src="/pack-detail/pin.svg" alt="" width={16} height={16} className="shrink-0" />
          <p className="text-[13px] leading-[18px] text-[#8a948d]">{text(store?.address)}</p>
        </div>
      ) : null}

      <section className="flex w-full flex-col gap-[30px] rounded-[20px] bg-[#1c211e] px-[18px] py-4">
        <div className="flex w-full flex-col gap-[10px] leading-[22px]">
          <h2 className="text-[17px] font-semibold tracking-[-0.1px] text-[#f0f3f1]">{text(pack.title) || "Pack"}</h2>
          {description ? <p className="text-[15px] text-[#8a948d]">{description}</p> : null}
        </div>

        <dl className="flex w-full flex-col gap-[10px] text-[13px]">
          {Number.isFinite(originalPrice) && originalPrice > 0 ? (
            <div className="flex w-full items-start justify-between text-[#8a948d]">
              <dt className="leading-[18px]">Original</dt>
              <dd className="leading-5 line-through">{formatPrice(originalPrice)}</dd>
            </div>
          ) : null}
          <div className="flex w-full items-start justify-between leading-[18px]">
            <dt className="font-semibold text-[#f0f3f1]">Precio del pack</dt>
            <dd className="font-medium text-[#2ee07a]">
              {Number.isFinite(discountPrice) ? formatPrice(discountPrice) : "Sin precio"}
            </dd>
          </div>
        </dl>

        <div className="flex w-full flex-col gap-[10px]">
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-1">
              <img src="/pack-detail/clock.svg" alt="" width={16} height={16} className="shrink-0" />
              <p className="text-[13px] leading-4 text-[#8a948d]">Recogida</p>
            </div>
            {start && end ? (
              <p className="text-[13px] leading-5 text-[#8a948d]">
                {start} a {end}
              </p>
            ) : null}
          </div>
          <PackDistance
            cityLatitude={center.latitude}
            cityLongitude={center.longitude}
            storeLatitude={Number(store?.latitude)}
            storeLongitude={Number(store?.longitude)}
          />
        </div>
      </section>

      {onSale ? (
        <Link
          href={`/usuario/pack/${pack.id}/pago`}
          className="flex w-full items-center justify-center rounded-full bg-[#f3f6f4] py-[15px] text-[16px] leading-[22px] font-semibold text-[#0b0d0c]"
        >
          Reservar Pack
        </Link>
      ) : (
        <p className="w-full text-center text-[14px] leading-5 text-[#8e9892]">
          Este pack ya no está disponible.
        </p>
      )}
    </div>
  );
}

export default function PackPage({ params }: PackPageProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[400px] flex-col items-start gap-5 px-[22px] pt-6 pb-[22px]">
      <BackButton fallbackHref="/usuario/explorar" />
      <Suspense fallback={<PackDetailSkeleton />}>
        <PackContent params={params} />
      </Suspense>
    </main>
  );
}
