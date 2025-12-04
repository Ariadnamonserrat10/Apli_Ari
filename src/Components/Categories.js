// Components/Categories.jsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from '@expo/vector-icons';

const Categories = ({ categories, activeCategory, onSelectCategory }) => {
  const getCategoryIcon = (category) => {
    // Normalizar el nombre para comparación más flexible
    const categoryLower = category.toLowerCase();
    
    if (categoryLower.includes('caliente') || categoryLower.includes('té') || categoryLower.includes('te')) {
      return "cafe";
    } else if (categoryLower.includes('frí') || categoryLower.includes('fría')) {
      return "snow";
    } else if (categoryLower.includes('postre') || categoryLower.includes('dulce')) {
      return "ice-cream";
    } else if (categoryLower.includes('comida') || categoryLower.includes('plato')) {
      return "fast-food";
    } else if (category === "Todos") {
      return "apps";
    }
    return "pricetag";
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.categoriasScroll}
      contentContainerStyle={styles.categoriasContainer}
    >
      {categories.map((cat, index) => (
        <TouchableOpacity
          key={`${cat}-${index}`}
          style={[
            styles.categoriaBtn,
            activeCategory === cat && styles.categoriaBtnActiva,
          ]}
          onPress={() => onSelectCategory(cat)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={getCategoryIcon(cat)}
            size={20}
            color={activeCategory === cat ? "#fff" : "#5d4037"}
          />
          <Text
            style={[
              styles.categoriaText,
              activeCategory === cat && styles.categoriaTextActiva,
            ]}
          >
            {cat}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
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
    marginRight: 10,
  },
  categoriaBtnActiva: {
    backgroundColor: "#c9a880",
  },
  categoriaText: {
    fontSize: 14,
    color: "#5d4037",
    fontWeight: "600",
  },
  categoriaTextActiva: {
    color: "#fff",
    fontWeight: "700",
  },
});

export default Categories;