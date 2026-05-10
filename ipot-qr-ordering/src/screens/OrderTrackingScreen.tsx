import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useOrderStore } from '../state/orderStore';
import { getStatusLabel, getStatusStep } from '../utils/helpers';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../utils/theme';
import { OrderStatus } from '../models';

const ORDER_STEPS: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'served'];

const STATUS_EMOJI: Record<OrderStatus, string> = {
  pending: '⏳',
  confirmed: '✅',
  preparing: '👨‍🍳',
  ready: '🔔',
  served: '🎉',
};

export default function OrderTrackingScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const { currentOrder, startPolling, stopPolling, clearOrder } = useOrderStore();

  useEffect(() => {
    if (orderId) startPolling(orderId);
    return () => stopPolling();
  }, [orderId]);

  const handleNewOrder = () => {
    clearOrder();
    router.replace('/');
  };

  const currentStatus = currentOrder?.status ?? 'pending';
  const currentStep = getStatusStep(currentStatus);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Order ID */}
      <View style={styles.headerCard}>
        <Text style={styles.headerEmoji}>{STATUS_EMOJI[currentStatus as OrderStatus]}</Text>
        <Text style={styles.statusTitle}>{getStatusLabel(currentStatus)}</Text>
        <Text style={styles.orderId}>Order #{orderId}</Text>
        {currentOrder?.estimated_time && currentStatus !== 'ready' && currentStatus !== 'served' && (
          <View style={styles.etaBadge}>
            <Text style={styles.etaText}>
              ⏱ Estimated: {currentOrder.estimated_time} min
            </Text>
          </View>
        )}
      </View>

      {/* Progress Steps */}
      <View style={styles.stepsCard}>
        <Text style={styles.sectionTitle}>Order Progress</Text>
        {ORDER_STEPS.map((step, index) => {
          const isDone = index <= currentStep;
          const isCurrent = index === currentStep;
          return (
            <View key={step} style={styles.stepRow}>
              <View style={styles.stepIndicatorCol}>
                <View
                  style={[
                    styles.stepDot,
                    isDone && styles.stepDotDone,
                    isCurrent && styles.stepDotCurrent,
                  ]}
                >
                  {isDone && !isCurrent && (
                    <Text style={styles.stepCheckmark}>✓</Text>
                  )}
                  {isCurrent && <View style={styles.stepDotInner} />}
                </View>
                {index < ORDER_STEPS.length - 1 && (
                  <View
                    style={[styles.stepLine, index < currentStep && styles.stepLineDone]}
                  />
                )}
              </View>
              <View style={styles.stepInfo}>
                <Text
                  style={[
                    styles.stepLabel,
                    isDone && styles.stepLabelDone,
                    isCurrent && styles.stepLabelCurrent,
                  ]}
                >
                  {getStatusLabel(step)}
                </Text>
                <Text style={styles.stepEmoji}>{STATUS_EMOJI[step]}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Table Info */}
      {currentOrder && (
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Order Details</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Table</Text>
            <Text style={styles.infoValue}>{currentOrder.table_id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Items</Text>
            <Text style={styles.infoValue}>{currentOrder.items.length}</Text>
          </View>
          {currentOrder.customer_note ? (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Note</Text>
              <Text style={styles.infoValue}>{currentOrder.customer_note}</Text>
            </View>
          ) : null}
        </View>
      )}

      {/* Polling notice */}
      {currentStatus !== 'served' && (
        <Text style={styles.pollingNote}>
          🔄 Status updates automatically every 5 seconds
        </Text>
      )}

      {/* New Order button when served */}
      {currentStatus === 'served' && (
        <TouchableOpacity
          style={styles.newOrderButton}
          onPress={handleNewOrder}
          accessibilityLabel="Start a new order"
        >
          <Text style={styles.newOrderText}>Start New Order</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  headerCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  headerEmoji: { fontSize: 56, marginBottom: Spacing.sm },
  statusTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  orderId: {
    fontSize: FontSize.md,
    color: 'rgba(255,255,255,0.8)',
  },
  etaBadge: {
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  etaText: { color: Colors.white, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  stepsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    minHeight: 50,
  },
  stepIndicatorCol: {
    width: 32,
    alignItems: 'center',
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  stepDotCurrent: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepDotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.white,
  },
  stepCheckmark: { color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold },
  stepLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.border,
    marginVertical: 2,
  },
  stepLineDone: { backgroundColor: Colors.success },
  stepInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  stepLabel: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textDisabled,
  },
  stepLabelDone: { color: Colors.textSecondary },
  stepLabelCurrent: {
    color: Colors.textPrimary,
    fontWeight: FontWeight.semibold,
  },
  stepEmoji: { fontSize: 20 },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  infoLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  infoValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  pollingNote: {
    textAlign: 'center',
    fontSize: FontSize.sm,
    color: Colors.textDisabled,
    marginBottom: Spacing.lg,
  },
  newOrderButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadow.md,
  },
  newOrderText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
});
