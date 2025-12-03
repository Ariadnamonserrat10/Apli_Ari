// Pedidos.js
import React, { useState, useRef, useEffect } from "react";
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

// Función que genera números 000000001 → 000000002
const generarNumeroPedido = (num) => {
  return String(num).padStart(9, "0");
};

const Pedidos = ({ navigation }) => {
  const [contadorPedido, setContadorPedido] = useState(3); // ya hay 3 pedidos iniciales
  const timersRef = useRef({}); // para limpiar timeouts si hace falta

  const [pedidos, setPedidos] = useState([
    {
      id: generarNumeroPedido(1),
      estado: "pendiente",
      productos: [
        { nombre: "Café Americano", cantidad: 2, precio: 45 },
        { nombre: "Latte", cantidad: 1, precio: 60 },
      ],
    },
    {
      id: generarNumeroPedido(2),
      estado: "en preparación",
      productos: [
        { nombre: "Cappuccino", cantidad: 1, precio: 55 },
        { nombre: "Croissant", cantidad: 2, precio: 30 },
      ],
    },
    {
      id: generarNumeroPedido(3),
      estado: "listo",
      productos: [{ nombre: "Mocha Frappé", cantidad: 1, precio: 75 }],
    },
  ]);

  const totalPendientes = pedidos.filter((p) => p.estado === "pendiente").length;

  // FORMULARIO NUEVO PEDIDO
  const [nuevoProducto, setNuevoProducto] = useState("");
  const [nuevoPrecio, setNuevoPrecio] = useState("");
  const [nuevaCantidad, setNuevaCantidad] = useState("");

  // Estados para UI de acciones por pedido (editar, tomar tiempo, etc)
  const [editingPedidoId, setEditingPedidoId] = useState(null);
  const [editProductoIdx, setEditProductoIdx] = useState(null);
  const [editNombre, setEditNombre] = useState("");
  const [editPrecio, setEditPrecio] = useState("");
  const [editCantidad, setEditCantidad] = useState("");

  const [tomarTiempoId, setTomarTiempoId] = useState(null);
  const [tiempoIngresado, setTiempoIngresado] = useState(""); // minutos (simulados)

  // Registrar nuevo pedido (mantiene interfaz original)
  const registrarPedido = () => {
    if (!nuevoProducto || !nuevoPrecio || !nuevaCantidad) return;

    const nuevoContador = contadorPedido + 1;
    const idNuevo = generarNumeroPedido(nuevoContador);
    setContadorPedido(nuevoContador);

    const nuevoPedido = {
      id: idNuevo,
      estado: "pendiente",
      productos: [
        {
          nombre: nuevoProducto,
          precio: parseFloat(nuevoPrecio),
          cantidad: parseInt(nuevaCantidad),
        },
      ],
    };

    setPedidos((prev) => [...prev, nuevoPedido]);

    setNuevoProducto("");
    setNuevoPrecio("");
    setNuevaCantidad("");
  };

  // Cambiar estado manual (ciclo pendiente -> en preparación -> listo)
  const cambiarEstado = (pedidoId) => {
    setPedidos((prev) =>
      prev.map((p) => {
        if (p.id !== pedidoId) return p;
        let siguiente;
        if (p.estado === "pendiente") siguiente = "en preparación";
        else if (p.estado === "en preparación") siguiente = "listo";
        else siguiente = "pendiente";
        return { ...p, estado: siguiente };
      })
    );
  };

  // Eliminar pedido
  const eliminarPedido = (pedidoId) => {
    Alert.alert("Eliminar pedido", "¿Seguro que desea eliminar este pedido?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          // limpiar timers asociados
          if (timersRef.current[pedidoId]) {
            clearTimeout(timersRef.current[pedidoId].t1);
            clearTimeout(timersRef.current[pedidoId].t2);
            delete timersRef.current[pedidoId];
          }
          setPedidos((prev) => prev.filter((p) => p.id !== pedidoId));
        },
      },
    ]);
  };

  // Editar producto dentro de pedido: abrir editor
  const abrirEditorProducto = (pedidoId, idx) => {
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;
    const prod = pedido.productos[idx];
    setEditingPedidoId(pedidoId);
    setEditProductoIdx(idx);
    setEditNombre(prod.nombre);
    setEditPrecio(String(prod.precio));
    setEditCantidad(String(prod.cantidad));
  };

  // Guardar edición
  const guardarEdicion = () => {
    if (editingPedidoId == null || editProductoIdx == null) return;
    setPedidos((prev) =>
      prev.map((p) => {
        if (p.id !== editingPedidoId) return p;
        const productos = [...p.productos];
        productos[editProductoIdx] = {
          nombre: editNombre,
          precio: parseFloat(editPrecio) || 0,
          cantidad: parseInt(editCantidad) || 1,
        };
        return { ...p, productos };
      })
    );
    // limpiar editor
    setEditingPedidoId(null);
    setEditProductoIdx(null);
    setEditNombre("");
    setEditPrecio("");
    setEditCantidad("");
  };

  // Tomar pedido: solicita tiempo (minutos) y simula transición automática
  const tomarPedido = (pedidoId) => {
    // mostrar input inline (usa tomarTiempoId)
    setTomarTiempoId(pedidoId);
    setTiempoIngresado("");
  };

  // Confirmar tiempo y arrancar simulación (5s -> en preparación, 10s -> listo + generar venta)
  const confirmarTomarPedido = (pedidoId) => {
    // si no hay tiempo ingresado, tomar 5 por defecto
    const tiempoMin = parseInt(tiempoIngresado) || 5;
    // simulation uses 5s increments representing 5 minutes
    // limpiar posibles timers anteriores
    if (timersRef.current[pedidoId]) {
      clearTimeout(timersRef.current[pedidoId].t1);
      clearTimeout(timersRef.current[pedidoId].t2);
    }

    // primero set a en preparación después de 5s
    const t1 = setTimeout(() => {
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? { ...p, estado: "en preparación" } : p))
      );
    }, 5000);

    // luego listo después de 10s (y generar venta)
    const t2 = setTimeout(() => {
      setPedidos((prev) => {
        const pedidoObj = prev.find((p) => p.id === pedidoId);
        if (!pedidoObj) return prev;
        // crear venta a partir del pedido
        const total = pedidoObj.productos.reduce(
          (sum, prod) => sum + prod.precio * prod.cantidad,
          0
        );
        const now = new Date();
        const fecha = now.toISOString().split("T")[0];
        const hora = now.toLocaleTimeString();

        const nuevaVenta = {
          id: pedidoObj.id, // usa el número de pedido como id de venta
          pedidoId: pedidoObj.id,
          producto: pedidoObj.productos.map((p) => p.nombre).join(", "),
          productos: pedidoObj.productos,
          fecha,
          hora,
          precio: total,
          pagoCon: total, // por defecto pago exacto; el usuario puede editar en Ventas si desea
          cambio: 0,
        };

        // enviar a Ventas por params en navegación
        navigation.navigate("Ventas", { newSale: nuevaVenta });

        // eliminar pedido de la lista (porque ya fue convertido a venta)
        return prev.filter((p) => p.id !== pedidoId);
      });
    }, 10000);

    timersRef.current[pedidoId] = { t1, t2 };
    // cerrar el input de tiempo
    setTomarTiempoId(null);
    setTiempoIngresado("");
  };

  // Limpiar timers al desmontar
  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((obj) => {
        clearTimeout(obj.t1);
        clearTimeout(obj.t2);
      });
      timersRef.current = {};
    };
  }, []);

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
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* FORMULARIO NUEVO PEDIDO */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Registrar nuevo pedido</Text>

          <Text style={styles.formLabel}>Producto</Text>
          <TextInput
            value={nuevoProducto}
            onChangeText={setNuevoProducto}
            style={styles.input}
            placeholder="Nombre del producto"
          />

          <Text style={styles.formLabel}>Precio</Text>
          <TextInput
            keyboardType="numeric"
            value={nuevoPrecio}
            onChangeText={setNuevoPrecio}
            style={styles.input}
            placeholder="45"
          />

          <Text style={styles.formLabel}>Cantidad</Text>
          <TextInput
            keyboardType="numeric"
            value={nuevaCantidad}
            onChangeText={setNuevaCantidad}
            style={styles.input}
            placeholder="1"
          />

          <TouchableOpacity style={styles.btnAgregar} onPress={registrarPedido}>
            <Ionicons name="add-circle-outline" size={22} color="#fff" />
            <Text style={styles.btnAgregarText}>Agregar pedido</Text>
          </TouchableOpacity>
        </View>

        {/* LISTA DE PEDIDOS */}
        {pedidos.map((pedido) => {
          const total = pedido.productos.reduce(
            (sum, p) => sum + p.precio * p.cantidad,
            0
          );

          return (
            <View key={pedido.id} style={styles.pedidoCard}>
              <View style={styles.pedidoHeader}>
                <Ionicons name="receipt-outline" size={30} color="#c9a880" />
                <View style={{ marginLeft: 10 }}>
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
                  <Text style={styles.productPrice}>${prod.precio}</Text>

                  {/* botones editar producto / eliminar producto */}
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => abrirEditorProducto(pedido.id, idx)}
                      style={{ marginLeft: 8 }}
                    >
                      <Ionicons name="pencil-outline" size={18} color="#8d6e63" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              {/* editor inline */}
              {editingPedidoId === pedido.id && (
                <View style={{ marginTop: 8 }}>
                  <Text style={styles.formLabel}>Editar producto</Text>
                  <TextInput
                    value={editNombre}
                    onChangeText={setEditNombre}
                    style={styles.input}
                    placeholder="Nombre"
                  />
                  <TextInput
                    value={editPrecio}
                    onChangeText={setEditPrecio}
                    style={styles.input}
                    placeholder="Precio"
                    keyboardType="numeric"
                  />
                  <TextInput
                    value={editCantidad}
                    onChangeText={setEditCantidad}
                    style={styles.input}
                    placeholder="Cantidad"
                    keyboardType="numeric"
                  />
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                    <TouchableOpacity
                      style={[styles.btnAgregar, { flex: 1, backgroundColor: "#1976d2" }]}
                      onPress={guardarEdicion}
                    >
                      <Text style={styles.btnAgregarText}>Guardar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.btnAgregar, { flex: 1, backgroundColor: "#9e9e9e" }]}
                      onPress={() => {
                        setEditingPedidoId(null);
                        setEditProductoIdx(null);
                      }}
                    >
                      <Text style={styles.btnAgregarText}>Cancelar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              <View style={styles.divider} />

              <Text style={styles.totalText}>Total: ${total.toFixed(2)}</Text>

              {/* ACCIONES */}
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 12 }}>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {pedido.estado === "pendiente" && (
                    <TouchableOpacity
                      style={[styles.btnAgregar, { backgroundColor: "#ffa000" }]}
                      onPress={() => tomarPedido(pedido.id)}
                    >
                      <Ionicons name="play-outline" size={18} color="#fff" />
                      <Text style={styles.btnAgregarText}>Tomar</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={[styles.btnAgregar, { backgroundColor: "#8d6e63" }]}
                    onPress={() => cambiarEstado(pedido.id)}
                  >
                    <Ionicons name="sync-outline" size={18} color="#fff" />
                    <Text style={styles.btnAgregarText}>Cambiar estado</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btnAgregar, { backgroundColor: "#e53935" }]}
                    onPress={() => eliminarPedido(pedido.id)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#fff" />
                    <Text style={styles.btnAgregarText}>Eliminar</Text>
                  </TouchableOpacity>
                </View>

                <Text style={{ alignSelf: "center", color: "#6d4c41" }}>ID: {pedido.id}</Text>
              </View>

              {/* input de tiempo al tomar pedido */}
              {tomarTiempoId === pedido.id && (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.formLabel}>Tiempo en minutos (simulado)</Text>
                  <TextInput
                    value={tiempoIngresado}
                    onChangeText={setTiempoIngresado}
                    style={styles.input}
                    placeholder="5"
                    keyboardType="numeric"
                  />
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                    <TouchableOpacity
                      style={[styles.btnAgregar, { flex: 1 }]}
                      onPress={() => confirmarTomarPedido(pedido.id)}
                    >
                      <Text style={styles.btnAgregarText}>Iniciar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.btnAgregar, { flex: 1, backgroundColor: "#9e9e9e" }]}
                      onPress={() => {
                        setTomarTiempoId(null);
                        setTiempoIngresado("");
                      }}
                    >
                      <Text style={styles.btnAgregarText}>Cancelar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          );
        })}

        <View style={{ height: 120 }} />
      </ScrollView>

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

  content: { flex: 1, padding: 20 },

  /* FORMULARIO */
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

  /* LISTA PEDIDOS */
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
  },
  productName: { fontSize: 15, color: "#4e342e" },
  productQty: { fontSize: 15, color: "#6d4c41" },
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
});

export default Pedidos;
