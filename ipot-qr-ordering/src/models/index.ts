// ─── Restaurant & Menu ───────────────────────────────────────────────────────

export interface Restaurant {
  id: string;
  name: string;
  table_id: string;
}

export interface Category {
  id: number;
  name: string;
  sort_order: number;
}

export interface CustomizationOption {
  id: number;
  name: string;
  price_modifier: number;
}

export interface CustomizationGroup {
  id: number;
  name: string;
  required: boolean;
  max_selections: number;
  options: CustomizationOption[];
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category_id: number;
  image_url: string | null;
  customization_groups: CustomizationGroup[];
}

export interface MenuResponse {
  restaurant: Restaurant;
  categories: Category[];
  items: MenuItem[];
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export interface SelectedCustomization {
  option_id: number;
  option_name: string;
  price_modifier: number;
  quantity: number;
}

export interface CartItem {
  cartItemId: string; // unique id for this cart entry
  menu_item_id: number;
  name: string;
  base_price: number;
  quantity: number;
  customizations: SelectedCustomization[];
  customer_note?: string;
}

// ─── Order ────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'served';

export interface OrderItemPayload {
  menu_item_id: number;
  quantity: number;
  customizations: { option_id: number; quantity: number }[];
}

export interface CreateOrderPayload {
  table_id: string;
  items: OrderItemPayload[];
  customer_note: string;
}

export interface Order {
  id: string;
  table_id: string;
  status: OrderStatus;
  items: OrderItemPayload[];
  customer_note: string;
  estimated_time?: number; // minutes
  created_at: string;
}

// ─── API ──────────────────────────────────────────────────────────────────────

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
