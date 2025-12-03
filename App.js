import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import React from 'react';

// Navegación
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Pantallas
import Login from './src/Pages/Login';
import Home from './src/Pages/Home';
import Splash from './src/Pages/Splash';
import Register from './src/Pages/Register';
import ProductDetail from './src/Pages/ProductDetail';
import Productos from './src/Pages/Productos';
import Ventas from './src/Pages/Ventas';
import Inventario from './src/Pages/Inventario';
import Pedidos from './src/Pages/Pedidos';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />

      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false
        }}
      >
        <Stack.Screen name="Splash" component={Splash}/>
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name='Register' component={Register}/>
        <Stack.Screen name='ProductDetail' component={ProductDetail}/>
        <Stack.Screen name='Productos' component={Productos}/>
        <Stack.Screen name='Ventas' component={Ventas}/>
        <Stack.Screen name='Inventario' component={Inventario}/>
        <Stack.Screen name='Pedidos' component={Pedidos}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#cbbfe0ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
