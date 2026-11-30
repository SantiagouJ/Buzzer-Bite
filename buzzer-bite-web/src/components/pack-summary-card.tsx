import { formatPrice } from "./offer-format";

function formatClock(value: string) {
  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return "";
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

// Pack summary shown on the payment and reservation screens.
export default function PackSummaryCard({
  title,
  address,
  pickupStart,
  pickupEnd,
  originalPrice,
  price,
}: {
  title: string;
  address: string;
  pickupStart: string;
  pickupEnd: string;
  originalPrice: number;
  price: number;
}) {
  const start = formatClock(pickupStart);
  const end = formatClock(pickupEnd);

  return (
    <section className="flex w-full flex-col gap-[10px] rounded-[22px] bg-[#1c211e] px-[18px] py-4">
      <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.1px] text-[#f3f6f4]">{title}</h2>
      {address ? (
        <div className="flex items-center gap-1">
          <img src="/pack-detail/pin.svg" alt="" width={16} height={16} className="shrink-0" />
          <p className="text-[13px] leading-[18px] text-[#8a948d]">{address}</p>
        </div>
      ) : null}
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
      {Number.isFinite(originalPrice) && originalPrice > 0 ? (
        <div className="flex w-full items-start justify-between text-[13px] text-[#8a948d]">
          <p className="leading-[18px]">Original</p>
          <p className="leading-5 line-through">{formatPrice(originalPrice)}</p>
        </div>
      ) : null}
      <div className="flex w-full items-center justify-between font-semibold">
        <p className="text-[13px] leading-[18px] text-[#f3f6f4]">Pack</p>
        <p className="text-[15px] leading-5 text-[#2ee07a]">{formatPrice(price)}</p>
      </div>
    </section>
  );
}
