import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TextInput, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { api } from '../api'; 
export default function EditScreen({ route, navigation }) {
  const { item } = route.params;

  const [name, setName] = useState(item.name || '');
  const [material, setMaterial] = useState(item.material || '');
  const [quantity, setQuantity] = useState(item.quantity?.toString() || '0');

  const handleDelete = async () => {
    Alert.alert(
      "Delete Item",
      "Are you sure you want to remove this item?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            try {
              await api.deleteItem(item.id);
              navigation.goBack(); 
            } catch (error) {
              console.error("Delete failed:", error);
            }
          } 
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Image 
        source={{ uri: item.image || 'https://via.placeholder.com/150' }} 
        style={styles.image} 
        resizeMode="contain"
      />

      <View style={styles.form}>
        <Text style={styles.label}>Item Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>Material</Text>
        <TextInput style={styles.input} value={material} onChangeText={setMaterial} />

        <Text style={styles.label}>Quantity</Text>
        <TextInput 
          style={styles.input} 
          value={quantity} 
          onChangeText={setQuantity} 
          keyboardType="numeric" 
        />

        <TouchableOpacity 
          style={[styles.button, styles.updateBtn]} 
          onPress={() => alert('Friend: Implement api.updateItem here!')}
        >
          <Text style={styles.btnText}>Update Item</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.deleteBtn]} 
          onPress={handleDelete}
        >
          <Text style={styles.btnText}>Delete Item</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.cancelBtn]} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.btnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  image: { width: '100%', height: 250, backgroundColor: '#ffffff', marginTop: 20 },
  form: { padding: 20 },
  label: { fontWeight: 'bold', color: '#2E7D32', marginTop: 15 },
  input: { borderBottomWidth: 1, borderColor: '#ccc', padding: 8, fontSize: 16 },
  button: { padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  updateBtn: { backgroundColor: '#0288D1' }, 
  deleteBtn: { backgroundColor: '#d32f2f' }, 
  cancelBtn: { backgroundColor: '#000' },    
  btnText: { color: '#FFF', fontWeight: 'bold' }
});