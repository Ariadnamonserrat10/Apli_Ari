import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Image, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const Splash = ({ navigation }) => {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;
  const slide = useRef(new Animated.Value(40)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textSlideX = useRef(new Animated.Value(-100)).current;
  const textRotate = useRef(new Animated.Value(-10)).current;
  
  // Animaciones para las partículas de aroma/humo
  const particles = useRef(
    Array.from({ length: 15 }, () => ({
      x: useRef(new Animated.Value(Math.random() * 400 - 200)).current,
      y: useRef(new Animated.Value(Math.random() * 800)).current,
      opacity: useRef(new Animated.Value(0)).current,
      scale: useRef(new Animated.Value(Math.random() * 0.5 + 0.5)).current,
    }))
  ).current;

  useEffect(() => {
    // Animación principal del logo
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(slide, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();

    // Animación del texto después de 2 segundos
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.spring(textSlideX, {
          toValue: 0,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.spring(textRotate, {
          toValue: 0,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }, 2000);

    // Animación de partículas de aroma flotando
    particles.forEach((particle, index) => {
      const delay = index * 200;
      
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(particle.y, {
              toValue: -100,
              duration: 4000 + Math.random() * 2000,
              useNativeDriver: true,
            }),
            Animated.sequence([
              Animated.timing(particle.opacity, {
                toValue: 0.6,
                duration: 800,
                useNativeDriver: true,
              }),
              Animated.delay(2000),
              Animated.timing(particle.opacity, {
                toValue: 0,
                duration: 1200,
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

    const timer = setTimeout(() => {
      navigation.replace("Login");
    }, 7000);

    const textRotateInterpolate = textRotate.interpolate({
    inputRange: [-10, 0],
    outputRange: ['-10deg', '0deg'],
  });

  return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={["#2b1a14", "#d4b090", "#2b1a14"]}
      style={styles.container}
    >
      {/* Partículas de aroma flotando por toda la pantalla */}
      {particles.map((particle, index) => (
        <Animated.View
          key={index}
          style={[
            styles.particle,
            {
              left: `${(index % 5) * 20 + 10}%`,
              opacity: particle.opacity,
              transform: [
                { translateY: particle.y },
                { scale: particle.scale },
              ],
            },
          ]}
        >
          <Text style={styles.particleText}>~</Text>
        </Animated.View>
      ))}

      {/* Logo principal */}
      <Animated.View
        style={{
          opacity: fade,
          transform: [{ scale: scale }],
          alignItems: "center",
        }}
      >
        <View style={styles.logoContainer}>
          <Image
            source={require("../Img/Coffee love.gif")}
            style={styles.logo}
          />
        </View>
      </Animated.View>

      {/* Texto con animación retardada */}
      <Animated.View
        style={{
          opacity: textOpacity,
          transform: [
            { translateY: slide },
            { translateX: textSlideX },
            { rotate: textRotate.interpolate({
              inputRange: [-10, 0],
              outputRange: ['-10deg', '0deg'],
            })}
          ],
          alignItems: "center",
          marginTop: 30,
          paddingHorizontal: 20,
        }}
      >
        <Text style={styles.title}>Coffee Love</Text>
        <View style={styles.divider} />
        <Text style={styles.subtitle}>Aromas que abrazan</Text>
      </Animated.View>
    </LinearGradient>
  );
};

export default Splash;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  logo: {
    width: 200,
    height: 200,
    borderRadius: 20,
  },
  title: {
    marginTop: 10,
    fontSize: 48,
    color: "#3e2723",
    fontWeight: "900",
    letterSpacing: 6,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 10,
    fontStyle: "italic",
    textTransform: "capitalize",
    transform: [{ skewX: '-8deg' }],
  },
  divider: {
    width: 160,
    height: 3,
    backgroundColor: "#5d4037",
    marginVertical: 15,
    borderRadius: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  subtitle: {
    fontSize: 24,
    color: "#5d4037",
    letterSpacing: 5,
    fontStyle: "italic",
    fontWeight: "700",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    transform: [{ skewX: '-5deg' }],
  },
  particle: {
    position: "absolute",
  },
  particleText: {
    fontSize: 35,
    color: "#f5f5dc",
    opacity: 0.7,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});