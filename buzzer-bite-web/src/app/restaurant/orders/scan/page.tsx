import Link from "next/link";
import QrScanner from "../../../../components/qr-scanner";
import { requireMerchant } from "../../session";

export default async function ScanOrderQrPage() {
  await requireMerchant();

  return (
    <main className="mx-auto flex w-full max-w-[400px] flex-col items-start gap-5 px-[22px] pt-[84px] pb-28">
      <Link
        href="/restaurant/orders"
        className="flex items-center justify-center gap-2 text-[16px] font-medium leading-4 tracking-[0.35px] text-[#f0f3f1]"
      >
        <img src="/icons/back-circle.svg" alt="" width={24} height={24} />
        <span>Atrás</span>
      </Link>

      <h1 className="w-full text-[26px] font-bold leading-8 tracking-[-0.3px] text-[#f3f6f4]">
        Escanear código QR
      </h1>

      <QrScanner />
    </main>
  );
}
