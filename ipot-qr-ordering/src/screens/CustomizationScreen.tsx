import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMenuStore } from '../state/menuStore';
import { useCartStore } from '../state/cartStore';
import { SelectedCustomization, CustomizationOption } from '../models';
import { formatPrice } from '../utils/helpers';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../utils/theme';

export default function CustomizationScreen() {
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  const router = useRouter();

  const { items } = useMenuStore();
  const { addItem } = useCartStore();

  const item = useMemo(
    () => items.find((i) => i.id === Number(itemId)),
    [items, itemId],
  );

  // selections: groupId -> Set of option IDs selected
  const [selections, setSelections] = useState<Record<number, Set<number>>>(
    {},
  );
  const [note, setNote] = useState('');

  if (!item) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Item not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const toggleOption = (
    groupId: number,
    option: CustomizationOption,
    maxSelections: number,
  ) => {
    setSelections((prev) => {
      const current = new Set(prev[groupId] ?? []);
      if (current.has(option.id)) {
        current.delete(option.id);
      } else {
        if (maxSelections === 1) {
          // Radio behavior
          current.clear();
          current.add(option.id);
        } else if (current.size < maxSelections) {
          current.add(option.id);
        } else {
          Alert.alert(
            'Max Selections',
            `You can only select up to ${maxSelections} options.`,
          );
          return prev;
        }
      }
      return { ...prev, [groupId]: current };
    });
  };

  const validateSelections = (): boolean => {
    for (const group of item.customization_groups) {
      if (group.required) {
        const sel = selections[group.id];
        if (!sel || sel.size === 0) {
          Alert.alert(
            'Required Selection',
            `Please choose an option for "${group.name}".`,
          );
          return false;
        }
      }
    }
    return true;
  };

  const calculateExtraPrice = (): number => {
    let extra = 0;
    for (const group of item.customization_groups) {
      const sel = selections[group.id];
      if (!sel) continue;
      for (const option of group.options) {
        if (sel.has(option.id)) extra += option.price_modifier;
      }
    }
    return extra;
  };

  const handleAddToCart = () => {
    if (!validateSelections()) return;

    const customizations: SelectedCustomization[] = [];
    for (const group of item.customization_groups) {
      const sel = selections[group.id];
      if (!sel) continue;
      for (const option of group.options) {
        if (sel.has(option.id)) {
          customizations.push({
            option_id: option.id,
            option_name: option.name,
            price_modifier: option.price_modifier,
            quantity: 1,
          });
        }
      }
    }

    addItem(item.id, item.name, item.price, customizations, note);
    router.back();
  };

  const extraPrice = calculateExtraPrice();
  const totalPrice = item.price + extraPrice;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Item Header */}
        <View style={styles.itemHeader}>
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>🍽</Text>
          </View>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemDescription}>{item.description}</Text>
          <Text style={styles.basePrice}>{formatPrice(item.price)}</Text>
        </View>

        {/* Customization Groups */}
        {item.customization_groups.map((group) => (
          <View key={group.id} style={styles.group}>
            <View style={styles.groupHeader}>
              <Text style={styles.groupName}>{group.name}</Text>
              <View style={styles.groupBadge}>
                <Text style={styles.groupBadgeText}>
                  {group.required ? 'Required' : 'Optional'} · max {group.max_selections}
                </Text>
              </View>
            </View>
            {group.options.map((option) => {
              const selected = selections[group.id]?.has(option.id) ?? false;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[styles.option, selected && styles.optionSelected]}
                  onPress={() => toggleOption(group.id, option, group.max_selections)}
                  accessibilityLabel={`${option.name}${option.price_modifier > 0 ? `, +${formatPrice(option.price_modifier)}` : ''}`}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                >
                  <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                    {selected && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={[styles.optionName, selected && styles.optionNameSelected]}>
                    {option.name}
                  </Text>
                  {option.price_modifier > 0 && (
                    <Text style={styles.optionPrice}>
                      +{formatPrice(option.price_modifier)}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}

        {/* Note */}
        <View style={styles.group}>
          <Text style={styles.groupName}>Special Request</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="e.g. No onion, extra sauce…"
            placeholderTextColor={Colors.textDisabled}
            value={note}
            onChangeText={setNote}
            multiline
            maxLength={200}
            accessibilityLabel="Special request for this item"
          />
        </View>
      </ScrollView>

      {/* Add to Cart Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddToCart}
          accessibilityLabel={`Add to cart for ${formatPrice(totalPrice)}`}
        >
          <Text style={styles.addButtonText}>Add to Cart</Text>
          <Text style={styles.addButtonPrice}>{formatPrice(totalPrice)}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centered: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xl,
  },
  errorText: { fontSize: FontSize.lg, color: Colors.textSecondary, marginBottom: Spacing.md },
  backLink: { color: Colors.primary, fontSize: FontSize.md },
  scroll: { paddingBottom: 120 },
  itemHeader: {
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  imagePlaceholderText: { fontSize: 48 },
  itemName: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  itemDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  basePrice: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  group: {
    backgroundColor: Colors.surface,
    marginTop: Spacing.sm,
    padding: Spacing.md,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  groupName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  groupBadge: {
    backgroundColor: Colors.background,
    borderRadius: 6,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
  },
  groupBadgeText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  optionSelected: { backgroundColor: Colors.primaryLight, borderRadius: BorderRadius.sm },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  checkmark: { color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold },
  optionName: { flex: 1, fontSize: FontSize.md, color: Colors.textPrimary },
  optionNameSelected: { fontWeight: FontWeight.medium },
  optionPrice: {
    fontSize: FontSize.sm,
    color: Colors.secondary,
    fontWeight: FontWeight.semibold,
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
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  addButtonText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  addButtonPrice: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
});
