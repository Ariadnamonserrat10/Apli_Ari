// Ventas.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import NavBar from "../Components/NavBar";

const Ventas = ({ navigation, route }) => {
  // ventas en RAM (manejo local)
  const [ventas, setVentas] = useState([
    {
      id: "1",
      producto: "Café Americano",
      fecha: "2024-12-02",
      hora: "10:30 AM",
      precio: 45.0,
      pagoCon: 50.0,
      cambio: 5.0,
      pedidoId: null,
    },
    {
      id: "2",
      producto: "Cappuccino",
      fecha: "2024-12-02",
      hora: "11:15 AM",
      precio: 55.0,
      pagoCon: 100.0,
      cambio: 45.0,
      pedidoId: null,
    },
    {
      id: "3",
      producto: "Latte",
      fecha: "2024-12-02",
      hora: "12:00 PM",
      precio: 60.0,
      pagoCon: 60.0,
      cambio: 0.0,
      pedidoId: null,
    },
    {
      id: "4",
      producto: "Mocha Frappé",
      fecha: "2024-12-01",
      hora: "03:45 PM",
      precio: 75.0,
      pagoCon: 100.0,
      cambio: 25.0,
      pedidoId: null,
    },
  ]);

  // formulario para registrar venta manualmente
  const [pedidoIdInput, setPedidoIdInput] = useState("");
  const [productoInput, setProductoInput] = useState("");
  const [precioInput, setPrecioInput] = useState("");
  const [pagoConInput, setPagoConInput] = useState("");

  // Si viene newSale desde Pedidos, agregarla
  useEffect(() => {
    if (route?.params?.newSale) {
      const incoming = route.params.newSale;
      // comprobar si ya existe venta con mismo id
      setVentas((prev) => {
        const exists = prev.some((v) => v.id === incoming.id);
        if (exists) return prev;
        return [incoming, ...prev];
      });
      // limpiar param para evitar duplicar si vuelve atrás
      navigation.setParams({ newSale: null });
    }
  }, [route?.params?.newSale]);

  const totalVentas = ventas.reduce((sum, venta) => sum + (venta.precio || 0), 0);

  // registrar venta manualmente (en RAM)
  const registrarVentaManual = () => {
    if (!productoInput || !precioInput) return;
    const id = String(Date.now()); // id simple en RAM
    const now = new Date();
    const fecha = now.toISOString().split("T")[0];
    const hora = now.toLocaleTimeString();
    const precio = parseFloat(precioInput) || 0;
    const pagoCon = parseFloat(pagoConInput) || precio;
    const cambio = Math.max(0, pagoCon - precio);

    const nuevaVenta = {
      id,
      producto: productoInput,
      fecha,
      hora,
      precio,
      pagoCon,
      cambio,
      pedidoId: pedidoIdInput || null,
    };

    setVentas((prev) => [nuevaVenta, ...prev]);

    // limpiar campos
    setPedidoIdInput("");
    setProductoInput("");
    setPrecioInput("");
    setPagoConInput("");
  };

  const eliminarVenta = (ventaId) => {
    Alert.alert("Eliminar venta", "¿Eliminar esta venta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => setVentas((prev) => prev.filter((v) => v.id !== ventaId)),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#2b1a14", "#3e2723"]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Ventas</Text>
            <Text style={styles.headerSubtitle}>
              {ventas.length} transacciones registradas
            </Text>
          </View>
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>${totalVentas.toFixed(2)}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* FORMULARIO: registrar venta manual */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Registrar venta (manual)</Text>

          <Text style={styles.formLabel}>Número de pedido (opcional)</Text>
          <TextInput
            value={pedidoIdInput}
            onChangeText={setPedidoIdInput}
            style={styles.input}
            placeholder="000000001"
          />

          <Text style={styles.formLabel}>Producto / descripción</Text>
          <TextInput
            value={productoInput}
            onChangeText={setProductoInput}
            style={styles.input}
            placeholder="Café Americano"
          />

          <Text style={styles.formLabel}>Precio</Text>
          <TextInput
            keyboardType="numeric"
            value={precioInput}
            onChangeText={setPrecioInput}
            style={styles.input}
            placeholder="45"
          />

          <Text style={styles.formLabel}>Pagó con</Text>
          <TextInput
            keyboardType="numeric"
            value={pagoConInput}
            onChangeText={setPagoConInput}
            style={styles.input}
            placeholder="50"
          />

          <TouchableOpacity style={styles.btnAgregar} onPress={registrarVentaManual}>
            <Ionicons name="add-circle-outline" size={22} color="#fff" />
            <Text style={styles.btnAgregarText}>Registrar venta</Text>
          </TouchableOpacity>
        </View>

        {ventas.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={80} color="#d7ccc8" />
            <Text style={styles.emptyText}>No hay ventas registradas</Text>
            <Text style={styles.emptySubtext}>
              Las ventas aparecerán aquí cuando se realicen
            </Text>
          </View>
        ) : (
          <View style={styles.ventasList}>
            {ventas.map((venta) => (
              <View key={venta.id} style={styles.ventaCard}>
                <View style={styles.ventaHeader}>
                  <View style={styles.ventaIconContainer}>
                    <Ionicons name="cafe" size={24} color="#c9a880" />
                  </View>
                  <View style={styles.ventaInfo}>
                    <Text style={styles.ventaProducto}>
                      {venta.pedidoId ? `Pedido #${venta.pedidoId}` : venta.producto}
                    </Text>
                    <View style={styles.ventaDateTime}>
                      <Ionicons name="calendar-outline" size={14} color="#8d6e63" />
                      <Text style={styles.ventaFecha}>{venta.fecha}</Text>
                      <Ionicons name="time-outline" size={14} color="#8d6e63" style={{ marginLeft: 10 }} />
                      <Text style={styles.ventaHora}>{venta.hora}</Text>
                    </View>
                  </View>
                  <View style={styles.ventaPrecioContainer}>
                    <Text style={styles.ventaPrecio}>${(venta.precio || 0).toFixed(2)}</Text>
                  </View>
                </View>

                <View style={styles.ventaDivider} />

                <View style={styles.ventaFooter}>
                  <View style={styles.ventaDetail}>
                    <Ionicons name="cash-outline" size={16} color="#4caf50" />
                    <Text style={styles.ventaDetailLabel}>Pagó con:</Text>
                    <Text style={styles.ventaDetailValue}>${(venta.pagoCon || 0).toFixed(2)}</Text>
                  </View>
                  <View style={styles.ventaDetail}>
                    <Ionicons name="arrow-back-outline" size={16} color="#2196f3" />
                    <Text style={styles.ventaDetailLabel}>Cambio:</Text>
                    <Text style={styles.ventaDetailValue}>${(venta.cambio || 0).toFixed(2)}</Text>
                  </View>
                </View>

                <View style={{ marginTop: 8, flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
                  <TouchableOpacity
                    style={[styles.btnAgregar, { backgroundColor: "#e53935" }]}
                    onPress={() => eliminarVenta(venta.id)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#fff" />
                    <Text style={styles.btnAgregarText}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <NavBar activeScreen="Ventas" navigation={navigation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#d7ccc8",
    marginTop: 4,
  },
  totalCard: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 15,
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 12,
    color: "#d7ccc8",
    fontWeight: "600",
  },
  totalAmount: {
    fontSize: 24,
    color: "#4caf50",
    fontWeight: "bold",
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 80,
  },
  emptyText: {
    fontSize: 18,
    color: "#8d6e63",
    fontWeight: "600",
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#a1887f",
    marginTop: 10,
    textAlign: "center",
  },
  ventasList: {
    gap: 15,
  },
  ventaCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  ventaHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  ventaIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#fef7f0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  ventaInfo: {
    flex: 1,
  },
  ventaProducto: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3e2723",
    marginBottom: 6,
  },
  ventaDateTime: {
    flexDirection: "row",
    alignItems: "center",
  },
  ventaFecha: {
    fontSize: 13,
    color: "#8d6e63",
    marginLeft: 5,
  },
  ventaHora: {
    fontSize: 13,
    color: "#8d6e63",
    marginLeft: 5,
  },
  ventaPrecioContainer: {
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  ventaPrecio: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4caf50",
  },
  ventaDivider: {
    height: 1,
    backgroundColor: "#f5f5f5",
    marginVertical: 12,
  },
  ventaFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  ventaDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ventaDetailLabel: {
    fontSize: 13,
    color: "#8d6e63",
    fontWeight: "500",
  },
  ventaDetailValue: {
    fontSize: 14,
    color: "#3e2723",
    fontWeight: "bold",
  },

  /* formulario (reutiliza estilos parecidos a Pedidos) */
  formCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 14,
    marginBottom: 20,
    elevation: 4,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3e2723",
    marginBottom: 10,
  },
  formLabel: {
    fontSize: 14,
    color: "#6d4c41",
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    padding: 10,
  },
  btnAgregar: {
    backgroundColor: "#4caf50",
    marginTop: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  btnAgregarText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});

export default Ventas;
