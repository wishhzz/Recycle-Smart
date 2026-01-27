import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TextInput, ScrollView, TouchableOpacity, Alert } from 'react-native';

export default function EditScreen({ route, navigation }) {
    const { item } = route.params;

    const [image, setImage] = useState(item.image || '');
    const [name, setName] = useState(item.name || '');
    const [material, setMaterial] = useState(item.material || '');
    const [quantity, setQuantity] = useState(item.quantity?.toString() || '0');
    const [loading, setLoading] = useState(false);

    // Using your established backend route pattern
    const BASE_URL = `https://c346-ca2-team11.onrender.com/recyclable/${item.id}`;

    const cleanQty = (val) => {
        const digits = val.replace(/[^0-9]/g, '');
        return digits === '' ? '' : String(parseInt(digits, 10));
    };

    const handleUpdate = async () => {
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
            const response = await fetch(BASE_URL, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error('Update failed');

            Alert.alert('Success', 'Item updated successfully!');
            navigation.goBack();
        } catch (e) {
            Alert.alert('Error', e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        Alert.alert("Delete Item", "Are you sure you want to remove this item?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                        setLoading(true);
                        const response = await fetch(BASE_URL, {
                            method: 'DELETE',
                        });

                        if (!response.ok) throw new Error('Delete failed');

                        navigation.goBack();
                    } catch (error) {
                        Alert.alert('Error', error.message);
                    } finally {
                        setLoading(false);
                    }
                }
            }
        ]);
    };
    
    return (
        <ScrollView style={styles.container}>
            <Image
                source={{ uri: image || item.image || 'https://via.placeholder.com/150' }}
                style={styles.image}
                resizeMode="contain"
            />

            <View style={styles.form}>
                <Text style={styles.label}>Image URL</Text>
                <TextInput
                    style={styles.input}
                    value={image}
                    onChangeText={setImage}
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Item Name</Text>
                <TextInput style={styles.input} value={name} onChangeText={setName} />

                <Text style={styles.label}>Material</Text>
                <TextInput style={styles.input} value={material} onChangeText={setMaterial} />

                <Text style={styles.label}>Quantity</Text>
                <TextInput
                    style={styles.input}
                    value={quantity}
                    onChangeText={(t) => setQuantity(cleanQty(t))}
                    keyboardType="numeric"
                />

                <TouchableOpacity
                    style={[styles.button, styles.updateBtn, loading ? styles.disabled : null]}
                    onPress={handleUpdate}
                    disabled={loading}
                >
                    <Text style={styles.btnText}>{loading ? 'Updating...' : 'Update Item'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.deleteBtn, loading ? styles.disabled : null]}
                    onPress={handleDelete}
                    disabled={loading}
                >
                    <Text style={styles.btnText}>Delete Item</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.cancelBtn]}
                    onPress={() => navigation.goBack()}
                    disabled={loading}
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
    input: { borderBottomWidth: 1, borderColor: '#ccc', padding: 8, fontSize: 16, color: '#000' },
    button: { padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    updateBtn: { backgroundColor: '#0288D1' },
    deleteBtn: { backgroundColor: '#d32f2f' },
    cancelBtn: { backgroundColor: '#000' },
    btnText: { color: '#FFF', fontWeight: 'bold' },
    disabled: { opacity: 0.6 },
});
