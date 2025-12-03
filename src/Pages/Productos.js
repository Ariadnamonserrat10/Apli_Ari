// Productos.js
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
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from '@expo/vector-icons';
import NavBar from "../Components/NavBar";

const Productos = () => {
  const [productos, setProductos] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editando, setEditando] = useState(false);
  const [productoActual, setProductoActual] = useState(null);
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");
  
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("Bebidas calientes");
  const [imagen, setImagen] = useState("");
  const [tiempoPreparacion, setTiempoPreparacion] = useState("");

  const categorias = [
    "Bebidas calientes",
    "Bebidas frías",
    "Postres",
    "Comida",
  ];

  const categoriasFiltro = ["Todos", ...categorias];

  const getCategoriaIcon = (cat) => {
    switch (cat) {
      case "Bebidas calientes":
        return "cafe";
      case "Bebidas frías":
        return "snow";
      case "Postres":
        return "ice-cream";
      case "Comida":
        return "fast-food";
      default:
        return "apps";
    }
  };

  const limpiarFormulario = () => {
    setNombre("");
    setDescripcion("");
    setCategoria("Bebidas calientes");
    setImagen("");
    setTiempoPreparacion("");
    setEditando(false);
    setProductoActual(null);
  };

  const agregarProducto = () => {
    if (!nombre || !descripcion || !tiempoPreparacion) {
      Alert.alert("Error", "Por favor completa todos los campos obligatorios");
      return;
    }

    const nuevoProducto = {
      id: Date.now().toString(),
      nombre,
      descripcion,
      categoria,
      imagen: imagen || "https://via.placeholder.com/150",
      tiempoPreparacion: parseInt(tiempoPreparacion),
    };

    setProductos([...productos, nuevoProducto]);
    limpiarFormulario();
    setModalVisible(false);
    Alert.alert("Éxito", "Producto agregado correctamente");
  };

  const editarProducto = () => {
    if (!nombre || !descripcion || !tiempoPreparacion) {
      Alert.alert("Error", "Por favor completa todos los campos obligatorios");
      return;
    }

    const productosActualizados = productos.map((prod) =>
      prod.id === productoActual.id
        ? {
            ...prod,
            nombre,
            descripcion,
            categoria,
            imagen: imagen || "https://via.placeholder.com/150",
            tiempoPreparacion: parseInt(tiempoPreparacion),
          }
        : prod
    );

    setProductos(productosActualizados);
    limpiarFormulario();
    setModalVisible(false);
    Alert.alert("Éxito", "Producto actualizado correctamente");
  };

  const eliminarProducto = (id) => {
    Alert.alert(
      "Confirmar eliminación",
      "¿Estás seguro de eliminar este producto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            setProductos(productos.filter((prod) => prod.id !== id));
            Alert.alert("Éxito", "Producto eliminado correctamente");
          },
        },
      ]
    );
  };

  const abrirModalEditar = (producto) => {
    setEditando(true);
    setProductoActual(producto);
    setNombre(producto.nombre);
    setDescripcion(producto.descripcion);
    setCategoria(producto.categoria);
    setImagen(producto.imagen);
    setTiempoPreparacion(producto.tiempoPreparacion.toString());
    setModalVisible(true);
  };

  const abrirModalAgregar = () => {
    limpiarFormulario();
    setModalVisible(true);
  };

  const productosFiltrados = productos.filter((producto) => {
    const matchCategoria =
      categoriaFiltro === "Todos" || producto.categoria === categoriaFiltro;
    const matchBusqueda = producto.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());
    return matchCategoria && matchBusqueda;
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#2b1a14", "#3e2723"]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Productos</Text>
            <Text style={styles.headerSubtitle}>
              {productos.length} productos registrados
            </Text>
          </View>
          <TouchableOpacity
            style={styles.btnAgregarHeader}
            onPress={abrirModalAgregar}
          >
            <Ionicons name="add-circle" size={40} color="#4caf50" />
          </TouchableOpacity>
        </View>

        {/* Barra de búsqueda */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#8d6e63" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar productos..."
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

      {/* Filtros de categoría */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriasScroll}
        contentContainerStyle={styles.categoriasContainer}
      >
        {categoriasFiltro.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.categoriaBtn,
              categoriaFiltro === cat && styles.categoriaBtnActiva,
            ]}
            onPress={() => setCategoriaFiltro(cat)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={getCategoriaIcon(cat)}
              size={20}
              color={categoriaFiltro === cat ? "#fff" : "#5d4037"}
            />
            <Text
              style={[
                styles.categoriaText,
                categoriaFiltro === cat && styles.categoriaTextActiva,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {productosFiltrados.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cafe-outline" size={80} color="#d7ccc8" />
            <Text style={styles.emptyText}>
              {busqueda
                ? "No se encontraron productos"
                : "No hay productos registrados"}
            </Text>
            <Text style={styles.emptySubtext}>
              {busqueda
                ? "Intenta con otra búsqueda"
                : "Agrega tu primer producto usando el botón +"}
            </Text>
          </View>
        ) : (
          <View style={styles.productosList}>
            {productosFiltrados.map((producto) => (
              <View key={producto.id} style={styles.productoCard}>
                <Image
                  source={{ uri: producto.imagen }}
                  style={styles.productoImagen}
                />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.7)"]}
                  style={styles.productoGradient}
                />
                <View style={styles.productoOverlay}>
                  <View style={styles.productoHeader}>
                    <View style={styles.categoriaChip}>
                      <Ionicons
                        name={getCategoriaIcon(producto.categoria)}
                        size={12}
                        color="#fff"
                      />
                      <Text style={styles.categoriaChipText}>
                        {producto.categoria}
                      </Text>
                    </View>
                    <View style={styles.productoBotones}>
                      <TouchableOpacity
                        style={styles.btnEditar}
                        onPress={() => abrirModalEditar(producto)}
                      >
                        <Ionicons name="pencil" size={16} color="#fff" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnEliminar}
                        onPress={() => eliminarProducto(producto.id)}
                      >
                        <Ionicons name="trash" size={16} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={styles.productoInfo}>
                    <Text style={styles.productoNombre}>{producto.nombre}</Text>
                    <Text
                      style={styles.productoDescripcion}
                      numberOfLines={2}
                    >
                      {producto.descripcion}
                    </Text>
                    <View style={styles.productoFooter}>
                      <View style={styles.tiempoContainer}>
                        <Ionicons name="time-outline" size={14} color="#4caf50" />
                        <Text style={styles.productoTiempo}>
                          {producto.tiempoPreparacion} min
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Modal para agregar/editar producto */}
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
                {editando ? "Editar Producto" : "Nuevo Producto"}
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
                placeholder="Ej: Café Americano"
                value={nombre}
                onChangeText={setNombre}
              />

              <Text style={styles.label}>
                <Ionicons name="document-text" size={16} color="#3e2723" />{" "}
                Descripción *
              </Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe el producto..."
                value={descripcion}
                onChangeText={setDescripcion}
                multiline
                numberOfLines={3}
              />

              <Text style={styles.label}>
                <Ionicons name="grid" size={16} color="#3e2723" /> Categoría *
              </Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={categoria}
                  onValueChange={(itemValue) => setCategoria(itemValue)}
                  style={styles.picker}
                >
                  {categorias.map((cat) => (
                    <Picker.Item key={cat} label={cat} value={cat} />
                  ))}
                </Picker>
              </View>

              <Text style={styles.label}>
                <Ionicons name="image" size={16} color="#3e2723" /> URL de
                Imagen
              </Text>
              <TextInput
                style={styles.input}
                placeholder="https://ejemplo.com/imagen.jpg"
                value={imagen}
                onChangeText={setImagen}
              />

              <Text style={styles.label}>
                <Ionicons name="timer" size={16} color="#3e2723" /> Tiempo de
                Preparación (min) *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 5"
                value={tiempoPreparacion}
                onChangeText={setTiempoPreparacion}
                keyboardType="numeric"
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
                  onPress={editando ? editarProducto : agregarProducto}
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

      <NavBar />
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
  categoriasScroll: {
    maxHeight: 70,
  },
  categoriasContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 10,
  },
  categoriaBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    gap: 6,
  },
  categoriaBtnActiva: {
    backgroundColor: "#3e2723",
  },
  categoriaText: {
    fontSize: 14,
    color: "#5d4037",
    fontWeight: "600",
  },
  categoriaTextActiva: {
    color: "#fff",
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
  productosList: {
    gap: 15,
  },
  productoCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  productoImagen: {
    width: "100%",
    height: 200,
  },
  productoGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "100%",
  },
  productoOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    justifyContent: "space-between",
    padding: 15,
  },
  productoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  categoriaChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(62, 39, 35, 0.9)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 5,
  },
  categoriaChipText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  productoBotones: {
    flexDirection: "row",
    gap: 8,
  },
  btnEditar: {
    backgroundColor: "rgba(33, 150, 243, 0.9)",
    padding: 8,
    borderRadius: 8,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  btnEliminar: {
    backgroundColor: "rgba(244, 67, 54, 0.9)",
    padding: 8,
    borderRadius: 8,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  productoInfo: {
    justifyContent: "flex-end",
  },
  productoNombre: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  },
  productoDescripcion: {
    fontSize: 13,
    color: "#e0e0e0",
    marginBottom: 10,
  },
  productoFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tiempoContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(76, 175, 80, 0.2)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 5,
  },
  productoTiempo: {
    fontSize: 12,
    color: "#4caf50",
    fontWeight: "700",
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
  textArea: {
    height: 90,
    textAlignVertical: "top",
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

export default Productos;