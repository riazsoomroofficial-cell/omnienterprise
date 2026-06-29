import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider } from 'react-redux';
import { store } from './src/store';
import { POSSscreen } from './src/screens/POSSscreen';
import { InventoryScreen } from './src/screens/InventoryScreen';
import { CustomersScreen } from './src/screens/CustomersScreen';
import { ReportsScreen } from './src/screens/ReportsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#1B4F72' },
            headerTintColor: '#fff',
            tabBarActiveTintColor: '#1B4F72',
            tabBarInactiveTintColor: '#999',
          }}
        >
          <Tab.Screen 
            name="POS" 
            component={POSSscreen}
            options={{ tabBarLabel: 'POS', headerTitle: 'Omni POS' }}
          />
          <Tab.Screen 
            name="Inventory" 
            component={InventoryScreen}
            options={{ tabBarLabel: 'Stock' }}
          />
          <Tab.Screen 
            name="Customers" 
            component={CustomersScreen}
            options={{ tabBarLabel: 'Customers' }}
          />
          <Tab.Screen 
            name="Reports" 
            component={ReportsScreen}
            options={{ tabBarLabel: 'Reports' }}
          />
          <Tab.Screen 
            name="Settings" 
            component={SettingsScreen}
            options={{ tabBarLabel: 'Settings' }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </Provider>
  );
};

export default App;