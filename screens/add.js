import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

export default function AddScreen({ navigation }) {
    const [image, setImage] = useState('');
    const [name, setName] = useState('');
    const [material, setMaterial] = useState('Plastic');
    const [quantity, setQuantity] = useState('1');
    const [loading, setLoading] = useState(false);

    const BASE_URL = 'https://c346-ca2-team11.onrender.com/addrecyclable';

    const cleanQty = (val) => {
        const digits = val.replace(/[^0-9]/g, '');
        return digits === '' ? '' : String(parseInt(digits, 10));
    };

    const handleAdd = async () => {
        if (!name.trim()) {
            Alert.alert('Missing field', 'Please enter an item name.');
            return;
        }

        const payload = {
            image: image.trim(),
            name: name.trim(),
            material,
            quantity: parseInt(quantity || '0', 10),
        };

        try {
            setLoading(true);
            const res = await fetch(BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Add failed');

            navigation.goBack();
        } catch (err) {
            Alert.alert('Error', 'Failed to add item.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.header}>Add Recyclable Item</Text>

            <Text style={styles.label}>Image URL</Text>
            <TextInput
                style={styles.input}
                value={image}
                onChangeText={setImage}
                placeholder="https://..."
                placeholderTextColor="#7a8a84"
            />

            <Text style={styles.label}>Item Name</Text>
            <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Plastic Bottle"
                placeholderTextColor="#7a8a84"
            />

            <Text style={styles.label}>Material</Text>
            <View style={styles.pickerWrap}>
                <Picker
                    selectedValue={material}
                    onValueChange={(value) => setMaterial(value)}
                >
                    <Picker.Item label="Plastic" value="Plastic" />
                    <Picker.Item label="Paper" value="Paper" />
                    <Picker.Item label="Cardboard" value="Cardboard" />
                    <Picker.Item label="Metal" value="Metal" />
                    <Picker.Item label="Glass" value="Glass" />
                </Picker>
            </View>

            <Text style={styles.label}>Quantity</Text>
            <TextInput
                style={styles.input}
                value={quantity}
                onChangeText={(t) => setQuantity(cleanQty(t))}
                keyboardType="numeric"
            />

            <TouchableOpacity
                style={[styles.button, styles.addBtn, loading && styles.disabled]}
                onPress={handleAdd}
                disabled={loading}
            >
                <Text style={styles.btnText}>Add Item</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.button, styles.cancelBtn]}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.btnText}>Go Back</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#91e06c' },
    content: { padding: 20 },
    header: { fontSize: 26, fontWeight: '900', marginBottom: 20 },
    label: { fontWeight: '800', color: '#2E7D32', marginTop: 14 },
    input: {
        backgroundColor: '#f3fbf7',
        borderWidth: 1,
        borderColor: '#dcefe4',
        borderRadius: 14,
        padding: 12,
        fontSize: 16,
        marginTop: 6,
    },
    pickerWrap: {
        backgroundColor: '#f3fbf7',
        borderWidth: 1,
        borderColor: '#dcefe4',
        borderRadius: 14,
        marginTop: 6,
        overflow: 'hidden',
    },
    button: {
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 18,
    },
    addBtn: { backgroundColor: '#2E7D32' },
    cancelBtn: { backgroundColor: '#000' },
    btnText: { color: '#FFF', fontWeight: '900' },
    disabled: { opacity: 0.6 },
});
