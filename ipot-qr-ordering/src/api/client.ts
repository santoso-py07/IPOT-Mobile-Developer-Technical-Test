import axios, { AxiosError, AxiosInstance } from 'axios';
import { MenuResponse, Order, CreateOrderPayload } from '../models';
import { MOCK_MENU_RESPONSE, MOCK_ORDER_RESPONSE } from './mockData';

const BASE_URL = process.env.API_BASE_URL ?? 'https://api.ipot.dev';
const TIMEOUT = Number(process.env.API_TIMEOUT ?? 10000);
const ENABLE_MOCK = process.env.ENABLE_MOCK === 'true';

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ─── Request Interceptor ─────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token here if needed
    return config;
  },
  (error) => Promise.reject(error),
);

// ─── Response Interceptor ────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const message =
      (error.response?.data as { message?: string })?.message ??
      error.message ??
      'An unexpected error occurred';
    return Promise.reject({ message, status: error.response?.status });
  },
);

// ─── API Functions ───────────────────────────────────────────────────────────

export const menuApi = {
  getMenu: async (tableId: string): Promise<MenuResponse> => {
    if (ENABLE_MOCK) {
      await simulateDelay(800);
      return MOCK_MENU_RESPONSE;
    }
    const response = await apiClient.get<MenuResponse>(
      `/api/v1/menu?table_id=${tableId}`,
    );
    return response.data;
  },
};

export const orderApi = {
  createOrder: async (payload: CreateOrderPayload): Promise<Order> => {
    if (ENABLE_MOCK) {
      await simulateDelay(1200);
      return {
        ...MOCK_ORDER_RESPONSE,
        table_id: payload.table_id,
        items: payload.items,
        customer_note: payload.customer_note,
      };
    }
    const response = await apiClient.post<Order>('/api/v1/orders', payload);
    return response.data;
  },

  getOrderStatus: async (orderId: string): Promise<Order> => {
    if (ENABLE_MOCK) {
      await simulateDelay(500);
      return { ...MOCK_ORDER_RESPONSE, id: orderId };
    }
    const response = await apiClient.get<Order>(`/api/v1/orders/${orderId}`);
    return response.data;
  },
};

const simulateDelay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export default apiClient;
