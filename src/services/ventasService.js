// services/ventasService.js
const API_URL = 'http://192.168.218.71/CoffeKo_API/ventas.php';

export const getVentas = async () => {
  try {
    console.log('🔍 Obteniendo ventas de:', API_URL);
    
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('📡 Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log('✅ Datos recibidos:', data);
    
    if (data.success) {
      return data.ventas || [];
    } else {
      console.error('❌ Error del servidor:', data.message);
      return [];
    }
  } catch (error) {
    console.error('❌ Error en getVentas:', error);
    throw error;
  }
};

export const crearVenta = async (ventaData) => {
  try {
    console.log('📤 Creando venta:', ventaData);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(ventaData),
    });
    
    console.log('📡 Status de respuesta:', response.status);
    
    // Obtener el texto primero para ver qué llega
    const text = await response.text();
    console.log('📄 Respuesta raw del servidor:', text);
    
    // Intentar parsear como JSON
    try {
      const data = JSON.parse(text);
      console.log('✅ JSON parseado:', data);
      return data;
    } catch (parseError) {
      console.error('❌ Error parseando JSON:', parseError);
      console.error('❌ Texto recibido:', text.substring(0, 500)); // Primeros 500 caracteres
      throw new Error('El servidor no devolvió JSON válido. Revisa los logs del servidor PHP.');
    }
  } catch (error) {
    console.error('❌ Error en crearVenta:', error);
    throw error;
  }
};

export const eliminarVenta = async (ventaId) => {
  try {
    console.log('🗑️ Eliminando venta:', ventaId);
    
    const response = await fetch(API_URL, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: ventaId }),
    });
    
    console.log('📡 Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log('✅ Respuesta del servidor:', data);
    
    return data;
  } catch (error) {
    console.error('❌ Error en eliminarVenta:', error);
    throw error;
  }
};