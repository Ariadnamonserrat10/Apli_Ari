// components/AppBar.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const AppBar = ({ onMenuPress }) => {
  return (
    <LinearGradient colors={["#2b1a14", "#3e2723"]} style={styles.appBar}>
      <View style={styles.appBarContent}>
        <View>
          <Text style={styles.appBarTitle}>Coffeko</Text>
          <Text style={styles.appBarSubtitle}>
            Order your energy punch right away!
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  appBar: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  appBarContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  appBarTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#fff",
    fontStyle: "italic",
  },
  appBarSubtitle: {
    fontSize: 13,
    color: "#d7ccc8",
    marginTop: 4,
    fontStyle: "italic",
  },
  menuButton: {
    width: 45,
    height: 45,
    backgroundColor: "#5d4037",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  menuLine: {
    width: 20,
    height: 2,
    backgroundColor: "#fff",
    marginVertical: 2,
    borderRadius: 1,
  },
});

export default AppBar;