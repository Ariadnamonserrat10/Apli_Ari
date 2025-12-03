// Inventario.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Image,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from '@expo/vector-icons';
import NavBar from "../Components/NavBar";

const Inventario = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editando, setEditando] = useState(false);
  const [itemActual, setItemActual] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  
  const [nombre, setNombre] = useState("");
  const [paraQue, setParaQue] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [imagen, setImagen] = useState("");

  const limpiarFormulario = () => {
    setNombre("");
    setParaQue("");
    setCantidad("");
    setImagen("");
    setEditando(false);
    setItemActual(null);
  };

  const agregarItem = () => {
    if (!nombre || !paraQue || !cantidad) {
      Alert.alert("Error", "Por favor completa todos los campos obligatorios");
      return;
    }

    const nuevoItem = {
      id: Date.now().toString(),
      nombre,
      paraQue,
      cantidad: parseInt(cantidad),
      imagen: imagen || "https://via.placeholder.com/150",
    };

    setItems([...items, nuevoItem]);
    limpiarFormulario();
    setModalVisible(false);
    Alert.alert("Éxito", "Item agregado al inventario");
  };

  const editarItem = () => {
    if (!nombre || !paraQue || !cantidad) {
      Alert.alert("Error", "Por favor completa todos los campos obligatorios");
      return;
    }

    const itemsActualizados = items.map((item) =>
      item.id === itemActual.id
        ? {
            ...item,
            nombre,
            paraQue,
            cantidad: parseInt(cantidad),
            imagen: imagen || "https://via.placeholder.com/150",
          }
        : item
    );

    setItems(itemsActualizados);
    limpiarFormulario();
    setModalVisible(false);
    Alert.alert("Éxito", "Item actualizado correctamente");
  };

  const eliminarItem = (id) => {
    Alert.alert(
      "Confirmar eliminación",
      "¿Estás seguro de eliminar este item?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            setItems(items.filter((item) => item.id !== id));
            Alert.alert("Éxito", "Item eliminado del inventario");
          },
        },
      ]
    );
  };

  const abrirModalEditar = (item) => {
    setEditando(true);
    setItemActual(item);
    setNombre(item.nombre);
    setParaQue(item.paraQue);
    setCantidad(item.cantidad.toString());
    setImagen(item.imagen);
    setModalVisible(true);
  };

  const abrirModalAgregar = () => {
    limpiarFormulario();
    setModalVisible(true);
  };

  const itemsFiltrados = items.filter((item) =>
    item.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0);

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#2b1a14", "#3e2723"]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Inventario</Text>
            <Text style={styles.headerSubtitle}>
              {items.length} items • {totalItems} unidades totales
            </Text>
          </View>
          <TouchableOpacity
            style={styles.btnAgregarHeader}
            onPress={abrirModalAgregar}
          >
            <Ionicons name="add-circle" size={40} color="#4caf50" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#8d6e63" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar en inventario..."
            placeholderTextColor="#8d6e63"
            value={busqueda}
            onChangeText={setBusqueda}
          />
          {busqueda.length > 0 && (
            <TouchableOpacity onPress={() => setBusqueda("")}>
              <Ionicons name="close-circle" size={20} color="#8d6e63" />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {itemsFiltrados.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={80} color="#d7ccc8" />
            <Text style={styles.emptyText}>
              {busqueda ? "No se encontraron items" : "Inventario vacío"}
            </Text>
            <Text style={styles.emptySubtext}>
              {busqueda
                ? "Intenta con otra búsqueda"
                : "Agrega tu primer item usando el botón +"}
            </Text>
          </View>
        ) : (
          <View style={styles.itemsList}>
            {itemsFiltrados.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <Image
                  source={{ uri: item.imagen }}
                  style={styles.itemImagen}
                />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemNombre}>{item.nombre}</Text>
                  <View style={styles.itemParaQue}>
                    <Ionicons name="information-circle" size={14} color="#8d6e63" />
                    <Text style={styles.itemParaQueText}>{item.paraQue}</Text>
                  </View>
                  <View style={styles.itemFooter}>
                    <View style={styles.cantidadContainer}>
                      <Ionicons name="layers" size={16} color="#4caf50" />
                      <Text style={styles.cantidadLabel}>Cantidad:</Text>
                      <Text style={styles.cantidadValue}>{item.cantidad}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.itemBotones}>
                  <TouchableOpacity
                    style={styles.btnEditar}
                    onPress={() => abrirModalEditar(item)}
                  >
                    <Ionicons name="pencil" size={18} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.btnEliminar}
                    onPress={() => eliminarItem(item.id)}
                  >
                    <Ionicons name="trash" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          limpiarFormulario();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editando ? "Editar Item" : "Nuevo Item"}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  limpiarFormulario();
                }}
              >
                <Ionicons name="close-circle" size={32} color="#8d6e63" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>
                <Ionicons name="pricetag" size={16} color="#3e2723" /> Nombre *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Café en grano"
                value={nombre}
                onChangeText={setNombre}
              />

              <Text style={styles.label}>
                <Ionicons name="help-circle" size={16} color="#3e2723" /> ¿Para qué es? *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Preparar cappuccino"
                value={paraQue}
                onChangeText={setParaQue}
              />

              <Text style={styles.label}>
                <Ionicons name="layers" size={16} color="#3e2723" /> Cantidad *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 50"
                value={cantidad}
                onChangeText={setCantidad}
                keyboardType="numeric"
              />

              <Text style={styles.label}>
                <Ionicons name="image" size={16} color="#3e2723" /> URL de Imagen
              </Text>
              <TextInput
                style={styles.input}
                placeholder="https://ejemplo.com/imagen.jpg"
                value={imagen}
                onChangeText={setImagen}
              />

              <View style={styles.modalBotones}>
                <TouchableOpacity
                  style={styles.btnCancelar}
                  onPress={() => {
                    setModalVisible(false);
                    limpiarFormulario();
                  }}
                >
                  <Ionicons name="close" size={20} color="#424242" />
                  <Text style={styles.btnCancelarText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnGuardar}
                  onPress={editando ? editarItem : agregarItem}
                >
                  <Ionicons
                    name={editando ? "checkmark-done" : "add"}
                    size={20}
                    color="#fff"
                  />
                  <Text style={styles.btnGuardarText}>
                    {editando ? "Actualizar" : "Guardar"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <NavBar activeScreen="Inventario" navigation={navigation} />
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
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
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
  btnAgregarHeader: {
    padding: 5,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#3e2723",
    marginLeft: 10,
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
  itemsList: {
    gap: 15,
  },
  itemCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  itemImagen: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 15,
  },
  itemInfo: {
    flex: 1,
  },
  itemNombre: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#3e2723",
    marginBottom: 6,
  },
  itemParaQue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 10,
  },
  itemParaQueText: {
    fontSize: 13,
    color: "#8d6e63",
  },
  itemFooter: {
    flexDirection: "row",
    alignItems: "center",
  },
  cantidadContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 6,
  },
  cantidadLabel: {
    fontSize: 12,
    color: "#4caf50",
    fontWeight: "600",
  },
  cantidadValue: {
    fontSize: 14,
    color: "#4caf50",
    fontWeight: "bold",
  },
  itemBotones: {
    justifyContent: "center",
    gap: 10,
  },
  btnEditar: {
    backgroundColor: "#2196f3",
    padding: 10,
    borderRadius: 10,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  btnEliminar: {
    backgroundColor: "#f44336",
    padding: 10,
    borderRadius: 10,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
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
    maxHeight: "80%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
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
  input: {
    borderWidth: 1,
    borderColor: "#d7ccc8",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    backgroundColor: "#fafafa",
  },
  modalBotones: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
    gap: 12,
  },
  btnCancelar: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#e0e0e0",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnCancelarText: {
    color: "#424242",
    fontWeight: "bold",
    fontSize: 16,
  },
  btnGuardar: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#4caf50",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnGuardarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default Inventario;