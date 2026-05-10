import { parseQRCode, formatPrice, calculateItemTotal, getStatusStep, generateCartItemId } from '../src/utils/helpers';
import { useCartStore } from '../src/state/cartStore';
import { SelectedCustomization } from '../src/models';

// ─── Helper Tests ─────────────────────────────────────────────────────────────

describe('parseQRCode', () => {
  it('returns tableId for valid ipot QR format', () => {
    expect(parseQRCode('ipot://table/T001')).toBe('T001');
    expect(parseQRCode('ipot://table/ABC-123')).toBe('ABC-123');
  });

  it('returns null for invalid QR codes', () => {
    expect(parseQRCode('https://google.com')).toBeNull();
    expect(parseQRCode('ipot://menu/T001')).toBeNull();
    expect(parseQRCode('')).toBeNull();
    expect(parseQRCode('random text')).toBeNull();
  });
});

describe('formatPrice', () => {
  it('formats price with dollar sign and 2 decimals', () => {
    expect(formatPrice(5.99)).toBe('$5.99');
    expect(formatPrice(0)).toBe('$0.00');
    expect(formatPrice(16.9)).toBe('$16.90');
    expect(formatPrice(100)).toBe('$100.00');
  });
});

describe('calculateItemTotal', () => {
  it('calculates total with no customizations', () => {
    expect(calculateItemTotal(10, [], 1)).toBe(10);
    expect(calculateItemTotal(10, [], 3)).toBe(30);
  });

  it('calculates total with customizations and quantity', () => {
    const customizations: SelectedCustomization[] = [
      { option_id: 1, option_name: 'Truffle Salt', price_modifier: 1.5, quantity: 1 },
      { option_id: 2, option_name: 'Extra Spicy', price_modifier: 1.0, quantity: 1 },
    ];
    // base 10 + 1.5 + 1.0 = 12.5, x 2 = 25
    expect(calculateItemTotal(10, customizations, 2)).toBe(25);
  });
});

describe('getStatusStep', () => {
  it('returns correct step index', () => {
    expect(getStatusStep('pending')).toBe(0);
    expect(getStatusStep('confirmed')).toBe(1);
    expect(getStatusStep('preparing')).toBe(2);
    expect(getStatusStep('ready')).toBe(3);
    expect(getStatusStep('served')).toBe(4);
    expect(getStatusStep('unknown')).toBe(-1);
  });
});

describe('generateCartItemId', () => {
  it('generates same id for same item and customizations', () => {
    const customizations: SelectedCustomization[] = [
      { option_id: 1, option_name: 'Sea Salt', price_modifier: 0, quantity: 1 },
    ];
    const id1 = generateCartItemId(1, customizations);
    const id2 = generateCartItemId(1, customizations);
    expect(id1).toBe(id2);
  });

  it('generates different id for different customizations', () => {
    const c1: SelectedCustomization[] = [
      { option_id: 1, option_name: 'Sea Salt', price_modifier: 0, quantity: 1 },
    ];
    const c2: SelectedCustomization[] = [
      { option_id: 2, option_name: 'Truffle Salt', price_modifier: 1.5, quantity: 1 },
    ];
    expect(generateCartItemId(1, c1)).not.toBe(generateCartItemId(1, c2));
  });

  it('generates plain suffix when no customizations', () => {
    const id = generateCartItemId(5, []);
    expect(id).toBe('5_plain');
  });
});

// ─── Cart Store Tests ─────────────────────────────────────────────────────────

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
  });

  it('starts with empty cart', () => {
    const { items } = useCartStore.getState();
    expect(items).toHaveLength(0);
  });

  it('adds item to cart', () => {
    const { addItem, items } = useCartStore.getState();
    addItem(1, 'Edamame', 5.99, [], 'no salt');
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].name).toBe('Edamame');
  });

  it('increments quantity when same item added twice', () => {
    const { addItem } = useCartStore.getState();
    addItem(1, 'Edamame', 5.99, []);
    addItem(1, 'Edamame', 5.99, []);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
  });

  it('removes item from cart', () => {
    const { addItem } = useCartStore.getState();
    addItem(1, 'Edamame', 5.99, []);
    const { items, removeItem } = useCartStore.getState();
    removeItem(items[0].cartItemId);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('updates quantity correctly', () => {
    const { addItem } = useCartStore.getState();
    addItem(1, 'Edamame', 5.99, []);
    const { items, updateQuantity } = useCartStore.getState();
    updateQuantity(items[0].cartItemId, 5);
    expect(useCartStore.getState().items[0].quantity).toBe(5);
  });

  it('removes item when quantity set to 0', () => {
    const { addItem } = useCartStore.getState();
    addItem(1, 'Edamame', 5.99, []);
    const { items, updateQuantity } = useCartStore.getState();
    updateQuantity(items[0].cartItemId, 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('calculates subtotal correctly with customizations', () => {
    const { addItem } = useCartStore.getState();
    const customizations: SelectedCustomization[] = [
      { option_id: 2, option_name: 'Truffle Salt', price_modifier: 1.5, quantity: 1 },
    ];
    addItem(1, 'Edamame', 5.99, customizations);
    const { updateQuantity, items } = useCartStore.getState();
    updateQuantity(items[0].cartItemId, 2);

    const subtotal = useCartStore.getState().getSubtotal();
    // (5.99 + 1.50) * 2 = 14.98
    expect(subtotal).toBeCloseTo(14.98, 2);
  });

  it('getTotalItems counts quantity sum', () => {
    const { addItem } = useCartStore.getState();
    addItem(1, 'Edamame', 5.99, []);
    addItem(2, 'Salmon Sashimi', 16.99, [
      { option_id: 4, option_name: 'Regular', price_modifier: 0, quantity: 1 },
    ]);
    const { updateQuantity, items } = useCartStore.getState();
    updateQuantity(items[0].cartItemId, 3);

    expect(useCartStore.getState().getTotalItems()).toBe(4); // 3 + 1
  });

  it('clears cart completely', () => {
    const { addItem } = useCartStore.getState();
    addItem(1, 'Edamame', 5.99, []);
    addItem(2, 'Ramen', 14.99, []);
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().tableId).toBeNull();
  });
});
