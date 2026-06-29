import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity, Alert,
} from 'react-native';
import { apiService } from '../services/api.service';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  loyalty_points: number;
}

export const CustomersScreen: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/customers');
      const data = await response.json();
      setCustomers(data.data || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search customers..."
        value={search}
        onChangeText={setSearch}
        placeholderTextColor="#999"
      />
      <FlatList
        data={filteredCustomers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.customerName}>{item.name}</Text>
              <Text style={styles.loyaltyPoints}>{item.loyalty_points} pts</Text>
            </View>
            <Text style={styles.customerInfo}>{item.email}</Text>
            <Text style={styles.customerInfo}>{item.phone}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  searchInput: { 
    margin: 8, padding: 12, backgroundColor: '#fff', 
    borderRadius: 8, fontSize: 16, borderWidth: 1, borderColor: '#ddd' 
  },
  card: { backgroundColor: '#fff', margin: 8, padding: 16, borderRadius: 8, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  customerName: { fontWeight: 'bold', fontSize: 16 },
  loyaltyPoints: { color: '#f39c12', fontWeight: 'bold' },
  customerInfo: { color: '#666', marginTop: 4 },
});