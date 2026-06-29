import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Alert,
} from 'react-native';
import { apiService } from '../services/api.service';

interface InventoryItem {
  id: string;
  product_code: string;
  product_name: any;
  quantity_on_hand: string;
  quantity_reserved: string;
  reorder_point: string;
}

export const InventoryScreen: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const data = await apiService.getInventory();
      setItems(data.data || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInventory();
    setRefreshing(false);
  };

  const getStockStatus = (quantity: string, reorderPoint: string): { color: string; label: string } => {
    const qty = parseFloat(quantity);
    const reorder = parseFloat(reorderPoint);
    if (qty <= 0) return { color: '#e74c3c', label: 'Out of Stock' };
    if (qty <= reorder) return { color: '#f39c12', label: 'Low Stock' };
    return { color: '#27ae60', label: 'In Stock' };
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <Text style={styles.loading}>Loading inventory...</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => {
            const status = getStockStatus(item.quantity_on_hand, item.reorder_point);
            return (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.productCode}>{item.product_code}</Text>
                  <View style={[styles.badge, { backgroundColor: status.color }]}>
                    <Text style={styles.badgeText}>{status.label}</Text>
                  </View>
                </View>
                <Text style={styles.productName}>
                  {typeof item.product_name === 'object' ? item.product_name?.en : item.product_name}
                </Text>
                <View style={styles.statsRow}>
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>{item.quantity_on_hand}</Text>
                    <Text style={styles.statLabel}>On Hand</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>{item.quantity_reserved}</Text>
                    <Text style={styles.statLabel}>Reserved</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>{item.reorder_point}</Text>
                    <Text style={styles.statLabel}>Reorder Pt</Text>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loading: { textAlign: 'center', marginTop: 50, fontSize: 16 },
  card: { backgroundColor: '#fff', margin: 8, padding: 16, borderRadius: 8, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productCode: { fontWeight: 'bold', fontSize: 16 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  productName: { color: '#666', marginVertical: 8 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#1B4F72' },
  statLabel: { fontSize: 12, color: '#999' },
});