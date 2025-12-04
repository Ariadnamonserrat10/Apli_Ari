// Inventario.js
import React, { useState, useEffect } from "react";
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
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import NavBar from "../Components/NavBar";
import {
  getInventario,
  crearItemInventario,
  actualizarItemInventario,
  eliminarItemInventario,
} from "../services/inventarioService";

const Inventario = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editando, setEditando] = useState(false);
  const [itemActual, setItemActual] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  const [nombre, setNombre] = useState("");
  const [paraQue, setParaQue] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [imagen, setImagen] = useState(null); // Cambiado para manejar base64

  useEffect(() => {
    solicitarPermisos();
    cargarInventario();
  }, []);

  const solicitarPermisos = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permisos necesarios",
        "Se necesitan permisos para acceder a la galería"
      );
    }
  };

  const cargarInventario = async () => {
    setRefreshing(true);
    try {
      console.log(" Cargando inventario...");
      const data = await getInventario();

      if (data) {
        console.log(` Se cargaron ${data.length} items`);
        setItems(data);
      } else {
        Alert.alert("Error", "No se pudieron cargar los items del inventario");
      }
    } catch (error) {
      console.error(" Error al cargar inventario:", error);
      Alert.alert(
        "Error de Conexión",
        "Verifica que el servidor esté corriendo y que estés en la misma red"
      );
    } finally {
      setRefreshing(false);
    }
  };

  const seleccionarImagen = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7, // Compresión para reducir tamaño
        base64: true, // IMPORTANTE: Obtener base64
      });

      if (!result.canceled) {
        const imageUri = result.assets[0].uri;
        const base64 = result.assets[0].base64;
        
        // Detectar el tipo de imagen
        let mimeType = "image/jpeg";
        if (imageUri.includes(".png")) {
          mimeType = "image/png";
        } else if (imageUri.includes(".jpg") || imageUri.includes(".jpeg")) {
          mimeType = "image/jpeg";
        }

        // Crear el string base64 completo con el data URL
        const imagenBase64 = `data:${mimeType};base64,${base64}`;
        
        console.log(" Imagen seleccionada, tamaño:", base64.length, "caracteres");
        setImagen(imagenBase64);
      }
    } catch (error) {
      console.error("Error al seleccionar imagen:", error);
      Alert.alert("Error", "No se pudo seleccionar la imagen");
    }
  };

  const tomarFoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== "granted") {
        Alert.alert(
          "Permisos necesarios",
          "Se necesitan permisos para usar la cámara"
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled) {
        const base64 = result.assets[0].base64;
        const imagenBase64 = `data:image/jpeg;base64,${base64}`;
        
        console.log(" Foto tomada, tamaño:", base64.length, "caracteres");
        setImagen(imagenBase64);
      }
    } catch (error) {
      console.error("Error al tomar foto:", error);
      Alert.alert("Error", "No se pudo tomar la foto");
    }
  };

  const mostrarOpcionesImagen = () => {
    Alert.alert(
      "Seleccionar imagen",
      "¿De dónde quieres obtener la imagen?",
      [
        {
          text: "Cámara",
          onPress: tomarFoto,
        },
        {
          text: "Galería",
          onPress: seleccionarImagen,
        },
        {
          text: "Cancelar",
          style: "cancel",
        },
      ]
    );
  };

  const limpiarFormulario = () => {
    setNombre("");
    setParaQue("");
    setCantidad("");
    setImagen(null);
    setEditando(false);
    setItemActual(null);
  };

  const validarFormulario = () => {
    if (!nombre.trim()) {
      Alert.alert("Error", "El nombre es obligatorio");
      return false;
    }
    if (!paraQue.trim()) {
      Alert.alert("Error", "El campo '¿Para qué es?' es obligatorio");
      return false;
    }
    if (!cantidad || parseInt(cantidad) < 0) {
      Alert.alert("Error", "La cantidad debe ser mayor o igual a 0");
      return false;
    }
    return true;
  };

  const agregarItem = async () => {
    if (!validarFormulario()) return;

    setLoading(true);

    try {
      console.log("Creando item...");
      const data = await crearItemInventario({
        nombre: nombre.trim(),
        paraQue: paraQue.trim(),
        cantidad: parseInt(cantidad),
        imagen: imagen, // Ya viene en formato base64 completo
      });

      console.log(" Respuesta crear:", data);

      if (data.success) {
        Alert.alert("¡Éxito!", "Item agregado al inventario correctamente");
        limpiarFormulario();
        setModalVisible(false);
        cargarInventario();
      } else {
        Alert.alert("Error", data.message || "No se pudo agregar el item");
      }
    } catch (error) {
      console.error(" Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const editarItem = async () => {
    if (!validarFormulario()) return;

    setLoading(true);

    try {
      console.log("Actualizando item...");
      const data = await actualizarItemInventario({
        id: itemActual.id,
        nombre: nombre.trim(),
        paraQue: paraQue.trim(),
        cantidad: parseInt(cantidad),
        imagen: imagen, // Puede ser base64 nuevo o la imagen existente
      });

      console.log(" Respuesta actualizar:", data);

      if (data.success) {
        Alert.alert("¡Éxito!", "Item actualizado correctamente");
        limpiarFormulario();
        setModalVisible(false);
        cargarInventario();
      } else {
        Alert.alert("Error", data.message || "No se pudo actualizar el item");
      }
    } catch (error) {
      console.error(" Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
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
          onPress: async () => {
            setLoading(true);
            try {
              console.log(" Eliminando item...");
              const data = await eliminarItemInventario(id);

              console.log(" Respuesta eliminar:", data);

              if (data.success) {
                Alert.alert("¡Éxito!", "Item eliminado del inventario");
                cargarInventario();
              } else {
                Alert.alert(
                  "Error",
                  data.message || "No se pudo eliminar el item"
                );
              }
            } catch (error) {
              console.error(" Error:", error);
              Alert.alert("Error", "No se pudo conectar con el servidor");
            } finally {
              setLoading(false);
            }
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
    setImagen(item.imagen || null); // Cargar la imagen existente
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
            disabled={loading}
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
        {refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3e2723" />
            <Text style={styles.loadingText}>Cargando inventario...</Text>
          </View>
        ) : itemsFiltrados.length === 0 ? (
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
                  source={{
                    uri:
                      item.imagen ||
                      "https://via.placeholder.com/150/8d6e63/ffffff?text=Sin+Imagen",
                  }}
                  style={styles.itemImagen}
                />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemNombre} numberOfLines={1}>
                    {item.nombre}
                  </Text>
                  <View style={styles.itemParaQue}>
                    <Ionicons
                      name="information-circle"
                      size={14}
                      color="#8d6e63"
                    />
                    <Text style={styles.itemParaQueText} numberOfLines={2}>
                      {item.paraQue}
                    </Text>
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
                    disabled={loading}
                  >
                    <Ionicons name="pencil" size={18} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.btnEliminar}
                    onPress={() => eliminarItem(item.id)}
                    disabled={loading}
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
                disabled={loading}
              >
                <Ionicons name="close-circle" size={32} color="#8d6e63" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Sección de Imagen */}
              <Text style={styles.label}>
                <Ionicons name="image" size={16} color="#3e2723" /> Imagen del
                producto
              </Text>
              <TouchableOpacity
                style={styles.imagenSelector}
                onPress={mostrarOpcionesImagen}
                disabled={loading}
              >
                {imagen ? (
                  <View style={styles.imagenPreviewContainer}>
                    <Image
                      source={{ uri: imagen }}
                      style={styles.imagenPreview}
                    />
                    <TouchableOpacity
                      style={styles.btnEliminarImagen}
                      onPress={() => setImagen(null)}
                      disabled={loading}
                    >
                      <Ionicons name="close-circle" size={24} color="#f44336" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.imagenPlaceholder}>
                    <Ionicons name="camera" size={40} color="#8d6e63" />
                    <Text style={styles.imagenPlaceholderText}>
                      Toca para agregar imagen
                    </Text>
                    <Text style={styles.imagenPlaceholderSubtext}>
                      Cámara o Galería
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              <Text style={styles.label}>
                <Ionicons name="pricetag" size={16} color="#3e2723" /> Nombre *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Café en grano"
                value={nombre}
                onChangeText={setNombre}
                editable={!loading}
              />

              <Text style={styles.label}>
                <Ionicons name="help-circle" size={16} color="#3e2723" /> ¿Para
                qué es? *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Preparar cappuccino"
                value={paraQue}
                onChangeText={setParaQue}
                editable={!loading}
                multiline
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
                editable={!loading}
              />

              <View style={styles.modalBotones}>
                <TouchableOpacity
                  style={styles.btnCancelar}
                  onPress={() => {
                    setModalVisible(false);
                    limpiarFormulario();
                  }}
                  disabled={loading}
                >
                  <Ionicons name="close" size={20} color="#424242" />
                  <Text style={styles.btnCancelarText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnGuardar, loading && styles.btnDisabled]}
                  onPress={editando ? editarItem : agregarItem}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Ionicons
                        name={editando ? "checkmark-done" : "add"}
                        size={20}
                        color="#fff"
                      />
                      <Text style={styles.btnGuardarText}>
                        {editando ? "Actualizar" : "Guardar"}
                      </Text>
                    </>
                  )}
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
    backgroundColor: "#f0f0f0",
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
    alignItems: "flex-start",
    gap: 5,
    marginBottom: 10,
  },
  itemParaQueText: {
    fontSize: 13,
    color: "#8d6e63",
    flex: 1,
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
    maxHeight: "85%",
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
  imagenSelector: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#d7ccc8",
    borderStyle: "dashed",
    marginBottom: 10,
    overflow: "hidden",
  },
  imagenPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa",
  },
  imagenPlaceholderText: {
    fontSize: 16,
    color: "#8d6e63",
    fontWeight: "600",
    marginTop: 10,
  },
  imagenPlaceholderSubtext: {
    fontSize: 12,
    color: "#a1887f",
    marginTop: 5,
  },
  imagenPreviewContainer: {
    flex: 1,
    position: "relative",
  },
  imagenPreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  btnEliminarImagen: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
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
  btnDisabled: {
    opacity: 0.6,
  },
});

export default Inventario;