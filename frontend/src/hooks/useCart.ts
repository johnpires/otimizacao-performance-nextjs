"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addToCart, removeFromCart, updateCartItemQuantity } from "@/app/actions/cart";
import type { Cart, Product } from "@/lib/api";

/**
 * Hook para gerenciar o carrinho com React Query.
 * Usa optimistic updates para UX instantânea.
 */
export function useCart() {
  return useQuery({
    queryKey: ["cart"],
    queryFn: () => fetch("/api/cart").then((r) => r.json()) as Promise<Cart>,
    staleTime: 30 * 1000, // 30 segundos
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productId,
      quantity = 1,
    }: {
      productId: string;
      quantity?: number;
    }) => addToCart(productId, quantity),

    // Optimistic update: atualiza UI antes da resposta do servidor
    onMutate: async ({ productId, quantity = 1 }) => {
      await queryClient.cancelQueries({ queryKey: ["cart"] });
      const previousCart = queryClient.getQueryData<Cart>(["cart"]);

      queryClient.setQueryData<Cart>(["cart"], (old) => {
        if (!old) return old;
        const existingItem = old.items.find(
          (item) => item.product.id === productId
        );

        if (existingItem) {
          return {
            ...old,
            items: old.items.map((item) =>
              item.product.id === productId
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          };
        }

        return old; // item novo — aguarda servidor
      });

      return { previousCart };
    },

    onError: (_, __, context) => {
      // Reverte em caso de erro
      if (context?.previousCart) {
        queryClient.setQueryData(["cart"], context.previousCart);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cartItemId: string) => removeFromCart(cartItemId),

    onMutate: async (cartItemId) => {
      await queryClient.cancelQueries({ queryKey: ["cart"] });
      const previousCart = queryClient.getQueryData<Cart>(["cart"]);

      queryClient.setQueryData<Cart>(["cart"], (old) => {
        if (!old) return old;
        return {
          ...old,
          items: old.items.filter((item) => item.id !== cartItemId),
        };
      });

      return { previousCart };
    },

    onError: (_, __, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(["cart"], context.previousCart);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export function useCartItemCount() {
  const { data: cart } = useCart();
  return cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;
}
