"use client";

import { useCallback, useEffect, useState } from "react";
import {
  exploreFavorites,
  nearbyStores,
  setStoreFavorite,
  type ExploreFavorite,
  type ExploreStore,
} from "../app/usuario/explorar/actions";

export type Origin = {
  latitude: number;
  longitude: number;
  source: "gps" | "city";
};

type StoresResult = {
  origin: Origin;
  ok: boolean;
  stores: ExploreStore[];
};

// Cached across client navigations (module state) and page reloads (sessionStorage),
// so customer screens do not show "Buscando tu ubicación..." every time they mount.
const ORIGIN_KEY = "buzzer-origin";
const ORIGIN_MAX_AGE_MS = 5 * 60_000;
const SAME_PLACE_KM = 0.1;

let cachedOrigin: (Origin & { at: number }) | null = null;
let cachedStores: StoresResult | null = null;
let cachedFavorites: ExploreFavorite[] | null = null;

function readStoredOrigin() {
  if (cachedOrigin) return cachedOrigin;
  try {
    const raw = sessionStorage.getItem(ORIGIN_KEY);
    const value = raw ? JSON.parse(raw) : null;
    if (
      value &&
      Number.isFinite(value.latitude) &&
      Number.isFinite(value.longitude) &&
      (value.source === "gps" || value.source === "city") &&
      Number.isFinite(value.at)
    ) {
      cachedOrigin = value;
    }
  } catch {
    // Storage can be blocked (private mode); the GPS lookup still runs.
  }
  return cachedOrigin;
}

function storeOrigin(origin: Origin) {
  const previous = cachedOrigin;
  // Keep the same object when the user barely moved, so screens do not refetch stores.
  if (
    previous &&
    previous.source === origin.source &&
    distanceKm(previous, origin) < SAME_PLACE_KM
  ) {
    previous.at = Date.now();
  } else {
    cachedOrigin = { ...origin, at: Date.now() };
  }
  try {
    sessionStorage.setItem(ORIGIN_KEY, JSON.stringify(cachedOrigin));
  } catch {
    // Ignore: the in-memory cache still works for this tab.
  }
  return cachedOrigin!;
}

function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLng = radians(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function useOrigin(latitude: number, longitude: number) {
  // Module state is empty on the server and on the first load, so hydration stays consistent.
  const [origin, setOrigin] = useState<Origin | null>(() => cachedOrigin);

  useEffect(() => {
    let cancelled = false;
    const stored = readStoredOrigin();
    if (stored) {
      queueMicrotask(() => {
        if (!cancelled) setOrigin(stored);
      });
      if (Date.now() - stored.at < ORIGIN_MAX_AGE_MS) {
        return () => {
          cancelled = true;
        };
      }
    }

    const apply = (next: Origin) => {
      const saved = storeOrigin(next);
      if (!cancelled) setOrigin(saved);
    };
    const fallBackToCity = () => {
      // Do not replace a known GPS position with the city center just because a refresh failed.
      if (stored?.source === "gps") return;
      apply({ latitude, longitude, source: "city" });
    };

    if (!navigator.geolocation) {
      queueMicrotask(fallBackToCity);
      return () => {
        cancelled = true;
      };
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        apply({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          source: "gps",
        }),
      fallBackToCity,
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );

    return () => {
      cancelled = true;
    };
  }, [latitude, longitude]);

  return origin;
}

export function useFavorites() {
  const [favorites, setFavoritesState] = useState<ExploreFavorite[]>(() => cachedFavorites ?? []);
  const setFavorites = useCallback((next: ExploreFavorite[]) => {
    cachedFavorites = next;
    setFavoritesState(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void exploreFavorites().then((next) => {
      if (!cancelled) setFavorites(next);
    });
    return () => {
      cancelled = true;
    };
  }, [setFavorites]);

  return [favorites, setFavorites] as const;
}

export async function toggleStoreFavorite(
  userId: string,
  storeId: string,
  favorites: ExploreFavorite[],
) {
  const current = favorites.find((favorite) => favorite.storeId === storeId) ?? null;
  const result = await setStoreFavorite({ userId, storeId, favoriteId: current?.id ?? null });
  if (!result.ok) return null;
  const others = favorites.filter((favorite) => favorite.storeId !== storeId);
  return result.favorite ? [...others, result.favorite] : others;
}

function sameOrigin(a: Origin, b: Origin) {
  return a === b || (a.latitude === b.latitude && a.longitude === b.longitude);
}

export function useNearbyStores(latitude: number, longitude: number) {
  const origin = useOrigin(latitude, longitude);
  const [favorites, setFavorites] = useFavorites();
  const [result, setResult] = useState<StoresResult | null>(() => cachedStores);

  useEffect(() => {
    if (!origin) return;
    let cancelled = false;
    // Show the cached list right away and refresh it in the background.
    void nearbyStores(origin.latitude, origin.longitude).then((next) => {
      if (cancelled) return;
      const fresh = { origin, ok: next.ok, stores: next.stores };
      if (next.ok) cachedStores = fresh;
      setResult(fresh);
    });
    return () => {
      cancelled = true;
    };
  }, [origin]);

  const current =
    result !== null && origin !== null && sameOrigin(result.origin, origin) ? result : null;

  return {
    origin,
    stores: result?.stores ?? [],
    loaded: current !== null,
    loadError: current !== null && !current.ok,
    favorites,
    setFavorites,
  };
}
