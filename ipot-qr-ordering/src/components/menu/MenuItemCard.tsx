import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { MenuItem } from '../../models';
import { formatPrice } from '../../utils/helpers';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../utils/theme';

interface Props {
  item: MenuItem;
  onAddPress: () => void;
}

export default function MenuItemCard({ item, onAddPress }: Props) {
  return (
    <View style={styles.card} accessibilityRole="button">
      <View style={styles.content}>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>
          <View style={styles.footer}>
            <Text style={styles.price}>{formatPrice(item.price)}</Text>
            {item.customization_groups.length > 0 && (
              <Text style={styles.customizable}>Customizable</Text>
            )}
          </View>
        </View>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>🍽</Text>
          </View>
        )}
      </View>
      <TouchableOpacity
        style={styles.addButton}
        onPress={onAddPress}
        accessibilityLabel={`Add ${item.name} to cart`}
        accessibilityRole="button"
      >
        <Text style={styles.addButtonText}>+ Add</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    ...Shadow.sm,
  },
  content: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  info: { flex: 1 },
  name: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  description: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  footer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  price: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  customizable: {
    fontSize: FontSize.xs,
    color: Colors.secondary,
    backgroundColor: '#FFF0EB',
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: FontWeight.medium,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.border,
  },
  imagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: { fontSize: 32 },
  addButton: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  addButtonText: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
    fontSize: FontSize.sm,
  },
});
