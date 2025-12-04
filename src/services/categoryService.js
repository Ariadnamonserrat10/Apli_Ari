// src/services/categoryService.js
const API_URL = 'http://192.168.218.71/CoffeKo_API';

export const getCategorias = async () => {
  try {
    const response = await fetch(`${API_URL}/getCategorias.php`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const json = await response.json();
    
    if (json.success) {
      return json.data;
    } else {
      console.error('Error desde el servidor:', json.message);
      return [];
    }
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    return [];
  }
};