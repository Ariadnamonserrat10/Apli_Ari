import { View, Text, StyleSheet } from 'react-native'
import React from 'react'

const Nombre = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Nombre</Text>
    </View>
  )
}

export default Nombre

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#260e50ff',
    alignItems: 'center',
    justifyContent: 'center', // Centra vertical y horizontal
  },
  text: {
    fontSize: 28,
    color: '#ffffff',
    fontWeight: 'bold',
  }
})
