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
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import Categories from "../Components/Categories";
import NavBar from "../Components/NavBar";

const API_URL = "http://192.168.218.71/CoffeKo_API";

const Productos = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriasParaFiltro, setCategoriasParaFiltro] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editando, setEditando] = useState(false);
  const [productoActual, setProductoActual] = useState(null);
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");

  // Estados del formulario
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [precio, setPrecio] = useState("");
  const [volumen, setVolumen] = useState("");
  const [imagen, setImagen] = useState("");
  const [tiempoPreparacion, setTiempoPreparacion] = useState("");

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    await Promise.all([cargarCategorias(), cargarProductos()]);
  };

  const cargarCategorias = async () => {
    try {
      console.log("Cargando categorías...");
      const response = await fetch(`${API_URL}/categorias.php`);
      const data = await response.json();

      console.log("Categorías recibidas:", data);

      if (data.success) {
        setCategorias(data.categorias);
        
        // Crear lista para filtros (con "Todos" al inicio)
        const nombresCategoria = data.categorias.map(cat => cat.nombre);
        setCategoriasParaFiltro(['Todos', ...nombresCategoria]);
        
        // Establecer primera categoría para el picker del formulario
        if (data.categorias.length > 0) {
          setCategoriaId(data.categorias[0].id.toString());
        }
      } else {
        Alert.alert("Error", data.message || "No se pudieron cargar las categorías");
      }
    } catch (error) {
      console.error("Error al cargar categorías:", error);
      Alert.alert("Error de Conexión", "Verifica que el servidor esté corriendo");
    }
  };

  const cargarProductos = async () => {
    setRefreshing(true);
    try {
      console.log("Cargando productos...");
      const response = await fetch(`${API_URL}/productos.php`);
      const data = await response.json();

      console.log("Productos recibidos:", data);

      if (data.success) {
        setProductos(data.productos);
      } else {
        Alert.alert("Error", data.message || "No se pudieron cargar los productos");
      }
    } catch (error) {
      console.error("Error al cargar productos:", error);
      Alert.alert("Error de Conexión", "Verifica que el servidor esté corriendo");
    } finally {
      setRefreshing(false);
    }
  };

  const getCategoriaIcon = (nombreCategoria) => {
    const categoryLower = nombreCategoria.toLowerCase();
    
    if (categoryLower.includes('caliente') || categoryLower.includes('té') || categoryLower.includes('te')) {
      return "cafe";
    } else if (categoryLower.includes('frí') || categoryLower.includes('fría')) {
      return "snow";
    } else if (categoryLower.includes('postre') || categoryLower.includes('dulce')) {
      return "ice-cream";
    } else if (categoryLower.includes('comida') || categoryLower.includes('plato')) {
      return "fast-food";
    } else if (nombreCategoria === "Todos") {
      return "apps";
    }
    return "pricetag";
  };

  const limpiarFormulario = () => {
    setNombre("");
    setDescripcion("");
    setCategoriaId(categorias.length > 0 ? categorias[0].id.toString() : "");
    setPrecio("");
    setVolumen("");
    setImagen("");
    setTiempoPreparacion("");
    setEditando(false);
    setProductoActual(null);
  };

  const validarFormulario = () => {
    if (!nombre.trim()) {
      Alert.alert("Error", "El nombre es obligatorio");
      return false;
    }
    if (!descripcion.trim()) {
      Alert.alert("Error", "La descripción es obligatoria");
      return false;
    }
    if (!precio || parseFloat(precio) <= 0) {
      Alert.alert("Error", "El precio debe ser mayor a 0");
      return false;
    }
    if (!tiempoPreparacion || parseInt(tiempoPreparacion) <= 0) {
      Alert.alert("Error", "El tiempo de preparación debe ser mayor a 0");
      return false;
    }
    return true;
  };

  const agregarProducto = async () => {
    if (!validarFormulario()) return;

    setLoading(true);

    try {
      console.log("Creando producto...");
      const response = await fetch(`${API_URL}/productos.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          categoria_id: parseInt(categoriaId),
          precio: parseFloat(precio),
          volumen: volumen.trim() || null,
          tiempoPreparacion: parseInt(tiempoPreparacion),
          imagen: imagen.trim() || null,
        }),
      });

      const data = await response.json();
      console.log("Respuesta crear:", data);

      if (data.success) {
        Alert.alert("¡Éxito!", "Producto agregado correctamente");
        limpiarFormulario();
        setModalVisible(false);
        cargarProductos();
      } else {
        Alert.alert("Error", data.message || "No se pudo agregar el producto");
      }
    } catch (error) {
      console.error("Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const editarProducto = async () => {
    if (!validarFormulario()) return;

    setLoading(true);

    try {
      console.log("Actualizando producto...");
      const response = await fetch(`${API_URL}/productos.php`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: productoActual.id,
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          categoria_id: parseInt(categoriaId),
          precio: parseFloat(precio),
          volumen: volumen.trim() || null,
          tiempoPreparacion: parseInt(tiempoPreparacion),
          imagen: imagen.trim() || null,
        }),
      });

      const data = await response.json();
      console.log("Respuesta actualizar:", data);

      if (data.success) {
        Alert.alert("¡Éxito!", "Producto actualizado correctamente");
        limpiarFormulario();
        setModalVisible(false);
        cargarProductos();
      } else {
        Alert.alert("Error", data.message || "No se pudo actualizar el producto");
      }
    } catch (error) {
      console.error("Error:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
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
          onPress: async () => {
            setLoading(true);
            try {
              console.log("Eliminando producto...");
              const response = await fetch(`${API_URL}/productos.php`, {
                method: "DELETE",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ id }),
              });

              const data = await response.json();
              console.log("Respuesta eliminar:", data);

              if (data.success) {
                Alert.alert("¡Éxito!", "Producto eliminado correctamente");
                cargarProductos();
              } else {
                Alert.alert("Error", data.message || "No se pudo eliminar el producto");
              }
            } catch (error) {
              console.error("Error:", error);
              Alert.alert("Error", "No se pudo conectar con el servidor");
            } finally {
              setLoading(false);
            }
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
    setCategoriaId(producto.categoria_id.toString());
    setPrecio(producto.precio.toString());
    setVolumen(producto.volumen || "");
    setImagen(producto.imagen || "");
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
            disabled={loading}
          >
            <Ionicons name="add-circle" size={40} color="#4caf50" />
          </TouchableOpacity>
        </View>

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

      <Categories
        categories={categoriasParaFiltro}
        activeCategory={categoriaFiltro}
        onSelectCategory={setCategoriaFiltro}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3e2723" />
            <Text style={styles.loadingText}>Cargando productos...</Text>
          </View>
        ) : productosFiltrados.length === 0 ? (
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
                  source={{
                    uri:
                      producto.imagen ||
                      "https://via.placeholder.com/300x200/c9a880/ffffff?text=Sin+Imagen",
                  }}
                  style={styles.productoImagen}
                />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.8)"]}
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
                        disabled={loading}
                      >
                        <Ionicons name="pencil" size={16} color="#fff" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnEliminar}
                        onPress={() => eliminarProducto(producto.id)}
                        disabled={loading}
                      >
                        <Ionicons name="trash" size={16} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={styles.productoInfo}>
                    <Text style={styles.productoNombre}>{producto.nombre}</Text>
                    <Text style={styles.productoDescripcion} numberOfLines={2}>
                      {producto.descripcion}
                    </Text>
                    <View style={styles.productoFooter}>
                      <View style={styles.tiempoContainer}>
                        <Ionicons
                          name="time-outline"
                          size={14}
                          color="#4caf50"
                        />
                        <Text style={styles.productoTiempo}>
                          {producto.tiempoPreparacion} min
                        </Text>
                      </View>
                      <View style={styles.precioContainer}>
                        <Text style={styles.productoPrecio}>
                          ${producto.precio.toFixed(2)}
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

      {/* Modal para agregar/editar */}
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
                disabled={loading}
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
                editable={!loading}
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
                editable={!loading}
              />

              <Text style={styles.label}>
                <Ionicons name="grid" size={16} color="#3e2723" /> Categoría *
              </Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={categoriaId}
                  onValueChange={(itemValue) => setCategoriaId(itemValue)}
                  style={styles.picker}
                  enabled={!loading}
                >
                  {categorias.map((cat) => (
                    <Picker.Item
                      key={cat.id}
                      label={cat.nombre}
                      value={cat.id.toString()}
                    />
                  ))}
                </Picker>
              </View>

              <Text style={styles.label}>
                <Ionicons name="cash" size={16} color="#3e2723" /> Precio *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 45.00"
                value={precio}
                onChangeText={setPrecio}
                keyboardType="decimal-pad"
                editable={!loading}
              />

              <Text style={styles.label}>
                <Ionicons name="resize" size={16} color="#3e2723" /> Volumen
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 250ml, Grande, Mediano"
                value={volumen}
                onChangeText={setVolumen}
                editable={!loading}
              />

              <Text style={styles.label}>
                <Ionicons name="image" size={16} color="#3e2723" /> URL de
                Imagen
              </Text>
              <TextInput
                style={styles.input}
                placeholder="https://ejemplo.com/imagen.jpg"
                value={imagen}
                onChangeText={setImagen}
                editable={!loading}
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
                  onPress={editando ? editarProducto : agregarProducto}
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
    fontSize: 30,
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
    backgroundColor: "rgba(201, 168, 128, 0.9)",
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
  precioContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  productoPrecio: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "bold",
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
    alignItems:"center",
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
export default Productos;