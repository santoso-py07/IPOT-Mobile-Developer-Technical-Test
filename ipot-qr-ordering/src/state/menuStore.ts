import { create } from 'zustand';
import { Category, MenuItem, Restaurant, LoadingState } from '../models';
import { menuApi } from '../api/client';

interface MenuState {
  restaurant: Restaurant | null;
  categories: Category[];
  items: MenuItem[];
  searchQuery: string;
  selectedCategoryId: number | null;
  loadingState: LoadingState;
  error: string | null;

  // Actions
  fetchMenu: (tableId: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (categoryId: number | null) => void;

  // Selectors
  getFilteredItems: () => MenuItem[];
}

export const useMenuStore = create<MenuState>((set, get) => ({
  restaurant: null,
  categories: [],
  items: [],
  searchQuery: '',
  selectedCategoryId: null,
  loadingState: 'idle',
  error: null,

  fetchMenu: async (tableId) => {
    set({ loadingState: 'loading', error: null });
    try {
      const data = await menuApi.getMenu(tableId);
      const sortedCategories = [...data.categories].sort(
        (a, b) => a.sort_order - b.sort_order,
      );
      set({
        restaurant: data.restaurant,
        categories: sortedCategories,
        items: data.items,
        selectedCategoryId: sortedCategories[0]?.id ?? null,
        loadingState: 'success',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to load menu';
      set({ loadingState: 'error', error: message });
    }
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  setSelectedCategory: (categoryId) =>
    set({ selectedCategoryId: categoryId }),

  getFilteredItems: () => {
    const { items, searchQuery, selectedCategoryId } = get();
    return items.filter((item) => {
      const matchesCategory =
        selectedCategoryId == null || item.category_id === selectedCategoryId;
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  },
}));
