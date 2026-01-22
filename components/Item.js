import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';

const Item = ({ item, onPress }) => {
  if (!item) return null;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item)}>
      <Image 
        source={{ uri: item.image || 'https://via.placeholder.com/150' }} 
        style={styles.image} 
        resizeMode="cover"
      />
      
      <View style={styles.textContainer}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.material}>{item.material}</Text>
        <Text style={styles.quantity}>Quantity: {item.quantity}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginVertical: 12,
    marginHorizontal: 16,
    elevation: 4, 
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 500, 
    backgroundColor: '#f0f0f0',
  },
  textContainer: {
    padding: 15,
    alignItems: 'center', 
  },
  name: { fontSize: 30, fontWeight: 'bold', color: '#000' },
  material: { fontSize: 25, color: '#0288D1', marginVertical: 4 }, 
  quantity: { fontSize: 20, color: '#666' },
});

export default Item;