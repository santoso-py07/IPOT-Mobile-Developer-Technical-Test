import { SelectedCustomization } from '../models';

/**
 * Format price to USD string
 */
export const formatPrice = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};

/**
 * Parse QR code data and extract tableId
 * Expected format: ipot://table/{tableId}
 */
export const parseQRCode = (data: string): string | null => {
  try {
    const regex = /^ipot:\/\/table\/([A-Za-z0-9_-]+)$/;
    const match = data.match(regex);
    return match ? match[1] : null;
  } catch {
    return null;
  }
};

/**
 * Generate a stable cart item ID based on item and customizations
 */
export const generateCartItemId = (
  menuItemId: number,
  customizations: SelectedCustomization[],
): string => {
  const customKey = customizations
    .map((c) => `${c.option_id}x${c.quantity}`)
    .sort()
    .join('-');
  return `${menuItemId}_${customKey || 'plain'}`;
};

/**
 * Calculate item total price including customizations
 */
export const calculateItemTotal = (
  basePrice: number,
  customizations: SelectedCustomization[],
  quantity: number,
): number => {
  const customTotal = customizations.reduce(
    (sum, c) => sum + c.price_modifier * c.quantity,
    0,
  );
  return (basePrice + customTotal) * quantity;
};

/**
 * Get human-readable label for order status
 */
export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    pending: 'Order Received',
    confirmed: 'Order Confirmed',
    preparing: 'Being Prepared',
    ready: 'Ready to Serve',
    served: 'Served!',
  };
  return labels[status] ?? status;
};

/**
 * Get status step index for progress display (0-4)
 */
export const getStatusStep = (status: string): number => {
  const steps = ['pending', 'confirmed', 'preparing', 'ready', 'served'];
  return steps.indexOf(status);
};
