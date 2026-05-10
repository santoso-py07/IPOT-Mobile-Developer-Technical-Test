import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Colors } from '../src/utils/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: 'Scan QR Code', headerShown: false }}
        />
        <Stack.Screen
          name="menu"
          options={{ title: 'Menu', headerBackTitle: 'Scan' }}
        />
        <Stack.Screen
          name="customization"
          options={{ title: 'Customize', presentation: 'modal' }}
        />
        <Stack.Screen
          name="cart"
          options={{ title: 'My Cart' }}
        />
        <Stack.Screen
          name="order-tracking"
          options={{
            title: 'Order Status',
            headerBackVisible: false,
            gestureEnabled: false,
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}
