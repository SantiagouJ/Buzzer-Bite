"use server";

import { revalidatePath } from "next/cache";
import { authFetch, getToken } from "../../../../lib/buzzer-api";
import { getCurrentUser } from "../../../../lib/roles";

export type ReserveResult =
  | { ok: true; orderId: string }
  | { ok: false; error: string };

export async function reservePack(packId: string, quantity: number): Promise<ReserveResult> {
  const token = await getToken();
  const user = token ? await getCurrentUser(token) : null;
  if (!token || !user || user.role !== "consumer") {
    return { ok: false, error: "Tu sesión expiró. Vuelve a iniciar sesión." };
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, error: "Elige al menos 1 unidad." };
  }

  const response = await authFetch(token, "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ consumer_id: user.id, pack_id: packId, quantity }),
  });

  if (!response) return { ok: false, error: "No se pudo conectar con el servidor." };
  if (response.status === 401) return { ok: false, error: "Tu sesión expiró. Vuelve a iniciar sesión." };
  if (response.status === 409) {
    return { ok: false, error: "Ya no quedan suficientes unidades de este pack." };
  }
  if (!response.ok) return { ok: false, error: "No se pudo crear la reserva." };

  const order = await response.json().catch(() => null);
  if (typeof order?.id !== "string") return { ok: false, error: "No se pudo crear la reserva." };

  revalidatePath("/usuario/perfil");
  return { ok: true, orderId: order.id };
}
