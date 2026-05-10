import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '../state/cartStore';
import { useOrderStore } from '../state/orderStore';
import { CartItem } from '../models';
import { formatPrice } from '../utils/helpers';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../utils/theme';

export default function CartScreen() {
  const router = useRouter();
  const { items, tableId, updateQuantity, removeItem, getSubtotal, clearCart } = useCartStore();
  const { submitOrder, loadingState } = useOrderStore();
  const [customerNote, setCustomerNote] = useState('');

  const subtotal = getSubtotal();
  const isSubmitting = loadingState === 'loading';

  const handleSubmitOrder = async () => {
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items before placing an order.');
      return;
    }
    if (!tableId) {
      Alert.alert('Error', 'Table ID not found. Please scan the QR code again.');
      return;
    }

    Alert.alert(
      'Place Order',
      `Submit order for ${formatPrice(subtotal)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            const payload = {
              table_id: tableId,
              items: items.map((cartItem) => ({
                menu_item_id: cartItem.menu_item_id,
                quantity: cartItem.quantity,
                customizations: cartItem.customizations.map((c) => ({
                  option_id: c.option_id,
                  quantity: c.quantity,
                })),
              })),
              customer_note: customerNote,
            };

            const order = await submitOrder(payload);
            if (order) {
              clearCart();
              router.replace(`/order-tracking?orderId=${order.id}`);
            }
          },
        },
      ],
    );
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItem}>
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemName}>{item.name}</Text>
        {item.customizations.length > 0 && (
          <Text style={styles.cartItemCustomizations}>
            {item.customizations.map((c) => c.option_name).join(', ')}
          </Text>
        )}
        {item.customer_note ? (
          <Text style={styles.cartItemNote}>Note: {item.customer_note}</Text>
        ) : null}
        <Text style={styles.cartItemPrice}>
          {formatPrice((item.base_price + item.customizations.reduce((s, c) => s + c.price_modifier, 0)) * item.quantity)}
        </Text>
      </View>

      <View style={styles.quantityControl}>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => updateQuantity(item.cartItemId, item.quantity - 1)}
          accessibilityLabel={`Decrease quantity of ${item.name}`}
        >
          <Text style={styles.quantityButtonText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.quantityText}>{item.quantity}</Text>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => updateQuantity(item.cartItemId, item.quantity + 1)}
          accessibilityLabel={`Increase quantity of ${item.name}`}
        >
          <Text style={styles.quantityButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={() => removeItem(item.cartItemId)}
        accessibilityLabel={`Remove ${item.name} from cart`}
        style={styles.removeButton}
      >
        <Text style={styles.removeText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtext}>Add items from the menu to get started</Text>
        <TouchableOpacity style={styles.browseButton} onPress={() => router.back()}>
          <Text style={styles.browseButtonText}>Browse Menu</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.cartItemId}
        renderItem={renderCartItem}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          <View style={styles.noteSection}>
            <Text style={styles.noteLabel}>Order Note (Optional)</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="e.g. No MSG please, allergy info…"
              placeholderTextColor={Colors.textDisabled}
              value={customerNote}
              onChangeText={setCustomerNote}
              multiline
              maxLength={300}
              accessibilityLabel="Order note"
            />
          </View>
        }
      />

      {/* Summary + Submit */}
      <View style={styles.footer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmitOrder}
          disabled={isSubmitting}
          accessibilityLabel="Place order"
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? 'Placing Order…' : 'Place Order'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, paddingBottom: 180 },
  cartItem: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  cartItemInfo: { flex: 1 },
  cartItemName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  cartItemCustomizations: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  cartItemNote: {
    fontSize: FontSize.xs,
    color: Colors.secondary,
    marginTop: 2,
    fontStyle: 'italic',
  },
  cartItemPrice: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginTop: Spacing.xs,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: FontSize.lg,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
    lineHeight: 20,
  },
  quantityText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    minWidth: 24,
    textAlign: 'center',
  },
  removeButton: { padding: Spacing.xs },
  removeText: { fontSize: FontSize.md, color: Colors.textSecondary },
  noteSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  noteLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  noteInput: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    ...Shadow.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  summaryLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  summaryValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  submitButtonDisabled: { backgroundColor: Colors.textDisabled },
  submitButtonText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.background,
  },
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptySubtext: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  browseButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  browseButtonText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});
