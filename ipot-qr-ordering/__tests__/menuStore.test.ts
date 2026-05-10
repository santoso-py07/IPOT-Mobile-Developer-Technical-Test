import { useMenuStore } from '../src/state/menuStore';

// Mock the API
jest.mock('../src/api/client', () => ({
  menuApi: {
    getMenu: jest.fn(),
  },
}));

import { menuApi } from '../src/api/client';
import { MOCK_MENU_RESPONSE } from '../src/api/mockData';

const mockMenuApi = menuApi as jest.Mocked<typeof menuApi>;

describe('useMenuStore', () => {
  beforeEach(() => {
    useMenuStore.setState({
      restaurant: null,
      categories: [],
      items: [],
      searchQuery: '',
      selectedCategoryId: null,
      loadingState: 'idle',
      error: null,
    });
    jest.clearAllMocks();
  });

  it('starts in idle state', () => {
    const { loadingState, items, categories } = useMenuStore.getState();
    expect(loadingState).toBe('idle');
    expect(items).toHaveLength(0);
    expect(categories).toHaveLength(0);
  });

  it('fetches menu successfully', async () => {
    mockMenuApi.getMenu.mockResolvedValueOnce(MOCK_MENU_RESPONSE);
    await useMenuStore.getState().fetchMenu('T001');
    const { loadingState, restaurant, items, categories } = useMenuStore.getState();
    expect(loadingState).toBe('success');
    expect(restaurant?.name).toBe('Sushi Zen');
    expect(items).toHaveLength(4);
    expect(categories).toHaveLength(3);
  });

  it('handles fetch error gracefully', async () => {
    mockMenuApi.getMenu.mockRejectedValueOnce(new Error('Network Error'));
    await useMenuStore.getState().fetchMenu('T001');
    const { loadingState, error } = useMenuStore.getState();
    expect(loadingState).toBe('error');
    expect(error).toBe('Network Error');
  });

  it('sorts categories by sort_order', async () => {
    mockMenuApi.getMenu.mockResolvedValueOnce(MOCK_MENU_RESPONSE);
    await useMenuStore.getState().fetchMenu('T001');
    const { categories } = useMenuStore.getState();
    expect(categories[0].sort_order).toBe(1);
    expect(categories[1].sort_order).toBe(2);
    expect(categories[2].sort_order).toBe(3);
  });

  it('filters items by search query', async () => {
    mockMenuApi.getMenu.mockResolvedValueOnce(MOCK_MENU_RESPONSE);
    await useMenuStore.getState().fetchMenu('T001');

    useMenuStore.getState().setSearchQuery('ramen');
    const filtered = useMenuStore.getState().getFilteredItems();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toBe('Chicken Ramen');
  });

  it('filters items by category', async () => {
    mockMenuApi.getMenu.mockResolvedValueOnce(MOCK_MENU_RESPONSE);
    await useMenuStore.getState().fetchMenu('T001');

    useMenuStore.getState().setSelectedCategory(3); // Drinks
    const filtered = useMenuStore.getState().getFilteredItems();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toBe('Green Tea');
  });

  it('returns all items when no filter applied', async () => {
    mockMenuApi.getMenu.mockResolvedValueOnce(MOCK_MENU_RESPONSE);
    await useMenuStore.getState().fetchMenu('T001');

    useMenuStore.getState().setSelectedCategory(null);
    useMenuStore.getState().setSearchQuery('');
    const filtered = useMenuStore.getState().getFilteredItems();
    expect(filtered).toHaveLength(4);
  });

  it('combines search and category filter', async () => {
    mockMenuApi.getMenu.mockResolvedValueOnce(MOCK_MENU_RESPONSE);
    await useMenuStore.getState().fetchMenu('T001');

    useMenuStore.getState().setSelectedCategory(2); // Main Course
    useMenuStore.getState().setSearchQuery('salmon');
    const filtered = useMenuStore.getState().getFilteredItems();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toBe('Salmon Sashimi');
  });
});
