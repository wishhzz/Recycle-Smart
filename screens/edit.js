import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TextInput,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

export default function EditScreen({ route, navigation }) {
    const { item } = route.params;

    const [image, setImage] = useState(item.image || '');
    const [name, setName] = useState(item.name || '');
    const [material, setMaterial] = useState(item.material || 'Plastic');
    const [quantity, setQuantity] = useState(item.quantity?.toString() || '0');
    const [loading, setLoading] = useState(false);

    const BASE_URL = `https://c346-ca2-team11.onrender.com/recyclable/${item.id}`;

    const cleanQty = (val) => {
        const digits = val.replace(/[^0-9]/g, '');
        return digits === '' ? '' : String(parseInt(digits, 10));
    };

    const handleUpdate = async () => {
        const payload = {
            image: image.trim(),
            name: name.trim(),
            material,
            quantity: parseInt(quantity || '0', 10),
        };

        try {
            setLoading(true);
            const res = await fetch(BASE_URL, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error();

            navigation.goBack();
        } catch {
            Alert.alert('Error', 'Update failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        Alert.alert('Delete Item', 'Are you sure?', [
            { text: 'Cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    await fetch(BASE_URL, { method: 'DELETE' });
                    navigation.goBack();
                },
            },
        ]);
    };

    return (
        <ScrollView style={styles.container}>
            <Image
                source={{ uri: image || 'https://via.placeholder.com/400' }}
                style={styles.image}
            />

            <View style={styles.form}>
                <Text style={styles.label}>Image URL</Text>
                <TextInput style={styles.input} value={image} onChangeText={setImage} />

                <Text style={styles.label}>Item Name</Text>
                <TextInput style={styles.input} value={name} onChangeText={setName} />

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

                <TouchableOpacity style={styles.updateBtn} onPress={handleUpdate}>
                    <Text style={styles.btnText}>Update Item</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                    <Text style={styles.deleteText}>Delete Item</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#d6faf2' },
    image: { width: '100%', height: 220 },
    form: { padding: 20 },
    label: { fontWeight: '800', color: '#2E7D32', marginTop: 14 },
    input: {
        backgroundColor: '#f3fbf7',
        borderWidth: 1,
        borderColor: '#dcefe4',
        borderRadius: 14,
        padding: 12,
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
    updateBtn: {
        backgroundColor: '#2E7D32',
        padding: 16,
        borderRadius: 16,
        marginTop: 20,
        alignItems: 'center',
    },
    deleteBtn: {
        backgroundColor: '#ffdede',
        padding: 16,
        borderRadius: 16,
        marginTop: 10,
        alignItems: 'center',
    },
    btnText: { color: '#FFF', fontWeight: '900' },
    deleteText: { color: '#b42318', fontWeight: '900' },
});
