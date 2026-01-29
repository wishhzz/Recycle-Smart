import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import Item from '../components/Item';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export default function ListScreen({ navigation }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [serverError, setServerError] = useState(false);

    // Primary and backup API URLs
    const PRIMARY_API_URL = 'https://c346-ca2-team11.onrender.com/allrecyclable';
    const BACKUP_API_URL = 'https://ca2-team11-server.onrender.com/allrecyclable';

    const fetchData = async (useBackup = false) => {
        setLoading(true);
        setServerError(false);

        const apiUrl = useBackup ? BACKUP_API_URL : PRIMARY_API_URL;
        console.log(`Fetching from: ${useBackup ? 'Backup' : 'Primary'} server`);

        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error(`Network response was not ok: ${response.status}`);
            }
            const data = await response.json();

            // Check if the response is valid
            if (Array.isArray(data)) {
                setItems(data);
                if (useBackup) {
                    console.log('Successfully fetched from backup server');
                }
            } else {
                throw new Error('Invalid data format received');
            }
        } catch (error) {
            console.error("Fetch failed:", error.message);

            // If primary server fails and we haven't tried backup yet, try backup
            if (!useBackup) {
                console.log('Primary server failed, trying backup server...');
                fetchData(true); // Try backup server
            } else {
                // Both servers failed
                setServerError(true);
                setItems([]);

                // Show error alert to user
                Alert.alert(
                    'Connection Error',
                    'Unable to connect to servers. Please check your internet connection and try again.',
                    [{ text: 'OK' }]
                );
            }
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    // Manual retry function
    const handleRetry = () => {
        setServerError(false);
        fetchData();
    };

    const renderEmptyState = () => {
        if (loading) {
            return (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#2E7D32" />
                    <Text style={styles.emptyText}>Loading items...</Text>
                </View>
            );
        }

        if (serverError) {
            return (
                <View style={styles.centerContainer}>
                    <Ionicons name="cloud-offline" size={50} color="#ff6b6b" />
                    <Text style={styles.errorText}>Unable to connect to server</Text>
                    <Text style={styles.errorSubText}>Please check your internet connection</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={handleRetry}
                    >
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        return <Text style={styles.emptyText}>No items have been added.</Text>;
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.navigate('Home')}
                >
                    <Ionicons name="arrow-back" size={24} color="#e2dede" />
                    <Text style={styles.backText}>Home</Text>
                </TouchableOpacity>
                <Text style={styles.headerText}>My Recyclables</Text>
            </View>

            <FlatList
                data={items}
                keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                contentContainerStyle={{ paddingBottom: 100 }}
                renderItem={({ item }) => (
                    <Item
                        item={item}
                        onPress={(data) => {
                            navigation.navigate('Edit', { item: data });
                        }}
                    />
                )}
                ListEmptyComponent={renderEmptyState}
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('Add')}
                activeOpacity={0.7}
                disabled={serverError}
            >
                <Text style={styles.fabIcon}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#91e06c' },
    headerContainer: {
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 16,
        backgroundColor: '#2E7D32',
        elevation: 2,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8
    },
    backText: {
        color: '#e2dede',
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 4
    },
    headerText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#ffffff'
    },

    emptyText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#0288D1',
        fontSize: 16
    },

    centerContainer: {
        marginTop: 50,
        alignItems: 'center',
        justifyContent: 'center'
    },

    errorText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#d32f2f',
        marginTop: 20,
        marginBottom: 5,
    },

    errorSubText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 20,
        textAlign: 'center',
        paddingHorizontal: 30,
    },

    retryButton: {
        backgroundColor: '#2E7D32',
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 25,
        marginTop: 10,
    },

    retryButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },

    fab: {
        position: 'absolute',
        width: 60,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        right: 20,
        bottom: 30,
        backgroundColor: '#2E7D32',
        borderRadius: 30,
        elevation: 8,
    },

    fabIcon: {
        fontSize: 30,
        color: 'white',
        fontWeight: 'bold'
    }
});