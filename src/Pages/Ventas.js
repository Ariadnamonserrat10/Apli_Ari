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
  ActivityIndicator,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import NavBar from "../Components/NavBar";
import { getVentas, crearVenta, eliminarVenta } from "../services/ventasService";
import { getPedidos } from "../services/pedidosService";

const Ventas = ({ navigation }) => {
  const [ventas, setVentas] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Modal para registrar venta
  const [modalVisible, setModalVisible] = useState(false);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [pagoConInput, setPagoConInput] = useState("");

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setRefreshing(true);
    try {
      // Cargar ventas
      const ventasData = await getVentas();
      setVentas(ventasData);
      
      // Cargar pedidos para selector (solo los que están listos)
      const pedidosData = await getPedidos();
      const pedidosListos = pedidosData.filter(p => 
        p.estado === "en preparación" || p.estado === "listo"
      );
      setPedidos(pedidosListos);
      
      console.log(` Cargadas ${ventasData.length} ventas y ${pedidosListos.length} pedidos disponibles`);
    } catch (error) {
      console.error(" Error al cargar datos:", error);
      Alert.alert("Error", "No se pudieron cargar los datos");
    } finally {
      setRefreshing(false);
    }
  };

  const abrirModalNuevaVenta = () => {
    if (pedidos.length === 0) {
      Alert.alert("Sin pedidos", "No hay pedidos disponibles para registrar venta");
      return;
    }
    setPedidoSeleccionado(null);
    setPagoConInput("");
    setModalVisible(true);
  };

  const registrarVenta = async () => {
    if (!pedidoSeleccionado) {
      Alert.alert("Error", "Selecciona un pedido");
      return;
    }

    const pagoCon = parseFloat(pagoConInput);
    if (!pagoCon || pagoCon <= 0) {
      Alert.alert("Error", "Ingresa el monto con el que pagó el cliente");
      return;
    }

    if (pagoCon < pedidoSeleccionado.total) {
      Alert.alert(
        "Monto insuficiente", 
        `El pago ($${pagoCon.toFixed(2)}) es menor al total del pedido ($${pedidoSeleccionado.total.toFixed(2)})`
      );
      return;
    }

    setLoading(true);
    try {
      const ventaData = {
        pedido_id: pedidoSeleccionado.id,
        pago_con: pagoCon,
      };
      
      console.log("💰 Registrando venta:", ventaData);
      
      const response = await crearVenta(ventaData);
      
      console.log(" Respuesta completa:", response);
      
      if (response.success) {
        const cambio = response.cambio || 0;
        const total = response.total || pedidoSeleccionado.total;
        const venta_number = response.venta_number || "N/A";
        const pago_con_respuesta = response.pago_con || pagoCon;
        
        Alert.alert(
          "¡Venta registrada!", 
          `Venta #${venta_number}\nTotal: ${total.toFixed(2)}\nPagó con: ${pago_con_respuesta.toFixed(2)}\nCambio: ${cambio.toFixed(2)}`
        );
        setModalVisible(false);
        cargarDatos();
      } else {
        Alert.alert("Error", response.message || "No se pudo registrar la venta");
      }
    } catch (error) {
      console.error("❌ Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const confirmarEliminarVenta = (ventaId, ventaNumber) => {
    Alert.alert(
      "Eliminar venta",
      `¿Estás seguro de que deseas eliminar la venta #${ventaNumber}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => handleEliminarVenta(ventaId),
        },
      ]
    );
  };

  const handleEliminarVenta = async (ventaId) => {
    setLoading(true);
    try {
      const response = await eliminarVenta(ventaId);
      
      if (response.success) {
        Alert.alert("¡Éxito!", "Venta eliminada correctamente");
        cargarDatos();
      } else {
        Alert.alert("Error", response.message || "No se pudo eliminar la venta");
      }
    } catch (error) {
      console.error(" Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const totalVentas = ventas.reduce((sum, venta) => sum + (venta.total || 0), 0);

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={["#2b1a14", "#3e2723"]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Ventas</Text>
            <Text style={styles.headerSubtitle}>
              {ventas.length} ventas registradas
            </Text>
          </View>

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>${totalVentas.toFixed(2)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.btnNuevaVenta}
          onPress={abrirModalNuevaVenta}
          disabled={loading}
        >
          <Ionicons name="cash" size={24} color="#fff" />
          <Text style={styles.btnNuevaVentaText}>Registrar Venta</Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3e2723" />
            <Text style={styles.loadingText}>Cargando ventas...</Text>
          </View>
        ) : ventas.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={80} color="#d7ccc8" />
            <Text style={styles.emptyText}>No hay ventas registradas</Text>
            <Text style={styles.emptySubtext}>
              Las ventas aparecerán aquí cuando se registren
            </Text>
          </View>
        ) : (
          ventas.map((venta) => (
            <View key={venta.id} style={styles.ventaCard}>
              <View style={styles.ventaHeader}>
                <View style={styles.ventaIconContainer}>
                  <Ionicons name="cash" size={28} color="#4caf50" />
                </View>
                <View style={styles.ventaInfo}>
                  <Text style={styles.ventaNumber}>
                    Venta #{venta.venta_number}
                  </Text>
                  {venta.pedido_id && (
                    <Text style={styles.ventaPedido}>
                      Pedido #{venta.pedido_id}
                    </Text>
                  )}
                  <View style={styles.ventaDateTime}>
                    <Ionicons name="calendar-outline" size={14} color="#8d6e63" />
                    <Text style={styles.ventaFecha}>
                      {new Date(venta.fecha).toLocaleDateString()}
                    </Text>
                    <Ionicons name="time-outline" size={14} color="#8d6e63" style={{ marginLeft: 10 }} />
                    <Text style={styles.ventaHora}>
                      {new Date(venta.fecha).toLocaleTimeString()}
                    </Text>
                  </View>
                </View>
                <View style={styles.ventaTotalContainer}>
                  <Text style={styles.ventaTotal}>
                    ${venta.total.toFixed(2)}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Detalles de productos */}
              <Text style={styles.detallesTitle}>Productos:</Text>
              {venta.detalles.map((detalle, idx) => (
                <View key={idx} style={styles.detalleRow}>
                  <Text style={styles.detalleNombre}>
                    {detalle.nombre_producto}
                  </Text>
                  <Text style={styles.detalleCantidad}>
                    x{detalle.cantidad}
                  </Text>
                  <Text style={styles.detallePrecio}>
                    ${detalle.subtotal.toFixed(2)}
                  </Text>
                </View>
              ))}

              <View style={styles.divider} />

              {/* Información de pago */}
              <View style={styles.pagoInfo}>
                <View style={styles.pagoRow}>
                  <Ionicons name="cash-outline" size={18} color="#4caf50" />
                  <Text style={styles.pagoLabel}>Pagó con:</Text>
                  <Text style={styles.pagoValue}>
                    ${venta.pago_con ? venta.pago_con.toFixed(2) : venta.total.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.pagoRow}>
                  <Ionicons name="arrow-back-outline" size={18} color="#2196f3" />
                  <Text style={styles.pagoLabel}>Cambio:</Text>
                  <Text style={styles.pagoValue}>
                    ${venta.cambio.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Botón eliminar */}
              <TouchableOpacity
                style={styles.btnEliminar}
                onPress={() => confirmarEliminarVenta(venta.id, venta.venta_number)}
                disabled={loading}
              >
                <Ionicons name="trash-outline" size={18} color="#fff" />
                <Text style={styles.btnEliminarText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* MODAL REGISTRAR VENTA */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Registrar Venta</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close-circle" size={32} color="#8d6e63" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Seleccionar Pedido</Text>
              
              {pedidos.map((pedido) => (
                <TouchableOpacity
                  key={pedido.id}
                  style={[
                    styles.pedidoOption,
                    pedidoSeleccionado?.id === pedido.id && styles.pedidoOptionSelected
                  ]}
                  onPress={() => setPedidoSeleccionado(pedido)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pedidoOptionTitle}>
                      Pedido #{pedido.id}
                    </Text>
                    <Text style={styles.pedidoOptionSubtitle}>
                      {pedido.productos.length} productos - ${pedido.total.toFixed(2)}
                    </Text>
                    <Text style={[
                      styles.pedidoEstado,
                      pedido.estado === "listo" && { color: "#4caf50" },
                      pedido.estado === "en preparación" && { color: "#ff9800" }
                    ]}>
                      {pedido.estado.toUpperCase()}
                    </Text>
                  </View>
                  {pedidoSeleccionado?.id === pedido.id && (
                    <Ionicons name="checkmark-circle" size={28} color="#4caf50" />
                  )}
                </TouchableOpacity>
              ))}

              {pedidoSeleccionado && (
                <>
                  <View style={styles.divider} />
                  
                  <View style={styles.resumenPedido}>
                    <Text style={styles.label}>Resumen del Pedido:</Text>
                    {pedidoSeleccionado.productos.map((prod, idx) => (
                      <Text key={idx} style={styles.resumenProducto}>
                        • {prod.nombre} x{prod.cantidad} - ${(prod.precio * prod.cantidad).toFixed(2)}
                      </Text>
                    ))}
                    <Text style={styles.resumenTotal}>
                      Total: ${pedidoSeleccionado.total.toFixed(2)}
                    </Text>
                  </View>

                  <Text style={styles.label}>El cliente paga con:</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ejemplo: 100"
                    keyboardType="numeric"
                    value={pagoConInput}
                    onChangeText={setPagoConInput}
                  />

                  {pagoConInput && parseFloat(pagoConInput) > 0 && (
                    <View style={styles.cambioPreview}>
                      <Text style={styles.cambioPreviewLabel}>Cambio:</Text>
                      <Text style={styles.cambioPreviewValue}>
                        ${Math.max(0, parseFloat(pagoConInput) - pedidoSeleccionado.total).toFixed(2)}
                      </Text>
                    </View>
                  )}
                </>
              )}

              {/* Botones */}
              <View style={styles.modalBotones}>
                <TouchableOpacity
                  style={styles.btnCancelar}
                  onPress={() => setModalVisible(false)}
                  disabled={loading}
                >
                  <Text style={styles.btnCancelarText}>Cancelar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.btnConfirmar, loading && styles.btnDisabled]}
                  onPress={registrarVenta}
                  disabled={loading || !pedidoSeleccionado || !pagoConInput}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-done" size={20} color="#fff" />
                      <Text style={styles.btnConfirmarText}>
                        Registrar Venta
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <NavBar activeScreen="Ventas" navigation={navigation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  headerTitle: { fontSize: 32, fontWeight: "bold", color: "#fff" },
  headerSubtitle: { fontSize: 14, color: "#d7ccc8", marginTop: 4 },
  totalCard: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 15,
    alignItems: "center",
  },
  totalLabel: { fontSize: 12, color: "#d7ccc8", fontWeight: "600" },
  totalAmount: { fontSize: 24, color: "#4caf50", fontWeight: "bold" },
  btnNuevaVenta: {
    backgroundColor: "#4caf50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  btnNuevaVentaText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  content: { flex: 1, padding: 20 },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  loadingText: { marginTop: 15, fontSize: 16, color: "#8d6e63" },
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
  ventaCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    elevation: 4,
  },
  ventaHeader: { flexDirection: "row", alignItems: "center" },
  ventaIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  ventaInfo: { flex: 1 },
  ventaNumber: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#3e2723",
  },
  ventaPedido: {
    fontSize: 13,
    color: "#8d6e63",
    marginTop: 2,
  },
  ventaDateTime: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  ventaFecha: { fontSize: 12, color: "#8d6e63", marginLeft: 4 },
  ventaHora: { fontSize: 12, color: "#8d6e63", marginLeft: 4 },
  ventaTotalContainer: {
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  ventaTotal: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4caf50",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
  },
  detallesTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3e2723",
    marginBottom: 8,
  },
  detalleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  detalleNombre: { fontSize: 14, color: "#4e342e", flex: 1 },
  detalleCantidad: { fontSize: 14, color: "#6d4c41", marginRight: 10 },
  detallePrecio: { fontSize: 14, fontWeight: "bold", color: "#3e2723" },
  pagoInfo: { gap: 8 },
  pagoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pagoLabel: { fontSize: 14, color: "#6d4c41", flex: 1 },
  pagoValue: { fontSize: 15, fontWeight: "bold", color: "#3e2723" },
  btnEliminar: {
    backgroundColor: "#e53935",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    marginTop: 12,
  },
  btnEliminarText: { color: "#fff", fontSize: 14, fontWeight: "bold" },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 25,
    width: "90%",
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3e2723",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3e2723",
    marginTop: 15,
    marginBottom: 8,
  },
  pedidoOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  pedidoOptionSelected: {
    backgroundColor: "#e8f5e9",
    borderColor: "#4caf50",
  },
  pedidoOptionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3e2723",
  },
  pedidoOptionSubtitle: {
    fontSize: 13,
    color: "#8d6e63",
    marginTop: 2,
  },
  pedidoEstado: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
  resumenPedido: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  resumenProducto: {
    fontSize: 13,
    color: "#4e342e",
    marginBottom: 4,
  },
  resumenTotal: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4caf50",
    marginTop: 8,
  },
  input: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#d7ccc8",
  },
  cambioPreview: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#e3f2fd",
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
  },
  cambioPreviewLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1976d2",
  },
  cambioPreviewValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1976d2",
  },
  modalBotones: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
    gap: 12,
  },
  btnCancelar: {
    flex: 1,
    backgroundColor: "#e0e0e0",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  btnCancelarText: {
    color: "#424242",
    fontWeight: "bold",
    fontSize: 16,
  },
  btnConfirmar: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#4caf50",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnConfirmarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});

export default Ventas;