import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import Item from '../components/Item';
import { api } from '../api';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export default function ListScreen({ navigation }) {
    const [items, setItems] = useState([]);

    const fetchData = async () => {
        try {
            const data = await api.getAllItems();
            setItems(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Fetch failed:", error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.navigate('Home')}
                >
                    <Ionicons name="arrow-back" size={24} color="#2E7D32" />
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
                ListEmptyComponent={<Text style={styles.emptyText}>No items found.</Text>}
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
    container: { flex: 1, backgroundColor: '#d6faf2' },

    headerContainer: {
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 16,
        backgroundColor: '#c9efd4',
        elevation: 2,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    backText: {
        color: '#2E7D32',
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 4,
    },
    headerText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000000',
    },

    emptyText: { textAlign: 'center', marginTop: 50, color: '#0288D1' },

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
        fontWeight: 'bold',
    }
});
