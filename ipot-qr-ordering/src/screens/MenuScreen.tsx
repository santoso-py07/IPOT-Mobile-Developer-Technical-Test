import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMenuStore } from '../state/menuStore';
import { useCartStore } from '../state/cartStore';
import MenuItemCard from '../components/menu/MenuItemCard';
import { Colors, FontSize, FontWeight, Spacing, Shadow } from '../utils/theme';
import { MenuItem } from '../models';

export default function MenuScreen() {
  const { tableId } = useLocalSearchParams<{ tableId: string }>();
  const router = useRouter();

  const {
    restaurant,
    categories,
    loadingState,
    error,
    searchQuery,
    selectedCategoryId,
    fetchMenu,
    setSearchQuery,
    setSelectedCategory,
    getFilteredItems,
  } = useMenuStore();

  const { getTotalItems, getSubtotal } = useCartStore();

  useEffect(() => {
    if (tableId) fetchMenu(tableId);
  }, [tableId]);

  const filteredItems = getFilteredItems();
  const totalItems = getTotalItems();
  const subtotal = getSubtotal();

  const handleAddItem = useCallback(
    (item: MenuItem) => {
      router.push({
        pathname: '/customization',
        params: { itemId: String(item.id) },
      });
    },
    [router],
  );

  if (loadingState === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading menu…</Text>
      </View>
    );
  }

  if (loadingState === 'error') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Couldn't Load Menu</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => tableId && fetchMenu(tableId)}
          accessibilityLabel="Retry loading menu"
        >
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.restaurantName} accessibilityRole="header">
          {restaurant?.name ?? 'Menu'}
        </Text>
        <Text style={styles.tableLabel}>Table {tableId}</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu…"
          placeholderTextColor={Colors.textDisabled}
          value={searchQuery}
          onChangeText={setSearchQuery}
          accessibilityLabel="Search menu items"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        <TouchableOpacity
          style={[
            styles.categoryTab,
            selectedCategoryId === null && styles.categoryTabActive,
          ]}
          onPress={() => setSelectedCategory(null)}
          accessibilityLabel="All categories"
        >
          <Text
            style={[
              styles.categoryText,
              selectedCategoryId === null && styles.categoryTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryTab,
              selectedCategoryId === cat.id && styles.categoryTabActive,
            ]}
            onPress={() => setSelectedCategory(cat.id)}
            accessibilityLabel={`${cat.name} category`}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategoryId === cat.id && styles.categoryTextActive,
              ]}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Menu Items */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <MenuItemCard item={item} onAddPress={() => handleAddItem(item)} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No items found</Text>
            <Text style={styles.emptySubtext}>Try a different search or category</Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={loadingState === 'loading'}
            onRefresh={() => tableId && fetchMenu(tableId)}
            tintColor={Colors.primary}
          />
        }
      />

      {/* Cart Fab */}
      {totalItems > 0 && (
        <TouchableOpacity
          style={styles.cartFab}
          onPress={() => router.push('/cart')}
          accessibilityLabel={`View cart with ${totalItems} items`}
        >
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{totalItems}</Text>
          </View>
          <Text style={styles.cartFabText}>View Cart</Text>
          <Text style={styles.cartFabPrice}>${subtotal.toFixed(2)}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 60,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  restaurantName: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.white,
  },
  tableLabel: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  searchContainer: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchInput: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  categoryScroll: { backgroundColor: Colors.surface },
  categoryContent: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm },
  categoryTab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 999,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  categoryTextActive: { color: Colors.white },
  listContent: { padding: Spacing.md, paddingBottom: 100 },
  empty: { alignItems: 'center', marginTop: Spacing.xxl },
  emptyText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
  },
  emptySubtext: { fontSize: FontSize.sm, color: Colors.textDisabled, marginTop: Spacing.xs },
  loadingText: { marginTop: Spacing.md, color: Colors.textSecondary, fontSize: FontSize.md },
  errorTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  errorText: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.lg },
  retryButton: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: 12 },
  retryText: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  cartFab: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: Spacing.md,
    right: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    ...Shadow.md,
  },
  cartBadge: {
    backgroundColor: Colors.white,
    borderRadius: 999,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  cartBadgeText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  cartFabText: { flex: 1, color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  cartFabPrice: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.bold },
});
