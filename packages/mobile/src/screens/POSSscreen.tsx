import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { apiService } from '../services/api.service';

interface Product {
  id: string;
  code: string;
  name: any;
  base_price_cents: string;
  base_uom: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export const POSSscreen: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await apiService.getProducts();
      setProducts(data.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load products');
    }
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const getTotal = (): number => {
    return cart.reduce(
      (sum, item) =>
        sum + (parseInt(item.product.base_price_cents) / 100) * item.quantity,
      0,
    );
  };

  const checkout = async () => {
    if (cart.length === 0) {
      Alert.alert('Error', 'Cart is empty');
      return;
    }

    setLoading(true);
    try {
      const items = cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      const result = await apiService.createSale(items, 'CASH');
      Alert.alert('Success', `Sale completed! Total: $${result.data.totalAmount}`);
      setCart([]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Omni POS</Text>
        <Text style={styles.cartCount}>{cart.length} items</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.productsSection}>
          <Text style={styles.sectionTitle}>Products</Text>
          <FlatList
            data={products}
            keyExtractor={(item) => item.id}
            numColumns={2}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.productCard}
                onPress={() => addToCart(item)}
              >
                <Text style={styles.productCode}>{item.code}</Text>
                <Text style={styles.productName}>
                  {typeof item.name === 'string' ? item.name : item.name?.en || 'N/A'}
                </Text>
                <Text style={styles.productPrice}>
                  ${(parseInt(item.base_price_cents) / 100).toFixed(2)}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        <View style={styles.cartSection}>
          <Text style={styles.sectionTitle}>Cart</Text>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.product.id}
            renderItem={({ item }) => (
              <View style={styles.cartItem}>
                <View>
                  <Text style={styles.cartItemName}>{item.product.code}</Text>
                  <Text>Qty: {item.quantity}</Text>
                </View>
                <Text>
                  ${((parseInt(item.product.base_price_cents) / 100) * item.quantity).toFixed(2)}
                </Text>
                <TouchableOpacity onPress={() => removeFromCart(item.product.id)}>
                  <Text style={styles.removeBtn}>✕</Text>
                </TouchableOpacity>
              </View>
            )}
          />
          <View style={styles.totalSection}>
            <Text style={styles.totalText}>
              Total: ${getTotal().toFixed(2)}
            </Text>
            <TouchableOpacity
              style={[styles.checkoutBtn, loading && styles.disabled]}
              onPress={checkout}
              disabled={loading}
            >
              <Text style={styles.checkoutText}>
                {loading ? 'Processing...' : 'CHARGE'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#1B4F72',
  },
  title: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  cartCount: { color: '#fff', fontSize: 16 },
  content: { flex: 1, flexDirection: 'row' },
  productsSection: { flex: 1, padding: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  productCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 12,
    margin: 4,
    borderRadius: 8,
    elevation: 2,
  },
  productCode: { fontWeight: 'bold', fontSize: 14 },
  productName: { color: '#666', marginVertical: 4 },
  productPrice: { color: '#117A65', fontWeight: 'bold', fontSize: 16 },
  cartSection: { width: 300, backgroundColor: '#fff', padding: 12 },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  cartItemName: { fontWeight: 'bold' },
  removeBtn: { color: 'red', fontSize: 18, padding: 4 },
  totalSection: { marginTop: 16, borderTopWidth: 2, paddingTop: 12 },
  totalText: { fontSize: 24, fontWeight: 'bold', textAlign: 'right' },
  checkoutBtn: {
    backgroundColor: '#27AE60',
    padding: 16,
    borderRadius: 8,
    marginTop: 12,
  },
  checkoutText: { color: '#fff', textAlign: 'center', fontSize: 18, fontWeight: 'bold' },
  disabled: { opacity: 0.5 },
});

export default POSSscreen;