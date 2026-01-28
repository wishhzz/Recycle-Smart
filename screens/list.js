import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native'; 
import Item from '../components/Item';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export default function ListScreen({ navigation }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true); 

    const API_URL = 'https://c346-ca2-team11.onrender.com/allrecyclable';

    const fetchData = async () => {
        setLoading(true); 
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            setItems(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Fetch failed:", error);
            setItems([]);
        } finally {
            setLoading(false); 
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const renderEmptyState = () => {
        if (loading) {
            return (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#2E7D32" />
                    <Text style={styles.emptyText}>Loading items...</Text>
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
                keyExtractor={(item) => item.id.toString()}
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
    backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    backText: { color: '#e2dede', fontWeight: 'bold', fontSize: 16, marginLeft: 4 },
    headerText: { fontSize: 28, fontWeight: 'bold', color: '#ffffff' },
    
    emptyText: { textAlign: 'center', marginTop: 20, color: '#0288D1' },
    centerContainer: { marginTop: 50, alignItems: 'center', justifyContent: 'center' }, 
    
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
    fabIcon: { fontSize: 30, color: 'white', fontWeight: 'bold' }
});