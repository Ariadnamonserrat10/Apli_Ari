// services/pedidosService.js
const API_URL = 'http://192.168.218.71/CoffeKo_API/pedidos.php';

export const getPedidos = async () => {
  try {
    console.log(' Obteniendo pedidos de:', API_URL);
    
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
      return data.pedidos || [];
    } else {
      console.error(' Error del servidor:', data.message);
      return [];
    }
  } catch (error) {
    console.error(' Error en getPedidos:', error);
    throw error;
  }
};

export const crearPedido = async (pedido) => {
  try {
    console.log(' Creando pedido:', pedido);
    console.log(' URL:', API_URL);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(pedido),
    });
    
    console.log(' Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log(' Respuesta del servidor:', data);
    
    return data;
  } catch (error) {
    console.error(' Error en crearPedido:', error);
    throw error;
  }
};

export const actualizarEstadoPedido = async (pedidoId, nuevoEstado) => {
  try {
    console.log(` Actualizando estado de pedido ${pedidoId} a ${nuevoEstado}`);
    
    const response = await fetch(API_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: pedidoId,
        accion: 'cambiar_estado',
        estado: nuevoEstado,
      }),
    });
    
    console.log(' Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log(' Respuesta del servidor:', data);
    
    return data;
  } catch (error) {
    console.error(' Error en actualizarEstadoPedido:', error);
    throw error;
  }
};

export const actualizarProductosPedido = async (pedidoId, productos) => {
  try {
    console.log(` Actualizando productos del pedido ${pedidoId}`);
    
    const response = await fetch(API_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: pedidoId,
        accion: 'actualizar_productos',
        productos: productos,
      }),
    });
    
    console.log(' Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log(' Respuesta del servidor:', data);
    
    return data;
  } catch (error) {
    console.error(' Error en actualizarProductosPedido:', error);
    throw error;
  }
};

export const eliminarPedido = async (pedidoId) => {
  try {
    console.log(' Eliminando pedido:', pedidoId);
    
    const response = await fetch(API_URL, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: pedidoId }),
    });
    
    console.log(' Status de respuesta:', response.status);
    
    const data = await response.json();
    console.log(' Respuesta del servidor:', data);
    
    return data;
  } catch (error) {
    console.error(' Error en eliminarPedido:', error);
    throw error;
  }
};