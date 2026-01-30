import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

export default function Item({ item, onPress }) {
    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => onPress(item)}
        >
            <Image
                source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                style={styles.image}
            />

            <View style={styles.textContainer}>
                <Text style={styles.name} numberOfLines={1}>
                    {item.name}
                </Text>

                <Text style={styles.material}>
                    {item.material}
                </Text>

                <Text style={styles.quantity}>
                    Quantity: {item.quantity}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginHorizontal: 16,
        marginTop: 14,
        padding: 10,
        elevation: 4,
    },

    image: {
        width: 90,
        height: 90,
        borderRadius: 12,
        backgroundColor: '#f3fbf7',
    },

    textContainer: {
        flex: 1,
        marginLeft: 12,
        justifyContent: 'center',
    },

    name: {
        fontSize: 18,
        fontWeight: '900',
        color: '#000',
    },

    material: {
        marginTop: 4,
        fontSize: 14,
        fontWeight: '700',
        color: '#113f12',
    },

    quantity: {
        marginTop: 6,
        fontSize: 13,
        color: '#113f12',
        fontWeight: '600',
    },
});
