// Pedidos.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import NavBar from "../Components/NavBar";
import {
  getPedidos,
  crearPedido,
  actualizarEstadoPedido,
  eliminarPedido,
} from "../services/pedidosService";
import { getProductos } from "../services/productService";

// Función que genera números 000000001 → 000000002
const generarNumeroPedido = (num) => {
  return String(num).padStart(9, "0");
};

const Pedidos = ({ navigation }) => {
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Modal para crear pedido
  const [modalVisible, setModalVisible] = useState(false);
  const [productosSeleccionados, setProductosSeleccionados] = useState([]);
  const [productoActual, setProductoActual] = useState(null);
  const [cantidadActual, setCantidadActual] = useState("1");
  
  // Contador para generar IDs únicos
  const [contadorPedido, setContadorPedido] = useState(1);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setRefreshing(true);
    try {
      // Cargar pedidos
      const pedidosData = await getPedidos();
      setPedidos(pedidosData);
      
      // Calcular el próximo número de pedido
      if (pedidosData.length > 0) {
        // Ordenar pedidos por ID para obtener el último
        const pedidosOrdenados = [...pedidosData].sort((a, b) => {
          const numA = parseInt(a.id);
          const numB = parseInt(b.id);
          return numB - numA;
        });
        const ultimoId = pedidosOrdenados[0].id;
        const ultimoNumero = parseInt(ultimoId);
        setContadorPedido(ultimoNumero + 1);
      }
      
      // Cargar productos para selector
      const productosData = await getProductos();
      setProductos(productosData);
      
      console.log(` Cargados ${pedidosData.length} pedidos y ${productosData.length} productos`);
    } catch (error) {
      console.error(" Error al cargar datos:", error);
      Alert.alert("Error", "No se pudieron cargar los datos");
    } finally {
      setRefreshing(false);
    }
  };

  const abrirModalNuevoPedido = () => {
    setProductosSeleccionados([]);
    setProductoActual(null);
    setCantidadActual("1");
    setModalVisible(true);
  };

  const agregarProductoAPedido = () => {
    if (!productoActual) {
      Alert.alert("Error", "Selecciona un producto");
      return;
    }
    
    const cantidad = parseInt(cantidadActual);
    if (!cantidad || cantidad < 1) {
      Alert.alert("Error", "La cantidad debe ser mayor a 0");
      return;
    }
    
    // Verificar stock disponible (si tu tabla productos tiene campo cantidad/stock)
    // Si no tiene stock en productos, puedes eliminar esta validación
    if (productoActual.cantidad !== undefined && cantidad > productoActual.cantidad) {
      Alert.alert("Error", `Stock insuficiente. Solo hay ${productoActual.cantidad} unidades disponibles`);
      return;
    }
    
    // Verificar si el producto ya está en la lista
    const productoExiste = productosSeleccionados.find(
      p => p.producto_id === productoActual.id
    );
    
    if (productoExiste) {
      // Actualizar cantidad
      const nuevaCantidad = productoExiste.cantidad + cantidad;
      
      // Verificar stock con la nueva cantidad (si aplica)
      if (productoActual.cantidad !== undefined && nuevaCantidad > productoActual.cantidad) {
        Alert.alert("Error", `Stock insuficiente. Solo hay ${productoActual.cantidad} unidades disponibles`);
        return;
      }
      
      setProductosSeleccionados(prev =>
        prev.map(p =>
          p.producto_id === productoActual.id
            ? { ...p, cantidad: nuevaCantidad }
            : p
        )
      );
    } else {
      // Agregar nuevo producto con su precio real desde inventario
      const nuevoProducto = {
        producto_id: productoActual.id,
        nombre: productoActual.nombre,
        precio: parseFloat(productoActual.precio), // Usar precio del inventario
        cantidad: cantidad,
      };
      setProductosSeleccionados(prev => [...prev, nuevoProducto]);
    }
    
    // Limpiar selección
    setProductoActual(null);
    setCantidadActual("1");
  };

  const eliminarProductoDePedido = (producto_id) => {
    setProductosSeleccionados(prev =>
      prev.filter(p => p.producto_id !== producto_id)
    );
  };

  const confirmarPedido = async () => {
    if (productosSeleccionados.length === 0) {
      Alert.alert("Error", "Agrega al menos un producto al pedido");
      return;
    }

    // Calcular total en el frontend para verificar
    const totalCalculado = productosSeleccionados.reduce(
      (sum, p) => sum + p.precio * p.cantidad, 
      0
    );
    
    console.log(" Total calculado en frontend:", totalCalculado);
    console.log(" Productos a enviar:", productosSeleccionados);

    setLoading(true);
    try {
      const nuevoPedidoId = generarNumeroPedido(contadorPedido);
      
      const pedidoData = {
        id: nuevoPedidoId,
        productos: productosSeleccionados,
        tiempo_estimado: 10, // Tiempo por defecto en minutos
      };
      
      console.log(" Enviando pedido al servidor:", pedidoData);
      
      const response = await crearPedido(pedidoData);
      
      console.log(" Respuesta del servidor:", response);
      
      if (response.success) {
        const totalServidor = response.total || 0;
        console.log(" Total del servidor:", totalServidor);
        
        Alert.alert(
          "¡Éxito!", 
          `Pedido #${nuevoPedidoId} creado correctamente\nTotal: ${totalServidor.toFixed(2)}`
        );
        setModalVisible(false);
        setContadorPedido(contadorPedido + 1);
        cargarDatos();
      } else {
        Alert.alert("Error", response.message || "No se pudo crear el pedido");
      }
    } catch (error) {
      console.error(" Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const cambiarEstadoPedido = async (pedidoId, estadoActual) => {
    let nuevoEstado;
    if (estadoActual === "pendiente") nuevoEstado = "en preparación";
    else if (estadoActual === "en preparación") nuevoEstado = "listo";
    else nuevoEstado = "pendiente";

    setLoading(true);
    try {
      const response = await actualizarEstadoPedido(pedidoId, nuevoEstado);
      
      if (response.success) {
        Alert.alert("¡Éxito!", `Estado cambiado a: ${nuevoEstado}`);
        cargarDatos();
      } else {
        Alert.alert("Error", response.message || "No se pudo actualizar el estado");
      }
    } catch (error) {
      console.error(" Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const confirmarEliminarPedido = (pedidoId) => {
    Alert.alert(
      "Eliminar pedido",
      "¿Estás seguro de que deseas eliminar este pedido?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => handleEliminarPedido(pedidoId),
        },
      ]
    );
  };

  const handleEliminarPedido = async (pedidoId) => {
    setLoading(true);
    try {
      const response = await eliminarPedido(pedidoId);
      
      if (response.success) {
        Alert.alert("¡Éxito!", "Pedido eliminado correctamente");
        cargarDatos();
      } else {
        Alert.alert("Error", response.message || "No se pudo eliminar el pedido");
      }
    } catch (error) {
      console.error(" Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const totalPendientes = pedidos.filter((p) => p.estado === "pendiente").length;

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={["#2b1a14", "#3e2723"]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Pedidos</Text>
            <Text style={styles.headerSubtitle}>
              {pedidos.length} pedidos registrados
            </Text>
          </View>

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Pendientes</Text>
            <Text style={styles.totalAmount}>{totalPendientes}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.btnNuevoPedido}
          onPress={abrirModalNuevoPedido}
          disabled={loading}
        >
          <Ionicons name="add-circle" size={24} color="#fff" />
          <Text style={styles.btnNuevoPedidoText}>Nuevo Pedido</Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3e2723" />
            <Text style={styles.loadingText}>Cargando pedidos...</Text>
          </View>
        ) : pedidos.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={80} color="#d7ccc8" />
            <Text style={styles.emptyText}>No hay pedidos</Text>
            <Text style={styles.emptySubtext}>
              Crea tu primer pedido usando el botón de arriba
            </Text>
          </View>
        ) : (
          pedidos.map((pedido) => (
            <View key={pedido.id} style={styles.pedidoCard}>
              <View style={styles.pedidoHeader}>
                <Ionicons name="receipt-outline" size={30} color="#c9a880" />
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <Text style={styles.pedidoId}>Pedido #{pedido.id}</Text>
                  <Text
                    style={[
                      styles.pedidoEstado,
                      pedido.estado === "pendiente" && { color: "#ff7043" },
                      pedido.estado === "en preparación" && { color: "#ffa000" },
                      pedido.estado === "listo" && { color: "#66bb6a" },
                    ]}
                  >
                    {pedido.estado.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {pedido.productos.map((prod, idx) => (
                <View key={idx} style={styles.productRow}>
                  <Text style={styles.productName}>{prod.nombre}</Text>
                  <Text style={styles.productQty}>x{prod.cantidad}</Text>
                  <Text style={styles.productPrice}>${prod.precio.toFixed(2)}</Text>
                </View>
              ))}

              <View style={styles.divider} />

              <Text style={styles.totalText}>
                Total: ${pedido.total.toFixed(2)}
              </Text>

              {/* ACCIONES */}
              <View style={styles.accionesContainer}>
                <TouchableOpacity
                  style={[styles.btnAccion, { backgroundColor: "#8d6e63" }]}
                  onPress={() => cambiarEstadoPedido(pedido.id, pedido.estado)}
                  disabled={loading}
                >
                  <Ionicons name="sync-outline" size={18} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnAccion, { backgroundColor: "#e53935" }]}
                  onPress={() => confirmarEliminarPedido(pedido.id)}
                  disabled={loading}
                >
                  <Ionicons name="trash-outline" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* MODAL NUEVO PEDIDO */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Pedido</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close-circle" size={32} color="#8d6e63" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Selector de producto */}
              <Text style={styles.label}>Seleccionar Producto</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={productoActual?.id}
                  onValueChange={(itemValue) => {
                    const prod = productos.find(p => p.id === itemValue);
                    setProductoActual(prod);
                  }}
                  style={styles.picker}
                >
                  <Picker.Item label="-- Selecciona un producto --" value={null} />
                  {productos.map((item) => (
                    <Picker.Item
                      key={item.id}
                      label={`${item.nombre} - ${parseFloat(item.precio).toFixed(2)}`}
                      value={item.id}
                    />
                  ))}
                </Picker>
              </View>

              {/* Mostrar información del producto seleccionado */}
              {productoActual && (
                <View style={styles.productoInfo}>
                  <Text style={styles.productoInfoText}>
                    📦 {productoActual.nombre}
                  </Text>
                  <Text style={styles.productoInfoText}>
                    💰 Precio: ${parseFloat(productoActual.precio).toFixed(2)}
                  </Text>
                  {productoActual.volumen && (
                    <Text style={styles.productoInfoText}>
                      📏 Volumen: {productoActual.volumen}
                    </Text>
                  )}
                  {productoActual.tiempo_preparacion && (
                    <Text style={styles.productoInfoText}>
                      ⏱️ Tiempo de preparación: {productoActual.tiempo_preparacion} min
                    </Text>
                  )}
                </View>
              )}

              {/* Cantidad */}
              <Text style={styles.label}>Cantidad</Text>
              <View style={styles.cantidadControles}>
                <TouchableOpacity
                  style={styles.btnCantidad}
                  onPress={() => {
                    const cant = parseInt(cantidadActual) || 1;
                    if (cant > 1) setCantidadActual(String(cant - 1));
                  }}
                >
                  <Ionicons name="remove" size={20} color="#fff" />
                </TouchableOpacity>
                
                <Text style={styles.cantidadTexto}>{cantidadActual}</Text>
                
                <TouchableOpacity
                  style={styles.btnCantidad}
                  onPress={() => {
                    const cant = parseInt(cantidadActual) || 1;
                    setCantidadActual(String(cant + 1));
                  }}
                >
                  <Ionicons name="add" size={20} color="#fff" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.btnAgregarProducto}
                onPress={agregarProductoAPedido}
              >
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.btnAgregarProductoText}>
                  Agregar al pedido
                </Text>
              </TouchableOpacity>

              {/* Lista de productos agregados */}
              {productosSeleccionados.length > 0 && (
                <>
                  <View style={styles.divider} />
                  <Text style={styles.label}>Productos en el pedido:</Text>
                  
                  {productosSeleccionados.map((prod, idx) => (
                    <View key={idx} style={styles.productoAgregado}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.productoAgregadoNombre}>
                          {prod.nombre}
                        </Text>
                        <Text style={styles.productoAgregadoDetalle}>
                          x{prod.cantidad} × ${prod.precio.toFixed(2)} = ${(prod.precio * prod.cantidad).toFixed(2)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => eliminarProductoDePedido(prod.producto_id)}
                      >
                        <Ionicons name="trash" size={20} color="#e53935" />
                      </TouchableOpacity>
                    </View>
                  ))}

                  <Text style={styles.totalPedido}>
                    Total: $
                    {productosSeleccionados
                      .reduce((sum, p) => sum + p.precio * p.cantidad, 0)
                      .toFixed(2)}
                  </Text>
                </>
              )}

              {/* Botones finales */}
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
                  onPress={confirmarPedido}
                  disabled={loading || productosSeleccionados.length === 0}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-done" size={20} color="#fff" />
                      <Text style={styles.btnConfirmarText}>
                        Confirmar Pedido
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <NavBar activeScreen="Pedidos" navigation={navigation} />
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
  totalAmount: { fontSize: 24, color: "#ffab91", fontWeight: "bold" },
  btnNuevoPedido: {
    backgroundColor: "#4caf50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  btnNuevoPedidoText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  content: { flex: 1, padding: 20 },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: "#8d6e63",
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
  pedidoCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    elevation: 4,
  },
  pedidoHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  pedidoId: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#3e2723",
  },
  pedidoEstado: {
    fontSize: 14,
    marginTop: 3,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
    alignItems: "center",
  },
  productName: { fontSize: 15, color: "#4e342e", flex: 1 },
  productQty: { fontSize: 15, color: "#6d4c41", marginRight: 10 },
  productPrice: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#3e2723",
  },
  totalText: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "right",
    color: "#4caf50",
  },
  accionesContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    gap: 8,
  },
  btnAccion: {
    padding: 10,
    borderRadius: 10,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  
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
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#d7ccc8",
    borderRadius: 12,
    backgroundColor: "#fafafa",
    overflow: "hidden",
  },
  picker: {
    height: 50,
  },
  productoInfo: {
    backgroundColor: "#e8f5e9",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  productoInfoText: {
    fontSize: 14,
    color: "#2e7d32",
    marginBottom: 4,
  },
  cantidadControles: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  btnCantidad: {
    backgroundColor: "#8d6e63",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  cantidadTexto: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3e2723",
    minWidth: 40,
    textAlign: "center",
  },
  btnAgregarProducto: {
    backgroundColor: "#2196f3",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    marginTop: 15,
  },
  btnAgregarProductoText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  productoAgregado: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  productoAgregadoNombre: {
    fontSize: 15,
    fontWeight: "600",
    color: "#3e2723",
  },
  productoAgregadoDetalle: {
    fontSize: 13,
    color: "#8d6e63",
    marginTop: 2,
  },
  totalPedido: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "right",
    color: "#4caf50",
    marginTop: 10,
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

export default Pedidos;