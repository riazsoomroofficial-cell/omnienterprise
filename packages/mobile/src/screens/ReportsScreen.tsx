import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';

export const ReportsScreen: React.FC = () => {
  const [metrics, setMetrics] = useState<any>({});
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/monitoring/metrics');
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to load metrics');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMetrics();
    setRefreshing(false);
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.title}>Business Overview</Text>
      
      <View style={styles.grid}>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{metrics.todaySales || 0}</Text>
          <Text style={styles.metricLabel}>Today's Sales</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{metrics.activeUsers || 0}</Text>
          <Text style={styles.metricLabel}>Active Users</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{metrics.totalProducts || 0}</Text>
          <Text style={styles.metricLabel}>Products</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{metrics.pendingSyncs || 0}</Text>
          <Text style={styles.metricLabel}>Pending Syncs</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, color: '#1B4F72' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  metricCard: {
    width: '48%', backgroundColor: '#fff', padding: 20,
    borderRadius: 8, marginBottom: 12, elevation: 2, alignItems: 'center',
  },
  metricValue: { fontSize: 32, fontWeight: 'bold', color: '#1B4F72' },
  metricLabel: { fontSize: 14, color: '#999', marginTop: 4 },
});