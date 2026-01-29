import React, { useState, useEffect } from 'react';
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
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AddScreen({ navigation }) {
    const [image, setImage] = useState('');
    const [name, setName] = useState('');
    const [material, setMaterial] = useState('Plastic');
    const [quantity, setQuantity] = useState('1');
    const [loading, setLoading] = useState(false);

    // Server URLs
    const PRIMARY_URL = 'https://c346-ca2-team11.onrender.com/addrecyclable';
    const BACKUP_URL = 'https://ca2-team11-server.onrender.com/addrecyclable';

    // Key for storing pending items
    const PENDING_ITEMS_KEY = '@pending_recyclable_items';

    const cleanQty = (val) => {
        const digits = val.replace(/[^0-9]/g, '');
        return digits === '' ? '' : String(parseInt(digits, 10));
    };

    // Function to add item to primary server
    const addToPrimary = async (itemData) => {
        try {
            const res = await fetch(PRIMARY_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData),
            });
            return res.ok;
        } catch (error) {
            console.error('Primary server add failed:', error.message);
            return false;
        }
    };

    // Function to add item to backup server
    const addToBackup = async (itemData) => {
        try {
            const res = await fetch(BACKUP_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData),
            });
            return res.ok;
        } catch (error) {
            console.error('Backup server add failed:', error.message);
            return false;
        }
    };

    // Function to save pending item to AsyncStorage
    const savePendingItem = async (itemData) => {
        try {
            const existingItemsJson = await AsyncStorage.getItem(PENDING_ITEMS_KEY);
            const existingItems = existingItemsJson ? JSON.parse(existingItemsJson) : [];

            const newItem = {
                ...itemData,
                id: Date.now(), // Temporary ID
                createdAt: new Date().toISOString(),
            };

            existingItems.push(newItem);
            await AsyncStorage.setItem(PENDING_ITEMS_KEY, JSON.stringify(existingItems));

            console.log('Item saved to pending queue');
            return true;
        } catch (error) {
            console.error('Failed to save pending item:', error);
            return false;
        }
    };

    // Function to retry pending items when primary server is back
    const retryPendingItems = async () => {
        try {
            const pendingItemsJson = await AsyncStorage.getItem(PENDING_ITEMS_KEY);
            if (!pendingItemsJson) return;

            const pendingItems = JSON.parse(pendingItemsJson);
            if (pendingItems.length === 0) return;

            console.log(`Found ${pendingItems.length} pending items to retry`);

            const successfulItems = [];
            const failedItems = [];

            for (const item of pendingItems) {
                const success = await addToPrimary(item);
                if (success) {
                    console.log(`Successfully synced pending item: ${item.name}`);
                    successfulItems.push(item.id);
                } else {
                    failedItems.push(item);
                }
            }

            // Update pending items (remove successful ones)
            if (successfulItems.length > 0) {
                const remainingItems = pendingItems.filter(item => !successfulItems.includes(item.id));
                await AsyncStorage.setItem(PENDING_ITEMS_KEY, JSON.stringify(remainingItems));
                console.log(`Synced ${successfulItems.length} items to primary server`);
            }

            // If all failed, keep them in pending queue
            if (failedItems.length === pendingItems.length) {
                console.log('Primary server still down, keeping items in queue');
            }

        } catch (error) {
            console.error('Failed to retry pending items:', error);
        }
    };

    // Check primary server status and retry pending items
    const checkPrimaryServer = async () => {
        try {
            const testRes = await fetch('https://c346-ca2-team11.onrender.com/allrecyclable');
            if (testRes.ok) {
                console.log('Primary server is online, attempting to sync pending items...');
                await retryPendingItems();
                return true;
            }
            return false;
        } catch (error) {
            console.log('Primary server is offline');
            return false;
        }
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

        setLoading(true);

        try {
            // Step 1: Try to add to primary server first
            const primarySuccess = await addToPrimary(payload);

            if (primarySuccess) {
                console.log('Successfully added to primary server');

                // Step 2: Also try to add to backup server (if primary succeeded)
                try {
                    const backupSuccess = await addToBackup(payload);
                    if (backupSuccess) {
                        console.log('Also added to backup server');
                    } else {
                        console.log('Failed to add to backup server, but primary succeeded');
                    }
                } catch (backupError) {
                    console.log('Backup server failed, but primary succeeded');
                }

                navigation.goBack();
                return;
            }

            // If primary failed, try backup server
            console.log('Primary server failed, trying backup...');
            const backupSuccess = await addToBackup(payload);

            if (backupSuccess) {
                console.log('Added to backup server successfully');

                // Save to pending queue for later sync with primary
                const savedToQueue = await savePendingItem(payload);
                if (savedToQueue) {
                    Alert.alert(
                        'Item Added (Backup)',
                        'Item added to backup server. It will be synced to primary server when available.',
                        [{ text: 'OK', onPress: () => navigation.goBack() }]
                    );
                } else {
                    Alert.alert(
                        'Item Added (Backup)',
                        'Item added to backup server.',
                        [{ text: 'OK', onPress: () => navigation.goBack() }]
                    );
                }
            } else {
                // Both servers failed
                Alert.alert(
                    'Error',
                    'Failed to add item to any server. Please check your connection and try again.'
                );
                setLoading(false);
            }

        } catch (error) {
            console.error('Unexpected error:', error);
            Alert.alert('Error', 'An unexpected error occurred.');
            setLoading(false);
        }
    };

    // Check primary server status when component mounts
    useEffect(() => {
        checkPrimaryServer();
    }, []);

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
                <Text style={styles.btnText}>
                    {loading ? 'Adding...' : 'Add Item'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.button, styles.cancelBtn]}
                onPress={() => navigation.goBack()}
                disabled={loading}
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