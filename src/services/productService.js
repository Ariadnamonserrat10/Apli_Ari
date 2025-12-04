// src/services/productService.js
const API_URL = 'http://192.168.218.71/CoffeKo_API';

export const getProductosHome = async () => {
  try {
    const response = await fetch(`${API_URL}/getProductosHome.php`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const json = await response.json();
    
    if (json.success) {
      return json.productos;
    } else {
      console.error('Error desde el servidor:', json.message);
      return [];
    }
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return [];
  }
};

// 👇 AGREGAR ESTA FUNCIÓN
export const getProductos = async () => {
  try {
    console.log('🔍 Obteniendo productos de:', `${API_URL}/productos.php`);
    
    const response = await fetch(`${API_URL}/productos.php`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('📡 Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log('✅ Datos recibidos:', data);
    
    if (data.success) {
      return data.productos || [];
    } else {
      console.error('❌ Error del servidor:', data.message);
      return [];
    }
  } catch (error) {
    console.error('❌ Error en getProductos:', error);
    throw error;
  }
};