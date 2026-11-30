"use client";

import { useOrigin } from "./use-nearby-stores";

function distanceKm(from: { latitude: number; longitude: number }, to: { latitude: number; longitude: number }) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = radians(to.latitude - from.latitude);
  const dLng = radians(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Distance from the customer (GPS or home city) to the store, using the cached location.
export default function PackDistance({
  cityLatitude,
  cityLongitude,
  storeLatitude,
  storeLongitude,
}: {
  cityLatitude: number;
  cityLongitude: number;
  storeLatitude: number;
  storeLongitude: number;
}) {
  const origin = useOrigin(cityLatitude, cityLongitude);
  if (!origin || !Number.isFinite(storeLatitude) || !Number.isFinite(storeLongitude)) return null;

  return (
    <div className="flex items-center gap-1">
      <img src="/pack-detail/pin.svg" alt="" width={16} height={16} className="shrink-0" />
      <p className="text-[13px] leading-4 text-[#8a948d]">
        {distanceKm(origin, { latitude: storeLatitude, longitude: storeLongitude }).toFixed(1)} km
      </p>
    </div>
  );
}
