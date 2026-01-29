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
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EditScreen({ route, navigation }) {
    const { item } = route.params;

    const [image, setImage] = useState(item.image || '');
    const [name, setName] = useState(item.name || '');
    const [material, setMaterial] = useState(item.material || 'Plastic');
    const [quantity, setQuantity] = useState(item.quantity?.toString() || '0');
    const [loading, setLoading] = useState(false);

    // Server URLs
    const PRIMARY_URL = `https://c346-ca2-team11.onrender.com/recyclable/${item.id}`;
    const BACKUP_URL = `https://ca2-team11-server.onrender.com/recyclable/${item.id}`;

    // Keys for storing pending updates and deletes
    const PENDING_UPDATES_KEY = '@pending_recyclable_updates';
    const PENDING_DELETES_KEY = '@pending_recyclable_deletes';

    const cleanQty = (val) => {
        const digits = val.replace(/[^0-9]/g, '');
        return digits === '' ? '' : String(parseInt(digits, 10));
    };

    // Function to update on primary server
    const updateOnPrimary = async (payload) => {
        try {
            const res = await fetch(PRIMARY_URL, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            return res.ok;
        } catch (error) {
            console.error('Primary server update failed:', error.message);
            return false;
        }
    };

    // Function to update on backup server
    const updateOnBackup = async (payload) => {
        try {
            const res = await fetch(BACKUP_URL, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            return res.ok;
        } catch (error) {
            console.error('Backup server update failed:', error.message);
            return false;
        }
    };

    // Function to save pending update to AsyncStorage
    const savePendingUpdate = async (payload) => {
        try {
            const existingUpdatesJson = await AsyncStorage.getItem(PENDING_UPDATES_KEY);
            const existingUpdates = existingUpdatesJson ? JSON.parse(existingUpdatesJson) : [];

            const updateRecord = {
                ...payload,
                id: item.id, // Original item ID
                updatedAt: new Date().toISOString(),
                serverType: 'backup', // Mark that this was updated on backup
            };

            // Remove any existing update for this item
            const filteredUpdates = existingUpdates.filter(u => u.id !== item.id);
            filteredUpdates.push(updateRecord);

            await AsyncStorage.setItem(PENDING_UPDATES_KEY, JSON.stringify(filteredUpdates));

            console.log('Update saved to pending queue');
            return true;
        } catch (error) {
            console.error('Failed to save pending update:', error);
            return false;
        }
    };

    // Function to save pending delete to AsyncStorage
    const savePendingDelete = async () => {
        try {
            const existingDeletesJson = await AsyncStorage.getItem(PENDING_DELETES_KEY);
            const existingDeletes = existingDeletesJson ? JSON.parse(existingDeletesJson) : [];

            const deleteRecord = {
                id: item.id,
                deletedAt: new Date().toISOString(),
                serverType: 'backup', // Mark that this was deleted from backup
            };

            existingDeletes.push(deleteRecord);
            await AsyncStorage.setItem(PENDING_DELETES_KEY, JSON.stringify(existingDeletes));

            console.log('Delete saved to pending queue');
            return true;
        } catch (error) {
            console.error('Failed to save pending delete:', error);
            return false;
        }
    };

    // Function to retry pending updates when primary server is back
    const retryPendingUpdates = async () => {
        try {
            const pendingUpdatesJson = await AsyncStorage.getItem(PENDING_UPDATES_KEY);
            if (!pendingUpdatesJson) return;

            const pendingUpdates = JSON.parse(pendingUpdatesJson);
            if (pendingUpdates.length === 0) return;

            console.log(`Found ${pendingUpdates.length} pending updates to retry`);

            const successfulUpdates = [];
            const failedUpdates = [];

            for (const update of pendingUpdates) {
                const { id, ...payload } = update;
                const primaryUrl = `https://c346-ca2-team11.onrender.com/recyclable/${id}`;

                try {
                    const res = await fetch(primaryUrl, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload),
                    });

                    if (res.ok) {
                        console.log(`Successfully synced update for item: ${id}`);
                        successfulUpdates.push(id);
                    } else {
                        failedUpdates.push(update);
                    }
                } catch (error) {
                    console.error(`Failed to sync update for item ${id}:`, error);
                    failedUpdates.push(update);
                }
            }

            // Update pending updates (remove successful ones)
            if (successfulUpdates.length > 0) {
                const remainingUpdates = pendingUpdates.filter(u => !successfulUpdates.includes(u.id));
                await AsyncStorage.setItem(PENDING_UPDATES_KEY, JSON.stringify(remainingUpdates));
                console.log(`Synced ${successfulUpdates.length} updates to primary server`);
            }

        } catch (error) {
            console.error('Failed to retry pending updates:', error);
        }
    };

    // Function to retry pending deletes when primary server is back
    const retryPendingDeletes = async () => {
        try {
            const pendingDeletesJson = await AsyncStorage.getItem(PENDING_DELETES_KEY);
            if (!pendingDeletesJson) return;

            const pendingDeletes = JSON.parse(pendingDeletesJson);
            if (pendingDeletes.length === 0) return;

            console.log(`Found ${pendingDeletes.length} pending deletes to retry`);

            const successfulDeletes = [];
            const failedDeletes = [];

            for (const deleteRecord of pendingDeletes) {
                const primaryUrl = `https://c346-ca2-team11.onrender.com/recyclable/${deleteRecord.id}`;

                try {
                    const res = await fetch(primaryUrl, { method: 'DELETE' });

                    if (res.ok) {
                        console.log(`Successfully synced delete for item: ${deleteRecord.id}`);
                        successfulDeletes.push(deleteRecord.id);
                    } else {
                        failedDeletes.push(deleteRecord);
                    }
                } catch (error) {
                    console.error(`Failed to sync delete for item ${deleteRecord.id}:`, error);
                    failedDeletes.push(deleteRecord);
                }
            }

            // Update pending deletes (remove successful ones)
            if (successfulDeletes.length > 0) {
                const remainingDeletes = pendingDeletes.filter(d => !successfulDeletes.includes(d.id));
                await AsyncStorage.setItem(PENDING_DELETES_KEY, JSON.stringify(remainingDeletes));
                console.log(`Synced ${successfulDeletes.length} deletes to primary server`);
            }

        } catch (error) {
            console.error('Failed to retry pending deletes:', error);
        }
    };

    // Check primary server and retry pending operations
    const checkPrimaryServerAndRetry = async () => {
        try {
            const testRes = await fetch('https://c346-ca2-team11.onrender.com/allrecyclable');
            if (testRes.ok) {
                console.log('Primary server is online, syncing pending operations...');
                await retryPendingUpdates();
                await retryPendingDeletes();
            }
        } catch (error) {
            console.log('Primary server is offline');
        }
    };

    // Check server on mount
    React.useEffect(() => {
        checkPrimaryServerAndRetry();
    }, []);

    const handleUpdate = async () => {
        const payload = {
            image: image.trim(),
            name: name.trim(),
            material,
            quantity: parseInt(quantity || '0', 10),
        };

        setLoading(true);

        try {
            // Step 1: Try to update on primary server first
            const primarySuccess = await updateOnPrimary(payload);

            if (primarySuccess) {
                console.log('Successfully updated on primary server');

                // Step 2: Also try to update on backup server
                try {
                    const backupSuccess = await updateOnBackup(payload);
                    if (backupSuccess) {
                        console.log('Also updated on backup server');
                    } else {
                        console.log('Failed to update on backup server, but primary succeeded');
                    }
                } catch (backupError) {
                    console.log('Backup server failed, but primary succeeded');
                }

                navigation.goBack();
                return;
            }

            // If primary failed, try backup server
            console.log('Primary server failed, trying backup...');
            const backupSuccess = await updateOnBackup(payload);

            if (backupSuccess) {
                console.log('Updated on backup server successfully');

                // Save to pending queue for later sync with primary
                const savedToQueue = await savePendingUpdate(payload);

                Alert.alert(
                    'Item Updated (Backup)',
                    'Item updated on backup server. It will be synced to primary server when available.',
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            } else {
                // Both servers failed
                Alert.alert(
                    'Error',
                    'Failed to update item on any server. Please check your connection and try again.'
                );
                setLoading(false);
            }

        } catch (error) {
            console.error('Unexpected error:', error);
            Alert.alert('Error', 'An unexpected error occurred.');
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
                    setLoading(true);

                    try {
                        // Try to delete from primary server first
                        const primaryDeleteRes = await fetch(PRIMARY_URL, { method: 'DELETE' });

                        if (primaryDeleteRes.ok) {
                            console.log('Successfully deleted from primary server');

                            // Also try to delete from backup
                            try {
                                const backupDeleteRes = await fetch(BACKUP_URL, { method: 'DELETE' });
                                if (backupDeleteRes.ok) {
                                    console.log('Also deleted from backup server');
                                }
                            } catch (backupError) {
                                console.log('Backup server delete failed, but primary succeeded');
                            }

                            navigation.goBack();
                            return;
                        }

                        // If primary failed, try backup
                        console.log('Primary delete failed, trying backup...');
                        const backupDeleteRes = await fetch(BACKUP_URL, { method: 'DELETE' });

                        if (backupDeleteRes.ok) {
                            console.log('Deleted from backup server successfully');

                            // Save to pending delete queue
                            await savePendingDelete();

                            Alert.alert(
                                'Item Deleted (Backup)',
                                'Item deleted from backup server. Delete will be synced to primary server when available.',
                                [{ text: 'OK', onPress: () => navigation.goBack() }]
                            );
                        } else {
                            // Both servers failed
                            Alert.alert(
                                'Error',
                                'Failed to delete item from any server. Please check your connection and try again.'
                            );
                        }

                    } catch (error) {
                        console.error('Delete error:', error);
                        Alert.alert('Error', 'Failed to delete item.');
                    } finally {
                        setLoading(false);
                    }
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

                <TouchableOpacity
                    style={[styles.updateBtn, loading && styles.disabled]}
                    onPress={handleUpdate}
                    disabled={loading}
                >
                    <Text style={styles.btnText}>
                        {loading ? 'Updating...' : 'Update Item'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.deleteBtn, loading && styles.disabled]}
                    onPress={handleDelete}
                    disabled={loading}
                >
                    <Text style={styles.deleteText}>
                        {loading ? 'Processing...' : 'Delete Item'}
                    </Text>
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
    disabled: { opacity: 0.6 },
});