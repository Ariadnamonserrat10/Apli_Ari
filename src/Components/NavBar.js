// components/NavBar.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const NavBar = ({ activeScreen }) => {

  const navigation = useNavigation();

  const goTo = (screen) => {
    if (!navigation) return;

    navigation.navigate(screen, {
      refresh: Date.now(), // permite volver a navegar aunque sea la misma pantalla
    });
  };

  return (
    <View style={styles.navbar}>

      {/* Productos */}
      <TouchableOpacity style={styles.navItem} onPress={() => goTo("Productos")}>
        <Ionicons
          name={activeScreen === "Productos" ? "cube" : "cube-outline"}
          size={24}
          color={activeScreen === "Productos" ? "#c9a880" : "#d7ccc8"}
        />
        <Text
          style={[
            styles.navText,
            activeScreen === "Productos" && styles.navTextActive,
          ]}
        >
          Productos
        </Text>
      </TouchableOpacity>

      {/* Ventas */}
      <TouchableOpacity style={styles.navItem} onPress={() => goTo("Ventas")}>
        <Ionicons
          name={activeScreen === "Ventas" ? "cash" : "cash-outline"}
          size={24}
          color={activeScreen === "Ventas" ? "#c9a880" : "#d7ccc8"}
        />
        <Text
          style={[
            styles.navText,
            activeScreen === "Ventas" && styles.navTextActive,
          ]}
        >
          Ventas
        </Text>
      </TouchableOpacity>

      {/* Home */}
      <TouchableOpacity
        style={[styles.navItem, styles.navItemCenter]}
        onPress={() => goTo("Home")}
      >
        <LinearGradient
          colors={["#c9a880", "#8d6e63"]}
          style={styles.navButtonCenter}
        >
          <Ionicons name="home" size={28} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Inventario */}
      <TouchableOpacity style={styles.navItem} onPress={() => goTo("Inventario")}>
        <Ionicons
          name={
            activeScreen === "Inventario"
              ? "clipboard"
              : "clipboard-outline"
          }
          size={24}
          color={activeScreen === "Inventario" ? "#c9a880" : "#d7ccc8"}
        />
        <Text
          style={[
            styles.navText,
            activeScreen === "Inventario" && styles.navTextActive,
          ]}
        >
          Inventario
        </Text>
      </TouchableOpacity>

      {/* Pedidos */}
      <TouchableOpacity style={styles.navItem} onPress={() => goTo("Pedidos")}>
        <Ionicons
          name={
            activeScreen === "Pedidos"
              ? "bag-handle"
              : "bag-handle-outline"
          }
          size={24}
          color={activeScreen === "Pedidos" ? "#c9a880" : "#d7ccc8"}
        />
        <Text
          style={[
            styles.navText,
            activeScreen === "Pedidos" && styles.navTextActive,
          ]}
        >
          Pedidos
        </Text>
      </TouchableOpacity>

    </View>
  );
};

const styles = StyleSheet.create({
  navbar: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: "row",
    backgroundColor: "#3e2723",
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 10,
    justifyContent: "space-around",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  navItemCenter: {
    marginTop: -30,
  },
  navText: {
    fontSize: 11,
    color: "#d7ccc8",
    fontWeight: "600",
    marginTop: 4,
  },
  navTextActive: {
    color: "#c9a880",
  },
  navButtonCenter: {
    width: 65,
    height: 65,
    borderRadius: 33,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default NavBar;
