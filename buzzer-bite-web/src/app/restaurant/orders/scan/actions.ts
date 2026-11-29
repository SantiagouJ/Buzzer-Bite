"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { buzzerFetch } from "../../../../lib/buzzer-api";
import { normalizePickupCode, SHORT_CODE_LENGTH } from "../../../../lib/pickup-code";

export type ClaimState = { error: string | null };

type Candidate = { id: string; status: string; verification_code: string };

// Accepts the full code from the QR or the short code the customer reads aloud,
// finds the matching order among this store's orders and claims it.
export async function claimByCode(_previous: ClaimState, formData: FormData): Promise<ClaimState> {
  const code = normalizePickupCode(String(formData.get("verificationCode") ?? ""));
  if (code.length < SHORT_CODE_LENGTH) {
    return { error: `Escribe al menos ${SHORT_CODE_LENGTH} caracteres del código.` };
  }

  const response = await buzzerFetch("/orders");
  const data = response?.ok ? await response.json().catch(() => null) : null;
  if (!Array.isArray(data)) return { error: "No se pudieron consultar las órdenes." };

  const matches = (data as Candidate[]).filter(
    (order) =>
      typeof order?.verification_code === "string" &&
      order.verification_code.toLowerCase().startsWith(code),
  );

  if (matches.length === 0) return { error: "Ese código no corresponde a ninguna orden de tu tienda." };
  const reserved = matches.filter((order) => order.status === "RESERVED");
  if (reserved.length === 0) return { error: "Esta orden ya fue entregada o no está activa." };
  if (reserved.length > 1) return { error: "Hay más de una orden con ese inicio. Escanea el QR." };

  const order = reserved[0];
  const claim = await buzzerFetch(`/orders/${encodeURIComponent(order.id)}/claim`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ verification_code: order.verification_code }),
  });
  if (!claim?.ok) return { error: "No se pudo entregar la orden. Intenta de nuevo." };

  revalidatePath("/restaurant/orders");
  revalidatePath("/restaurant");
  redirect(`/restaurant/orders/picked-up?orderId=${encodeURIComponent(order.id)}`);
}
