import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';

export const SettingsScreen: React.FC = () => {
  const handleSync = () => {
    Alert.alert('Sync', 'Manual sync initiated');
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => {} },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      
      <TouchableOpacity style={styles.menuItem} onPress={handleSync}>
        <Text style={styles.menuText}>Sync Data</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.menuItem}>
        <Text style={styles.menuText}>Printer Settings</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.menuItem}>
        <Text style={styles.menuText}>Tax Configuration</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.menuItem}>
        <Text style={styles.menuText}>About</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
      
      <Text style={styles.version}>OmniEnterprise v1.0.0</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, color: '#1B4F72' },
  menuItem: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#fff', padding: 16, borderRadius: 8,
    marginBottom: 8, elevation: 1,
  },
  menuText: { fontSize: 16 },
  arrow: { fontSize: 24, color: '#999' },
  logoutButton: {
    backgroundColor: '#e74c3c', padding: 16, borderRadius: 8,
    marginTop: 40, alignItems: 'center',
  },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  version: { textAlign: 'center', marginTop: 20, color: '#999' },
});