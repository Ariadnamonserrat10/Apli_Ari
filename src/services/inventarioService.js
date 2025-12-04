// services/inventarioService.js
const API_URL = 'http://192.168.218.71/CoffeKo_API/inventario.php';

export const getInventario = async () => {
  try {
    console.log(' Obteniendo inventario de:', API_URL);
    
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log(' Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log(' Datos recibidos:', data);
    
    if (data.success) {
      return data.items || [];
    } else {
      console.error(' Error del servidor:', data.message);
      return [];
    }
  } catch (error) {
    console.error(' Error en getInventario:', error);
    throw error;
  }
};

export const crearItemInventario = async (item) => {
  try {
    console.log('Enviando nuevo item:', item);
    console.log('URL:', API_URL);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(item),
    });
    
    console.log('Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log('Respuesta del servidor:', data);
    
    return data;
  } catch (error) {
    console.error('Error en crearItemInventario:', error);
    throw error;
  }
};

export const actualizarItemInventario = async (item) => {
  try {
    console.log('Actualizando item:', item);
    
    const response = await fetch(API_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(item),
    });
    
    console.log('Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log('Respuesta del servidor:', data);
    
    return data;
  } catch (error) {
    console.error('Error en actualizarItemInventario:', error);
    throw error;
  }
};

export const eliminarItemInventario = async (id) => {
  try {
    console.log('Eliminando item con ID:', id);
    
    const response = await fetch(API_URL, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id }),
    });
    
    console.log('Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log('Respuesta del servidor:', data);
    
    return data;
  } catch (error) {
    console.error('Error en eliminarItemInventario:', error);
    throw error;
  }
};