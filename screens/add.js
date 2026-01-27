import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';

export default function AddScreen({ navigation }) {
    const [image, setImage] = useState('');
    const [name, setName] = useState('');
    const [material, setMaterial] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [loading, setLoading] = useState(false);
    const API_URL = 'https://c346-ca2-team11.onrender.com/addrecyclable';
    
    const cleanQty = (val) => {
    const digits = val.replace(/[^0-9]/g, '');
    return digits === '' ? '' : String(parseInt(digits, 10));
};

    const handleAdd = async () => {
        const trimmedName = name.trim();
        const trimmedMaterial = material.trim();
        const trimmedImage = image.trim();

        if (!trimmedName || !trimmedMaterial) {
            Alert.alert('Missing fields', 'Please fill in Item Name and Material.');
            return;
        }

        const qtyNum = parseInt(quantity || '0', 10);
        
        const payload = {
            image: trimmedImage,
            name: trimmedName,
            material: trimmedMaterial,
            quantity: qtyNum,
        };

        try {
            setLoading(true);

            // Using native fetch with POST method
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to add item');
            }

            Alert.alert('Success', 'Item added to collection!');
            navigation.navigate('List');
        } catch (e) {
            Alert.alert('Add failed', e.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.header}>Add Recyclable Item</Text>

            <Text style={styles.label}>Image URL (optional)</Text>
            <TextInput
                style={styles.input}
                value={image}
                onChangeText={setImage}
                placeholder="https://..."
                placeholderTextColor="#999"
                autoCapitalize="none"
            />

            <Text style={styles.label}>Item Name</Text>
            <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Plastic Bottle"
                placeholderTextColor="#999"
            />

            <Text style={styles.label}>Material</Text>
            <TextInput
                style={styles.input}
                value={material}
                onChangeText={setMaterial}
                placeholder="e.g. Plastic"
                placeholderTextColor="#999"
            />

            <Text style={styles.label}>Quantity</Text>
            <TextInput
                style={styles.input}
                value={quantity}
                onChangeText={(t) => setQuantity(cleanQty(t))}
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor="#999"
            />

            <TouchableOpacity
                style={[styles.button, styles.addBtn, loading ? styles.disabled : null]}
                onPress={handleAdd}
                disabled={loading}
                activeOpacity={0.85}
            >
                <Text style={styles.btnText}>{loading ? 'Adding...' : 'Add Item'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.button, styles.cancelBtn]}
                onPress={() => navigation.goBack()}
                activeOpacity={0.85}
            >
                <Text style={styles.btnText}>Go Back</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    content: { padding: 20, paddingBottom: 40 },
    header: { fontSize: 26, fontWeight: 'bold', color: '#000', marginBottom: 18 },
    label: { fontWeight: 'bold', color: '#2E7D32', marginTop: 14, marginBottom: 6 },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 10,
        fontSize: 16,
        color: '#000',
    },
    button: { padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 14 },
    addBtn: { backgroundColor: '#2E7D32' },
    cancelBtn: { backgroundColor: '#000' },
    btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
    disabled: { opacity: 0.6 },
});
