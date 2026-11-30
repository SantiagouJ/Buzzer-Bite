// Loading placeholders that copy the real layout of each screen: same containers, spacing, radii and
// static text, with a pulsing bar wherever the data will appear.
import type { ReactNode } from "react";
import CustomerTabBar from "./customer-tab-bar";

const tabBarClass = "fixed bottom-5 left-1/2 w-[min(360px,calc(100%-40px))] -translate-x-1/2";
const titleClass = "w-full text-[26px] leading-8 font-bold tracking-[-0.3px] text-[#f3f6f4]";
const labelClass = "text-[12px] leading-4 font-medium tracking-[0.35px] text-[#8e9892]";

// A pulsing bar. `h` should match the line-height of the text it stands in for.
export function Bone({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`block animate-pulse rounded-full bg-[#29302b] ${className}`} />;
}

function Status({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

function Chips({ widths }: { widths: string[] }) {
  return (
    <div className="flex gap-2">
      {widths.map((width, index) => (
        <span
          key={index}
          aria-hidden
          className={`h-[30px] animate-pulse rounded-full ${"bg-[#1c211e]"} ${width}`}
        />
      ))}
    </div>
  );
}

// Tabs whose labels are fixed: real text, first one selected, like the loaded screen.
function LabelChips({ labels }: { labels: string[] }) {
  return (
    <div className="flex gap-2">
      {labels.map((label, index) => (
        <span
          key={label}
          className={`rounded-full px-[14px] py-[7px] text-[13px] leading-4 font-semibold whitespace-nowrap ${
            index === 0 ? "bg-[#f3f6f4] text-[#0b0d0c]" : "bg-[#1c211e] text-[#f3f6f4]"
          }`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function SearchBar() {
  return (
    <div className="flex w-full items-center gap-[10px] overflow-hidden rounded-full bg-[#1c211e] px-4 py-[14px]">
      <img src="/inicio/search.svg" alt="" width={19.2} height={19.2} />
      <span className="text-[13px] leading-[18px] text-[#8e9892]">Buscar restaurantes o comida...</span>
    </div>
  );
}

function Stat({ label, valueWidth = "w-8" }: { label: string; valueWidth?: string }) {
  return (
    <div className="flex flex-col gap-1 py-3">
      <Bone className={`h-6 ${valueWidth}`} />
      <p className="text-[12px] leading-4 text-[#8e9892]">{label}</p>
    </div>
  );
}

// Same box as OfferCard: image, optional round logo, title + price, meta row.
export function OfferCardSkeleton({ imageHeight = 112, logo = true }: { imageHeight?: number; logo?: boolean }) {
  return (
    <div aria-hidden className="relative w-full overflow-hidden rounded-[20px] bg-[#1c211e]">
      <div className="relative animate-pulse bg-[#151a17]" style={{ height: imageHeight }}>
        <span className="absolute top-3 right-3 h-[21px] w-16 rounded-full bg-[#29302b]" />
      </div>
      {logo ? (
        <span
          className="absolute left-4 size-[50px] rounded-full border-2 border-[#2ee07a]/40 bg-[#1c211e]"
          style={{ top: imageHeight - 25 }}
        />
      ) : null}
      <div className={`flex flex-col gap-4 px-4 pb-4 ${logo ? "pt-[30px]" : "pt-[17px]"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-[6px]">
            <Bone className="h-[18px] w-40" />
            <Bone className="h-[14px] w-16" />
          </div>
          <img src="/explorar/heart.svg" alt="" width={24} height={24} className="opacity-30" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            <Bone className="h-3 w-14" />
            <Bone className="h-3 w-20" />
          </div>
          <Bone className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}

export function OfferListSkeleton({
  count = 2,
  imageHeight,
  logo,
  label = "Buscando restaurantes",
  className = "flex flex-col gap-[14px]",
}: {
  count?: number;
  imageHeight?: number;
  logo?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <Status label={label} className={className}>
      {Array.from({ length: count }, (_, index) => (
        <OfferCardSkeleton key={index} imageHeight={imageHeight} logo={logo} />
      ))}
    </Status>
  );
}

// Same box as ProfileCard: real gradient banner, avatar slot and title / subtitle.
function ProfileCardSkeleton({
  banner,
  avatar = false,
  children,
}: {
  banner: string;
  avatar?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="relative flex w-full flex-col overflow-hidden rounded-[28px] bg-[#1c211e] shadow-[0px_16px_32px_0px_rgba(0,0,0,0.35)]">
      <div
        className="relative mb-[-5px] h-[118px] w-full shrink-0 overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(145.14deg, rgb(15, 61, 40) 0%, rgb(22, 122, 69) 36%, rgb(11, 42, 28) 80%)",
        }}
      >
        <img
          src={banner}
          alt=""
          className="pointer-events-none absolute top-1/2 left-0 size-[360px] max-w-none -translate-y-1/2 object-cover"
        />
      </div>
      <div className="flex w-full flex-col gap-[18px] px-[22px] pt-[40px] pb-[22px]">
        <div className="flex flex-col gap-2 pt-2">
          <Bone className="h-5 w-44" />
          <div className="flex items-center gap-1">
            <img src="/icons/location-pin-sm.svg" alt="" width={16} height={16} />
            <Bone className="h-[14px] w-28" />
          </div>
        </div>
        {children}
      </div>
      {avatar ? (
        <span className="absolute top-[79px] left-[23px] size-[72px] animate-pulse rounded-full border-4 border-[#1c211e] bg-[#29302b]" />
      ) : null}
    </section>
  );
}

function SummaryCardSkeleton() {
  return (
    <section className="flex w-full flex-col gap-[10px] rounded-[22px] bg-[#1c211e] px-[18px] py-4">
      <Bone className="h-[18px] w-3/4" />
      <div className="flex items-center gap-1">
        <img src="/pack-detail/pin.svg" alt="" width={16} height={16} />
        <Bone className="h-[14px] w-40" />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <img src="/pack-detail/clock.svg" alt="" width={16} height={16} />
          <p className="text-[13px] leading-4 text-[#8a948d]">Recogida</p>
        </div>
        <Bone className="h-[14px] w-24" />
      </div>
      <div className="flex items-center justify-between text-[13px] leading-[18px] text-[#8a948d]">
        <p>Original</p>
        <Bone className="h-[14px] w-14" />
      </div>
      <div className="flex items-center justify-between">
        <p className="text-[13px] leading-[18px] font-semibold text-[#f3f6f4]">Pack</p>
        <Bone className="h-4 w-16 bg-[#2ee07a]/25" />
      </div>
    </section>
  );
}

function ButtonSkeleton({ light = true }: { light?: boolean }) {
  return (
    <span
      aria-hidden
      className={`block h-[52px] w-full animate-pulse rounded-full ${light ? "bg-[#3a423d]" : "bg-[#1c211e]"}`}
    />
  );
}

/* ---------- Customer screens ---------- */

export function HomeSkeleton() {
  return (
    <Status label="Cargando tu inicio" className="relative mx-auto min-h-dvh w-full max-w-[396px]">
      <div className="flex flex-col gap-[22px] px-5 pt-6 pb-28">
        <div className="flex h-12 items-start justify-center">
          <img src="/inicio/logo.svg" alt="" width={48} height={45.7019} />
        </div>
        <div className="flex flex-col gap-[5px]">
          <div className="flex items-center gap-2">
            <span className="text-[26px] leading-8 font-bold tracking-[-0.3px] text-[#f3f6f4]">Bienvenido</span>
            <Bone className="h-7 w-24" />
          </div>
          <p className="text-[15px] leading-[22px] text-[#8e9892]">Descubre el paquete perfecto para ti.</p>
        </div>
        <SearchBar />
        <div className="flex gap-2">
          <LabelChips labels={["Todos"]} />
          <Chips widths={["w-[78px]", "w-[110px]", "w-[60px]"]} />
        </div>
        <OfferListSkeleton />
      </div>
      <CustomerTabBar current="inicio" className={tabBarClass} />
    </Status>
  );
}

export function FavoritesSkeleton() {
  return (
    <Status label="Cargando tus favoritos" className="relative mx-auto min-h-dvh w-full max-w-[396px]">
      <div className="flex flex-col gap-[30px] px-5 pt-6 pb-28">
        <div className="flex flex-col gap-4">
          <h1 className="text-[26px] leading-8 font-bold tracking-[-0.3px] text-[#f3f6f4]">Favoritos</h1>
          <div className="flex gap-[25px]">
            <Stat label="Favoritos" />
            <Stat label="Disponibles" />
            <Stat label="Packs" />
          </div>
          <LabelChips labels={["Todos", "Abiertos", "Cercanos"]} />
        </div>
        <OfferListSkeleton />
      </div>
      <CustomerTabBar current="favoritos" className={tabBarClass} />
    </Status>
  );
}

export function ExploreSkeleton() {
  return (
    <Status
      label="Cargando explorar"
      className="relative mx-auto flex h-dvh w-full max-w-[400px] flex-col gap-[14px] overflow-hidden px-5 pt-5"
    >
      <h1 className="text-[26px] leading-8 font-bold tracking-[-0.3px] text-[#f3f6f4]">Explorar</h1>
      <SearchBar />
      <LabelChips labels={["Lista", "Mapa"]} />
      <p className="text-[15px] leading-[22px] text-[#8e9892]">Restaurantes cerca de ti</p>
      <OfferListSkeleton />
      <CustomerTabBar current="explorar" className="absolute right-5 bottom-5 left-5" />
    </Status>
  );
}

// Store page: ProfileCard, Sorpresa / Fijo chips and pack cards.
export function RestaurantSkeleton() {
  return (
    <Status label="Cargando restaurante" className="flex w-full flex-col items-start gap-[21px]">
      <ProfileCardSkeleton banner="/images/profile-banner-gradient.png" />
      <LabelChips labels={["Sorpresa", "Arreglado"]} />
      <OfferListSkeleton imageHeight={129} logo={false} label="Cargando packs" className="flex w-full flex-col gap-[21px]" />
      <CustomerTabBar current="explorar" className={tabBarClass} />
    </Status>
  );
}

export function PackDetailSkeleton() {
  return (
    <Status label="Cargando pack" className="flex w-full flex-col items-start gap-3">
      <div className="relative h-[144px] w-full animate-pulse rounded-[20px] bg-[#1c211e]">
        <span className="absolute top-3 right-3 h-[26px] w-[74px] rounded-full bg-[#29302b]" />
      </div>
      <Bone className="h-[14px] w-20 bg-[#3aa66a]/30" />
      <Bone className="h-7 w-3/4" />
      <div className="flex items-center gap-1">
        <img src="/pack-detail/pin.svg" alt="" width={16} height={16} />
        <Bone className="h-[14px] w-44" />
      </div>
      <section className="flex w-full flex-col gap-[30px] rounded-[20px] bg-[#1c211e] px-[18px] py-4">
        <div className="flex flex-col gap-[10px]">
          <Bone className="h-5 w-1/2" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-4/5" />
        </div>
        <div className="flex flex-col gap-[10px] text-[13px] leading-[18px]">
          <div className="flex justify-between text-[#8a948d]">
            <span>Original</span>
            <Bone className="h-[14px] w-14" />
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-[#f0f3f1]">Precio del pack</span>
            <Bone className="h-[14px] w-16 bg-[#2ee07a]/25" />
          </div>
        </div>
        <div className="flex flex-col gap-[10px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <img src="/pack-detail/clock.svg" alt="" width={16} height={16} />
              <span className="text-[13px] leading-4 text-[#8a948d]">Recogida</span>
            </div>
            <Bone className="h-[14px] w-24" />
          </div>
          <div className="flex items-center justify-between">
            <Bone className="h-[14px] w-20" />
            <Bone className="h-[14px] w-14" />
          </div>
        </div>
      </section>
      <ButtonSkeleton />
    </Status>
  );
}

const payLabelClass = "text-[12px] leading-4 font-medium tracking-[0.35px] text-[#8e9892]";
const payFieldClass = "w-full rounded-[16px] bg-[#1c211e] px-4 py-[13px] text-[15px] leading-[22px] text-[#5f6862]";

export function PaymentSkeleton() {
  return (
    <Status label="Cargando pago" className="flex w-full flex-col items-start gap-3">
      <SummaryCardSkeleton />
      <LabelChips labels={["Tarjeta", "Nequi", "PSE"]} />
      <span
        aria-hidden
        className="block h-[110px] w-[211px] animate-pulse rounded-[11.5px] bg-gradient-to-br from-[#1d7a5c] to-[#2a9d7a]"
      />
      <div className="flex w-full flex-col gap-[6px]">
        <span className={payLabelClass}>Número de la Tarjeta</span>
        <span className={`${payFieldClass} flex items-center gap-[10px]`}>
          <img src="/pago/credit-card.svg" alt="" width={24} height={24} />
          4242 4242 4242 4242
        </span>
      </div>
      <div className="flex w-full gap-[10px]">
        {[
          ["Expira", "MM / AA"],
          ["CVC", "123"],
        ].map(([label, placeholder]) => (
          <div key={label} className="flex flex-1 flex-col gap-[6px]">
            <span className={payLabelClass}>{label}</span>
            <span className={payFieldClass}>{placeholder}</span>
          </div>
        ))}
      </div>
      <p className="text-[13px] leading-[18px] text-[#8e9892]">Recibes el QR al confirmar el pago.</p>
      <ButtonSkeleton />
    </Status>
  );
}

export function ReservationSkeleton() {
  return (
    <Status label="Cargando reserva" className="flex w-full flex-col items-start gap-3">
      <SummaryCardSkeleton />
      <section className="flex w-full flex-col gap-[6px] rounded-[18px] bg-[#1c211e] px-4 py-[14px]">
        <h2 className="text-[12px] leading-4 font-medium tracking-[0.35px] text-[#8e9892]">En el Restaurante</h2>
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-2/3" />
      </section>
      <ButtonSkeleton />
    </Status>
  );
}

export function QrSkeleton() {
  return (
    <Status label="Cargando código QR" className="flex w-full flex-col items-start gap-4">
      <Bone className="h-8 w-3/5" />
      <Bone className="h-5 w-24" />
      <section className="flex w-full flex-col items-center gap-3 rounded-[22px] bg-[#1c211e] p-5">
        <span aria-hidden className="block size-[240px] animate-pulse rounded-[12px] bg-[#29302b]" />
        <p className="text-[12px] leading-4 font-medium tracking-[0.35px] text-[#8e9892]">CÓDIGO</p>
        <Bone className="h-8 w-40" />
      </section>
      <div className="flex w-full flex-col gap-3 rounded-[22px] bg-[#1c211e] px-4 py-[14px]">
        {["Pack", "Cantidad", "Total", "Recogida", "Dirección"].map((label) => (
          <div key={label} className="flex items-center justify-between gap-4">
            <span className="text-[13px] leading-[18px] text-[#8e9892]">{label}</span>
            <Bone className="h-4 w-24" />
          </div>
        ))}
      </div>
    </Status>
  );
}

export function CustomerProfileSkeleton() {
  return (
    <Status label="Cargando tu perfil" className="flex w-full flex-col items-start gap-4">
      <ProfileCardSkeleton banner="/images/customer-banner-gradient.png">
        <div className="flex gap-[25px]">
          <Stat label="Reservas" />
          <Stat label="Favoritos" />
          <Stat label="Ahorrado" valueWidth="w-12" />
        </div>
      </ProfileCardSkeleton>
      <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.1px] text-[#f3f6f4]">Reservas recientes</h2>
      <div className="flex w-full flex-col gap-4">
        {[0, 1, 2].map((index) => (
          <div key={index} className="flex w-full flex-col gap-2 rounded-[18px] bg-[#1c211e] px-4 py-[14px]">
            <Bone className="h-[18px] w-40" />
            <Bone className="h-[14px] w-28" />
          </div>
        ))}
      </div>
      <span className="flex w-full items-center justify-center rounded-full border border-[#29332e] bg-[#1c211e] py-[15px] text-[15px] leading-[22px] font-semibold text-[#ff8f8f]">
        Cerrar sesión
      </span>
    </Status>
  );
}

/* ---------- Merchant screens ---------- */

const merchantMain = "mx-auto flex w-full max-w-[400px] flex-col items-start gap-3 px-5 pb-28";

function MerchantStats() {
  return (
    <div className="flex h-[68px] w-full items-start gap-[25px] whitespace-nowrap">
      <Stat label="Packs Activos" />
      <Stat label="Vendidos Hoy" />
      <Stat label="Ganancias" valueWidth="w-12" />
    </div>
  );
}

function Field({ label, height = "h-[50px]" }: { label: string; height?: string }) {
  return (
    <div className="flex w-full flex-col gap-2">
      <span className={labelClass}>{label}</span>
      <span aria-hidden className={`block w-full rounded-[18px] bg-[#1c211e] ${height}`} />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <Status label="Cargando tablero" className={`${merchantMain} gap-4 pt-[84px]`}>
      <div className="flex h-12 w-full items-start justify-center">
        <img src="/brand/logo.svg" alt="" width={48} height={45.7019} />
      </div>
      <h1 className={titleClass}>Tablero</h1>
      <MerchantStats />
      <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.1px] text-[#f3f6f4]">Nuevo pack</h2>
      <div className="flex w-full flex-col gap-2">
        <span className={labelClass}>IMAGEN</span>
        <span className="flex h-[196px] w-full flex-col items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-[#1c211e]">
          <img src="/icons/upload.svg" alt="" width={34} height={34} />
          <span className={labelClass}>SUBIR ARCHIVO</span>
        </span>
      </div>
      <div className="flex w-full flex-col gap-2">
        <span className={labelClass}>TIPO DE PAQUETE</span>
        <div className="flex w-full gap-2">
          <span className="flex w-1/2 items-center justify-center rounded-full bg-[#2ee07a] py-4 text-[16px] leading-[22px] font-semibold text-[#0b0d0c]">
            Sorpresa
          </span>
          <span className="flex w-1/2 items-center justify-center rounded-full bg-[#1c211e] py-4 text-[16px] leading-[22px] font-semibold text-white">
            Fijo
          </span>
        </div>
      </div>
      <Field label="PRECIO (COP)" />
      <Field label="CANTIDAD" height="h-[52px]" />
      <Field label="HORA DE RECOGIDA" />
      <ButtonSkeleton />
    </Status>
  );
}

export function MerchantProfileSkeleton() {
  return (
    <Status label="Cargando perfil" className={`${merchantMain} pt-[64px]`}>
      <h1 className={titleClass}>Perfil</h1>
      <ProfileCardSkeleton banner="/images/profile-banner-gradient.png" avatar />
      <div className="px-[9px]">
        <MerchantStats />
      </div>
      <div className="flex w-full items-center justify-between rounded-[18px] bg-[#1c211e] py-3 pr-3 pl-4">
        <span className="text-[15px] leading-5 font-semibold text-[#f3f6f4]">Store open</span>
        <span aria-hidden className="block h-[26px] w-[44px] animate-pulse rounded-full bg-[#29302b]" />
      </div>
      <span className="flex w-full items-center justify-center rounded-full border border-[#29332e] bg-[#1c211e] py-[15px] text-[15px] leading-[22px] font-semibold text-[#ff8f8f]">
        Cerrar sesión
      </span>
    </Status>
  );
}

function PackRowSkeleton() {
  return (
    <div aria-hidden className="flex w-full flex-col gap-[19px] overflow-hidden rounded-[20px] bg-[#1c211e]">
      <div className="relative h-[112px] w-full animate-pulse bg-[#151a17]">
        <span className="absolute top-3 left-3 h-[21px] w-14 rounded-full bg-[#29302b]" />
      </div>
      <div className="flex w-full flex-col gap-4 px-4 pb-4">
        <div className="flex flex-col gap-[6px]">
          <Bone className="h-[18px] w-36" />
          <Bone className="h-[14px] w-14 bg-[#2ee07a]/25" />
        </div>
        <div className="flex justify-between">
          <Bone className="h-3 w-16" />
          <Bone className="h-3 w-20" />
        </div>
        <span className="block h-[6px] w-full rounded-full bg-[#292e2a]" />
      </div>
    </div>
  );
}

// Content below the "Packs" title.
export function PacksListSkeleton() {
  return (
    <Status label="Cargando packs" className="flex w-full flex-col gap-3">
      <LabelChips labels={["Activos", "Agotados"]} />
      <PackRowSkeleton />
      <PackRowSkeleton />
    </Status>
  );
}

// Content below the "Órdenes" title.
export function OrdersListSkeleton() {
  return (
    <Status label="Cargando órdenes" className="flex w-full flex-col gap-3">
      <LabelChips labels={["Pendientes", "Entregadas"]} />
      <span className="flex w-full items-center justify-center gap-[10px] rounded-full bg-[#f3f6f4] py-[15px] text-[16px] leading-[22px] font-semibold text-[#0b0d0c]">
        Escanear código
      </span>
      <div className="flex w-full items-center justify-between">
        <span className="rounded-full bg-[#1c211e] px-[14px] py-[7px] text-[13px] leading-4 font-semibold text-[#f3f6f4]">
          Actualizar
        </span>
        <span className="text-[13px] leading-4 text-[#8e9892]">Actualizar automáticamente</span>
      </div>
      {[0, 1, 2].map((index) => (
        <div key={index} className="flex w-full flex-col gap-2 rounded-[22px] bg-[#1c211e] px-4 py-[14px]">
          <Bone className="h-3 w-20" />
          <div className="flex justify-between">
            <Bone className="h-[18px] w-36" />
            <Bone className="h-4 w-14 bg-[#2ee07a]/25" />
          </div>
          <Bone className="h-[14px] w-44" />
        </div>
      ))}
    </Status>
  );
}

// Content below the "Editar Pack" title.
export function PackEditSkeleton() {
  return (
    <Status label="Cargando pack" className="w-full">
      <div className="flex w-full flex-col gap-[19px] overflow-hidden rounded-[20px] bg-[#1c211e]">
        <div className="relative h-[112px] w-full animate-pulse bg-[#151a17]">
          <span className="absolute top-3 left-3 h-[21px] w-14 rounded-full bg-[#29302b]" />
        </div>
        <div className="flex w-full flex-col gap-[35px] px-4 pb-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-[6px]">
              <Bone className="h-5 w-40" />
              <Bone className="h-[14px] w-14 bg-[#2ee07a]/25" />
            </div>
            <div className="flex justify-between">
              <Bone className="h-3 w-16" />
              <Bone className="h-3 w-20" />
            </div>
            <span className="block h-[6px] w-full rounded-full bg-[#292e2a]" />
          </div>
          <span aria-hidden className="block h-[52px] w-full rounded-[18px] bg-[#151a17]" />
          <div className="flex flex-col gap-[15px]">
            <span className="flex w-full items-center justify-center rounded-full bg-[#fb523f] py-4 text-[16px] leading-[22px] font-semibold text-[#0b0d0c]">
              Borrar Pack
            </span>
            <span className="flex w-full items-center justify-center rounded-full bg-[#f3f6f4] py-4 text-[16px] leading-[22px] font-semibold text-[#0b0d0c]">
              Guardar
            </span>
          </div>
        </div>
      </div>
    </Status>
  );
}

export function PickedUpSkeleton() {
  return (
    <Status
      label="Cargando orden"
      className="flex w-full flex-col items-center gap-[10px] rounded-[22px] bg-[#161a18] p-[18px]"
    >
      <Bone className="h-8 w-28" />
      <Bone className="h-5 w-40" />
      <Bone className="h-5 w-32" />
    </Status>
  );
}

export function MapSkeleton() {
  return (
    <Status label="Cargando el mapa" className="flex w-full flex-col gap-3">
      <h1 className={titleClass}>Marca tu cocina</h1>
      <Bone className="h-5 w-full" />
      <span aria-hidden className="block h-[420px] w-full animate-pulse rounded-[24px] bg-[#1c211e]" />
      <Field label="DIRECCIÓN" />
      <ButtonSkeleton />
    </Status>
  );
}
