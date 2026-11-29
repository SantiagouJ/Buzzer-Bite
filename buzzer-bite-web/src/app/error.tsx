"use client";

import Link from "next/link";

export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[396px] flex-col items-start justify-center gap-4 bg-[#101311] px-5 text-[#f3f6f4]">
      <h1 className="text-[22px] leading-7 font-bold">No pudimos cargar esta pantalla</h1>
      <p className="text-[14px] leading-5 text-[#8e9892]">
        El servidor no respondió. Puede estar despertando; espera unos segundos y vuelve a intentar.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="flex w-full cursor-pointer items-center justify-center rounded-full bg-[#f3f6f4] py-[15px] text-[16px] leading-[22px] font-semibold text-[#0b0d0c]"
      >
        Reintentar
      </button>
      <Link href="/login" className="text-[14px] leading-5 text-[#8e9892] underline">
        Volver a iniciar sesión
      </Link>
    </main>
  );
}
