// screens/Home.js
import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, StatusBar, ActivityIndicator, Text } from "react-native";
import AppBar from "../Components/AppBar";
import SearchBar from "../Components/SearchBar";
import Categories from "../Components/Categories";
import ProductCard from "../Components/ProductCard";
import NavBar from "../Components/NavBar";
import { getCategorias } from "../services/categoryService";
import { getProductosHome } from "../services/productService";

const Home = ({ navigation }) => {
  const [busqueda, setBusqueda] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Cargar categorías y productos en paralelo
      const [categoriasData, productosData] = await Promise.all([
        getCategorias(),
        getProductosHome()
      ]);
      
      // Configurar categorías
      if (categoriasData && categoriasData.length > 0) {
        const nombresCategoria = categoriasData.map(cat => cat.nombre);
        setCategorias(['Todos', ...nombresCategoria]);
        setCategoriaActiva('Todos');
      } else {
        setCategorias(['Todos', 'Bebidas calientes', 'Bebidas frías', 'Postres', 'Comida']);
      }
      
      // Configurar productos
      if (productosData && productosData.length > 0) {
        setProductos(productosData);
      } else {
        setError('No hay productos disponibles');
      }
      
    } catch (error) {
      console.error('Error cargando datos:', error);
      setError('Error al cargar los datos');
      // Usar categorías por defecto en caso de error
      setCategorias(['Todos', 'Bebidas calientes', 'Bebidas frías', 'Postres', 'Comida']);
    } finally {
      setLoading(false);
    }
  };

  const productosFiltrados = productos.filter((p) => {
    const coincideBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = categoriaActiva === "Todos" || p.categoria === categoriaActiva;
    return coincideBusqueda && coincideCategoria;
  });

  const handleProductoPress = (producto) => {
    navigation.navigate("ProductDetail", { producto });
  };

  const handleMenuPress = () => {
    console.log("Menu pressed");
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#c9a880" />
        <Text style={styles.loadingText}>Cargando productos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* AppBar Component */}
      <AppBar onMenuPress={handleMenuPress} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* SearchBar Component */}
        <SearchBar
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar productos..."
        />

        {/* Categories Component */}
        <Categories
          categories={categorias}
          activeCategory={categoriaActiva}
          onSelectCategory={setCategoriaActiva}
        />

        {/* ProductCards Component */}
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : productosFiltrados.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {busqueda 
                ? "No se encontraron productos" 
                : "No hay productos disponibles"}
            </Text>
          </View>
        ) : (
          <View style={styles.productosGrid}>
            {productosFiltrados.map((producto) => (
              <ProductCard
                key={producto.id}
                producto={producto}
                onPress={handleProductoPress}
              />
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* NavBar Component */}
      <NavBar activeScreen="Home" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
  },
  productosGrid: {
    paddingHorizontal: 20,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#5d4037',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#8d6e63',
    textAlign: 'center',
  },
});

export default Home;