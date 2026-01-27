import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export default function HomeScreen({ navigation }) {
    const [totalItemsQty, setTotalItemsQty] = useState(null);
    const [totalMaterials, setTotalMaterials] = useState(null);

    // 1. Define your URL here (add your specific endpoint, e.g., /items)
    const API_URL = 'https://c346-ca2-team11.onrender.com/allrecyclable';

    const loadStats = async () => {
        try {
            // 2. Use the native fetch API
            const response = await fetch(API_URL);
            
            if (!response.ok) {
                throw new Error('Server response was not ok');
            }

            const data = await response.json();
            const items = Array.isArray(data) ? data : [];

            const qtySum = items.reduce((sum, item) => {
                const q = parseInt(item?.quantity, 10);
                return sum + (Number.isFinite(q) ? q : 0);
            }, 0);

            const uniqueMaterials = new Set(
                items
                    .map((x) => (x?.material ?? '').toString().trim().toLowerCase())
                    .filter((m) => m.length > 0)
            );

            setTotalItemsQty(qtySum);
            setTotalMaterials(uniqueMaterials.size);
        } catch (e) {
            console.error("Fetch error:", e); // Helpful for debugging
            setTotalItemsQty(0);
            setTotalMaterials(0);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadStats();
        }, [])
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Ionicons name="leaf" size={80} color="#2E7D32" />
                <Text style={styles.title}>RecycleSmart</Text>
                <Text style={styles.tagline}>Small steps for a greener Singapore</Text>
            </View>

            <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                    <Ionicons name="refresh-circle" size={32} color="#0288D1" />
                    <Text style={styles.statNumber}>{totalItemsQty === null ? '-' : totalItemsQty}</Text>
                    <Text style={styles.statLabel}>Total Items</Text>
                </View>

                <View style={styles.statBox}>
                    <Ionicons name="cube" size={32} color="#2E7D32" />
                    <Text style={styles.statNumber}>{totalMaterials === null ? '-' : totalMaterials}</Text>
                    <Text style={styles.statLabel}>Materials</Text>
                </View>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.mainButton}
                    onPress={() => navigation.navigate('List')}
                    activeOpacity={0.8}
                >
                    <Ionicons name="list" size={24} color="#FFF" style={{ marginRight: 10 }} />
                    <Text style={styles.buttonText}>Open Collection</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => navigation.navigate('Add')}
                >
                    <Text style={styles.secondaryButtonText}>Quick Add Item</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#d6faf2',
        paddingHorizontal: 25,
    },
    header: {
        alignItems: 'center',
        marginTop: 60,
    },
    title: {
        fontSize: 36,
        fontWeight: '900',
        color: '#000',
        letterSpacing: -1,
    },
    tagline: {
        fontSize: 14,
        color: '#666',
        marginTop: 5,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 50,
    },
    statBox: {
        backgroundColor: '#FFF',
        width: '47%',
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
        marginTop: 10,
    },
    statLabel: {
        fontSize: 12,
        color: '#999',
    },
    footer: {
        marginTop: 'auto',
        marginBottom: 40,
    },
    mainButton: {
        backgroundColor: '#2E7D32',
        flexDirection: 'row',
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
    },
    buttonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    secondaryButton: {
        marginTop: 15,
        alignItems: 'center',
        padding: 10,
    },
    secondaryButtonText: {
        color: '#2E7D32',
        fontWeight: '600',
    },
});
