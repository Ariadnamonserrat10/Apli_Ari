// components/ProductCard.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const ProductCard = ({ producto, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => onPress(producto)}
      activeOpacity={0.9}
    >
      <LinearGradient colors={["#4a2c2a", "#3e2723"]} style={styles.cardGradient}>
        <Image source={{ uri: producto.imagen }} style={styles.productImage} />

        <View style={styles.cardContent}>
          <Text style={styles.productName}>{producto.nombre}</Text>

          <View style={styles.ratingContainer}>
            <Text style={styles.star}>⭐</Text>
            <Text style={styles.rating}>{producto.calificacion}</Text>
          </View>

          <Text style={styles.volume}>Volumen: {producto.volumen}</Text>

          <View style={styles.cardFooter}>
            <TouchableOpacity style={styles.favoriteBtn}>
              <Text style={styles.heartIcon}>🤍</Text>
            </TouchableOpacity>
            <Text style={styles.price}>${producto.precio.toFixed(2)}</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  productCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 20,
  },
  cardGradient: {
    padding: 15,
  },
  productImage: {
    width: "100%",
    height: 180,
    borderRadius: 15,
    marginBottom: 15,
  },
  cardContent: {
    gap: 8,
  },
  productName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  star: {
    fontSize: 16,
  },
  rating: {
    fontSize: 15,
    color: "#ffd54f",
    fontWeight: "600",
  },
  volume: {
    fontSize: 14,
    color: "#d7ccc8",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  favoriteBtn: {
    width: 45,
    height: 45,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
  },
  heartIcon: {
    fontSize: 20,
  },
  price: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
  },
});

export default ProductCard;