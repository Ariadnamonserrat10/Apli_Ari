import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const Register = ({ navigation }) => {
  const [usuario, setUsuario] = useState("");
  const [contraseña, setContraseña] = useState("");
  const [confirmarContraseña, setConfirmarContraseña] = useState("");
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // Animaciones para las partículas
  const particles = useRef(
    Array.from({ length: 10 }, () => ({
      y: useRef(new Animated.Value(Math.random() * 800)).current,
      opacity: useRef(new Animated.Value(0)).current,
    }))
  ).current;

  useEffect(() => {
    // Animación de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Animación de partículas
    particles.forEach((particle, index) => {
      const delay = index * 300;

      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(particle.y, {
              toValue: -100,
              duration: 4000,
              useNativeDriver: true,
            }),
            Animated.sequence([
              Animated.timing(particle.opacity, {
                toValue: 0.4,
                duration: 800,
                useNativeDriver: true,
              }),
              Animated.delay(2400),
              Animated.timing(particle.opacity, {
                toValue: 0,
                duration: 800,
                useNativeDriver: true,
              }),
            ]),
          ]),
          Animated.timing(particle.y, {
            toValue: Math.random() * 800,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, []);

  const handleRegistro = async () => {
    // Validar campos vacíos
    if (!usuario || !contraseña || !confirmarContraseña) {
      Alert.alert("Error", "Por favor completa todos los campos");
      return;
    }

    // Validar que las contraseñas coincidan
    if (contraseña !== confirmarContraseña) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    // Validar longitud mínima de contraseña
    if (contraseña.length < 4) {
      Alert.alert("Error", "La contraseña debe tener al menos 4 caracteres");
      return;
    }

    setLoading(true);

    try {
      console.log("Intentando registrar usuario...");
      
      const response = await fetch(
        "http://192.168.218.71/CoffeKo_API/register.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
          body: JSON.stringify({
            usuario: usuario.trim(),
            contraseña: contraseña,
          }),
        }
      );

      console.log("Respuesta del servidor recibida");
      
      const data = await response.json();
      console.log("Datos recibidos:", data);

      if (data.success) {
        Alert.alert(
          "¡Éxito!",
          "Cuenta creada exitosamente. Ahora puedes iniciar sesión.",
          [
            {
              text: "Ir a Login",
              onPress: () => navigation.goBack(),
            },
          ]
        );
        
        // Limpiar campos
        setUsuario("");
        setContraseña("");
        setConfirmarContraseña("");
      } else {
        Alert.alert("Error", data.message || "No se pudo crear la cuenta");
      }
    } catch (error) {
      console.error("Error completo:", error);
      Alert.alert(
        "Error de Conexión",
        "No se pudo conectar con el servidor. Verifica:\n\n" +
        "1. Que XAMPP/WAMP esté ejecutándose\n" +
        "2. La IP sea correcta\n" +
        "3. La carpeta CoffeKo_API exista en htdocs"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#2b1a14", "#d4b090", "#2b1a14"]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Partículas de aroma */}
          {particles.map((particle, index) => (
            <Animated.View
              key={index}
              style={[
                styles.particle,
                {
                  left: `${(index % 5) * 20 + 10}%`,
                  opacity: particle.opacity,
                  transform: [{ translateY: particle.y }],
                },
              ]}
            >
              <Text style={styles.particleText}>~</Text>
            </Animated.View>
          ))}

          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              width: "100%",
              alignItems: "center",
            }}
          >
            {/* Título */}
            <View style={styles.headerContainer}>
              <Text style={styles.title}>Coffee Love</Text>
              <View style={styles.divider} />
              <Text style={styles.subtitle}>Únete a nosotros</Text>
            </View>

            {/* Formulario */}
            <View style={styles.formContainer}>
              {/* Campo Usuario */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Usuario</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Elige tu usuario"
                    placeholderTextColor="#8d6e63"
                    value={usuario}
                    onChangeText={setUsuario}
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Campo Contraseña */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Contraseña</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Crea una contraseña"
                    placeholderTextColor="#8d6e63"
                    value={contraseña}
                    onChangeText={setContraseña}
                    secureTextEntry
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Campo Confirmar Contraseña */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Confirmar Contraseña</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Confirma tu contraseña"
                    placeholderTextColor="#8d6e63"
                    value={confirmarContraseña}
                    onChangeText={setConfirmarContraseña}
                    secureTextEntry
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Botón Crear Cuenta */}
              <TouchableOpacity
                style={[styles.registerButton, loading && styles.buttonDisabled]}
                onPress={handleRegistro}
                activeOpacity={0.8}
                disabled={loading}
              >
                <LinearGradient
                  colors={loading ? ["#8d6e63", "#a1887f"] : ["#3e2723", "#5d4037"]}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.registerButtonText}>
                    {loading ? "Creando cuenta..." : "Crear Cuenta"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Botón Volver */}
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                activeOpacity={0.8}
                disabled={loading}
              >
                <Text style={styles.backButtonText}>
                  ¿Ya tienes cuenta? Inicia sesión
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

export default Register;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  particle: {
    position: "absolute",
  },
  particleText: {
    fontSize: 30,
    color: "#f5f5dc",
    opacity: 0.5,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 48,
    color: "#3e2723",
    fontWeight: "900",
    letterSpacing: 4,
    fontStyle: "italic",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 6,
  },
  divider: {
    width: 120,
    height: 3,
    backgroundColor: "#5d4037",
    marginVertical: 12,
    borderRadius: 2,
  },
  subtitle: {
    fontSize: 18,
    color: "#5d4037",
    fontStyle: "italic",
    letterSpacing: 2,
  },
  formContainer: {
    width: "85%",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 25,
    padding: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: "#3e2723",
    fontWeight: "600",
    marginBottom: 8,
    marginLeft: 5,
    fontStyle: "italic",
  },
  inputWrapper: {
    backgroundColor: "#f5f5f5",
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#d7ccc8",
  },
  input: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    fontSize: 16,
    color: "#3e2723",
  },
  registerButton: {
    marginTop: 10,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    paddingVertical: 16,
    alignItems: "center",
  },
  registerButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  backButton: {
    alignItems: "center",
    marginTop: 20,
  },
  backButtonText: {
    color: "#5d4037",
    fontSize: 14,
    fontStyle: "italic",
    textDecorationLine: "underline",
  },
});