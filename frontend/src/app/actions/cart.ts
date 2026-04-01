"use server";

import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";

/**
 * Server Actions para o carrinho.
 * Rodam no servidor — sem API route intermediária.
 */

function getSessionId(): string {
  const sessionId = cookies().get("session")?.value;
  if (!sessionId) throw new Error("Session not found");
  return sessionId;
}

export async function addToCart(productId: string, quantity: number = 1) {
  const sessionId = getSessionId();

  // Importação dinâmica do Prisma (só no servidor)
  const { db } = await import("@/lib/db");

  await db.cartItem.upsert({
    where: {
      sessionId_productId: { sessionId, productId },
    },
    create: { sessionId, productId, quantity },
    update: { quantity: { increment: quantity } },
  });

  // Invalida o cache do carrinho deste usuário
  revalidateTag(`cart-${sessionId}`);

  return { success: true };
}

export async function removeFromCart(cartItemId: string) {
  const sessionId = getSessionId();
  const { db } = await import("@/lib/db");

  await db.cartItem.delete({ where: { id: cartItemId } });
  revalidateTag(`cart-${sessionId}`);

  return { success: true };
}

export async function updateCartItemQuantity(
  cartItemId: string,
  quantity: number
) {
  const sessionId = getSessionId();

  if (quantity <= 0) {
    return removeFromCart(cartItemId);
  }

  const { db } = await import("@/lib/db");
  await db.cartItem.update({
    where: { id: cartItemId },
    data: { quantity },
  });

  revalidateTag(`cart-${sessionId}`);
  return { success: true };
}

export async function clearCart() {
  const sessionId = getSessionId();
  const { db } = await import("@/lib/db");

  await db.cartItem.deleteMany({ where: { sessionId } });
  revalidateTag(`cart-${sessionId}`);

  return { success: true };
}
