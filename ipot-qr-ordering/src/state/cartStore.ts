import { create } from 'zustand';
import { CartItem, SelectedCustomization } from '../models';
import { generateCartItemId } from '../utils/helpers';

interface CartState {
  tableId: string | null;
  items: CartItem[];

  // Actions
  setTableId: (id: string) => void;
  addItem: (
    menuItemId: number,
    name: string,
    basePrice: number,
    customizations: SelectedCustomization[],
    note?: string,
  ) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;

  // Selectors
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  tableId: null,
  items: [],

  setTableId: (id) => set({ tableId: id }),

  addItem: (menuItemId, name, basePrice, customizations, note) => {
    const cartItemId = generateCartItemId(menuItemId, customizations);
    const existing = get().items.find((i) => i.cartItemId === cartItemId);

    if (existing) {
      set((state) => ({
        items: state.items.map((i) =>
          i.cartItemId === cartItemId
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        ),
      }));
    } else {
      const newItem: CartItem = {
        cartItemId,
        menu_item_id: menuItemId,
        name,
        base_price: basePrice,
        quantity: 1,
        customizations,
        customer_note: note,
      };
      set((state) => ({ items: [...state.items, newItem] }));
    }
  },

  removeItem: (cartItemId) =>
    set((state) => ({
      items: state.items.filter((i) => i.cartItemId !== cartItemId),
    })),

  updateQuantity: (cartItemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(cartItemId);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.cartItemId === cartItemId ? { ...i, quantity } : i,
      ),
    }));
  },

  clearCart: () => set({ items: [], tableId: null }),

  getTotalItems: () =>
    get().items.reduce((sum, item) => sum + item.quantity, 0),

  getSubtotal: () =>
    get().items.reduce((sum, item) => {
      const customTotal = item.customizations.reduce(
        (c, opt) => c + opt.price_modifier * opt.quantity,
        0,
      );
      return sum + (item.base_price + customTotal) * item.quantity;
    }, 0),
}));
