// ProductDetail.js
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const ProductDetail = ({ route, navigation }) => {
  const { producto } = route.params;
  const [tamanoSeleccionado, setTamanoSeleccionado] = useState("M");

  const tamanos = ["S", "M", "L"];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <LinearGradient
        colors={["#2b1a14", "#4a2c2a"]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <Image
          source={{ uri: producto.imagen }}
          style={styles.productImageLarge}
        />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoContainer}>
          <View style={styles.headerInfo}>
            <Text style={styles.productName}>{producto.nombre}</Text>
            <Text style={styles.price}>${producto.precio.toFixed(2)}</Text>
          </View>

          <Text style={styles.category}>{producto.categoria}</Text>

          <View style={styles.ratingRow}>
            <Text style={styles.star}>⭐</Text>
            <Text style={styles.rating}>{producto.calificacion}</Text>
            <Text style={styles.time}>• {producto.tiempoPreparacion}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{producto.descripcion}</Text>

          <TouchableOpacity>
            <Text style={styles.readMore}>Saber mas</Text>
          </TouchableOpacity>

          <View style={styles.volumeContainer}>
            <Text style={styles.volumeLabel}>Volumen: {producto.volumen}</Text>
            
            <View style={styles.tamañosContainer}>
              {tamanos.map((tamano) => (
                <TouchableOpacity
                  key={tamano}
                  style={[
                    styles.tamanoBtn,
                    tamanoSeleccionado === tamano && styles.tamanoBtnActivo,
                  ]}
                  onPress={() => setTamanoSeleccionado(tamano)}
                >
                  <Text
                    style={[
                      styles.tamanoText,
                      tamanoSeleccionado === tamano && styles.tamanoTextActivo,
                    ]}
                  >
                    {tamano}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.orderButton} activeOpacity={0.9}>
            <LinearGradient
              colors={["#3e2723", "#5d4037"]}
              style={styles.orderGradient}
            >
              <Text style={styles.orderButtonText}>Orden nueva</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

export default ProductDetail;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingTop: 50,
    paddingBottom: 30,
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 45,
    height: 45,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  backIcon: {
    fontSize: 24,
    color: "#fff",
    fontWeight: "bold",
  },
  productImageLarge: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 8,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  content: {
    flex: 1,
  },
  infoContainer: {
    padding: 25,
  },
  headerInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  productName: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#3e2723",
  },
  price: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#5d4037",
  },
  category: {
    fontSize: 15,
    color: "#8d6e63",
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  star: {
    fontSize: 18,
  },
  rating: {
    fontSize: 16,
    fontWeight: "600",
    color: "#3e2723",
  },
  time: {
    fontSize: 15,
    color: "#8d6e63",
  },
  divider: {
    height: 1,
    backgroundColor: "#e0e0e0",
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3e2723",
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: "#5d4037",
    lineHeight: 24,
    marginBottom: 10,
  },
  readMore: {
    fontSize: 15,
    color: "#8d6e63",
    fontStyle: "italic",
    textDecorationLine: "underline",
  },
  volumeContainer: {
    marginTop: 25,
    marginBottom: 30,
  },
  volumeLabel: {
    fontSize: 16,
    color: "#5d4037",
    marginBottom: 15,
    fontWeight: "600",
  },
  tamañosContainer: {
    flexDirection: "row",
    gap: 15,
  },
  tamanoBtn: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
  tamanoBtnActivo: {
    backgroundColor: "#c9a880",
  },
  tamanoText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8d6e63",
  },
  tamanoTextActivo: {
    color: "#fff",
  },
  orderButton: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  orderGradient: {
    paddingVertical: 18,
    alignItems: "center",
  },
  orderButtonText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    letterSpacing: 1,
  },
});