import { create } from 'zustand';
import { Order, CreateOrderPayload, LoadingState } from '../models';
import { orderApi } from '../api/client';

interface OrderState {
  currentOrder: Order | null;
  loadingState: LoadingState;
  error: string | null;
  pollingInterval: ReturnType<typeof setInterval> | null;

  // Actions
  submitOrder: (payload: CreateOrderPayload) => Promise<Order | null>;
  startPolling: (orderId: string) => void;
  stopPolling: () => void;
  clearOrder: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  currentOrder: null,
  loadingState: 'idle',
  error: null,
  pollingInterval: null,

  submitOrder: async (payload) => {
    set({ loadingState: 'loading', error: null });
    try {
      const order = await orderApi.createOrder(payload);
      set({ currentOrder: order, loadingState: 'success' });
      return order;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to submit order';
      set({ loadingState: 'error', error: message });
      return null;
    }
  },

  startPolling: (orderId) => {
    // Clear any existing polling
    get().stopPolling();

    const interval = setInterval(async () => {
      try {
        const order = await orderApi.getOrderStatus(orderId);
        set({ currentOrder: order });
        // Stop polling when order is served
        if (order.status === 'served') {
          get().stopPolling();
        }
      } catch {
        // Silent fail on polling errors
      }
    }, 5000); // Poll every 5 seconds

    set({ pollingInterval: interval });
  },

  stopPolling: () => {
    const { pollingInterval } = get();
    if (pollingInterval) {
      clearInterval(pollingInterval);
      set({ pollingInterval: null });
    }
  },

  clearOrder: () => {
    get().stopPolling();
    set({ currentOrder: null, loadingState: 'idle', error: null });
  },
}));
