// screens/Home.js
import React, { useState } from "react";
import { View, StyleSheet, ScrollView, StatusBar } from "react-native";
import AppBar from "../Components/AppBar";
import SearchBar from "../Components/SearchBar";
import Categories from "../Components/Categories";
import ProductCard from "../Components/ProductCard";
import NavBar from "../Components/NavBar";

// Datos de productos
const productos = [
  {
    id: 1,
    nombre: "Espresso",
    precio: 15.0,
    calificacion: 4.5,
    volumen: "160ml",
    categoria: "Hot",
    imagen: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400",
    descripcion:
      "Un café audaz y concentrado preparado forzando agua caliente a través de granos de café finamente molidos bajo alta presión.",
    tiempoPreparacion: "15 min",
  },
  {
    id: 2,
    nombre: "Cappuccino",
    precio: 18.5,
    calificacion: 4.8,
    volumen: "240ml",
    categoria: "Hot",
    imagen: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400",
    descripcion:
      "Una mezcla perfecta de espresso, leche vaporizada y espuma cremosa.",
    tiempoPreparacion: "10 min",
  },
  {
    id: 3,
    nombre: "Latte",
    precio: 20.0,
    calificacion: 4.6,
    volumen: "300ml",
    categoria: "Hot",
    imagen: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400",
    descripcion: "Café suave y cremoso con abundante leche vaporizada.",
    tiempoPreparacion: "12 min",
  },
  {
    id: 4,
    nombre: "Iced Coffee",
    precio: 16.0,
    calificacion: 4.7,
    volumen: "400ml",
    categoria: "Cold",
    imagen: "https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400",
    descripcion: "Café frío refrescante servido con hielo.",
    tiempoPreparacion: "5 min",
  },
  {
    id: 5,
    nombre: "Frappé",
    precio: 22.0,
    calificacion: 4.9,
    volumen: "450ml",
    categoria: "Cold",
    imagen: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400",
    descripcion: "Bebida helada y cremosa mezclada con hielo.",
    tiempoPreparacion: "10 min",
  },
  {
    id: 6,
    nombre: "Americano",
    precio: 14.0,
    calificacion: 4.3,
    volumen: "350ml",
    categoria: "Black",
    imagen: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400",
    descripcion: "Espresso diluido con agua caliente.",
    tiempoPreparacion: "8 min",
  },
];

const Home = ({ navigation }) => {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState("Hot");

  const categorias = ["Hot", "Cold", "Black"];

  const productosFiltrados = productos.filter(
    (p) =>
      p.categoria === categoriaActiva &&
      p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const handleProductoPress = (producto) => {
    navigation.navigate("ProductDetail", { producto });
  };

  const handleNavigate = (screen) => {
    if (screen !== "Home") {
      navigation.navigate(screen);
    }
  };

  const handleMenuPress = () => {
    console.log("Menu pressed");
  };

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
          placeholder="Search Cappuccino"
        />

        {/* Categories Component */}
        <Categories
          categories={categorias}
          activeCategory={categoriaActiva}
          onSelectCategory={setCategoriaActiva}
        />

        {/* ProductCards Component */}
        <View style={styles.productosGrid}>
          {productosFiltrados.map((producto) => (
            <ProductCard
              key={producto.id}
              producto={producto}
              onPress={handleProductoPress}
            />
          ))}
        </View>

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
});

export default Home;