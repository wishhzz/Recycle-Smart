import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    Modal,
    Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

const MATERIALS = ['Plastic', 'Paper', 'Cardboard', 'Metal', 'Glass'];
const WEEKLY_GOAL = 25;

export default function HomeScreen({ navigation }) {
    const [totalItemsQty, setTotalItemsQty] = useState(0);
    const [totalMaterials, setTotalMaterials] = useState(0);
    const [materialBreakdown, setMaterialBreakdown] = useState({});
    const [summaryOpen, setSummaryOpen] = useState(false);

    // Primary and backup server URLs
    const PRIMARY_URL = 'https://c346-ca2-team11.onrender.com';
    const BACKUP_URL = 'https://ca2-team11-server.onrender.com';

    const loadStats = async (useBackup = false) => {
        try {
            const baseUrl = useBackup ? BACKUP_URL : PRIMARY_URL;
            const res = await fetch(`${baseUrl}/allrecyclable`);

            if (!res.ok) {
                throw new Error(`Server responded with ${res.status}`);
            }

            const data = await res.json();
            const items = Array.isArray(data) ? data : [];

            let qtySum = 0;
            const breakdown = {
                Plastic: 0,
                Paper: 0,
                Cardboard: 0,
                Metal: 0,
                Glass: 0,
            };

            items.forEach((item) => {
                const qty = parseInt(item?.quantity, 10);
                const material = (item?.material || '').trim();

                if (Number.isFinite(qty)) {
                    qtySum += qty;
                    if (breakdown[material] !== undefined) {
                        breakdown[material] += qty;
                    }
                }
            });

            const usedMaterials = Object.values(breakdown).filter((v) => v > 0).length;

            setTotalItemsQty(qtySum);
            setTotalMaterials(usedMaterials);
            setMaterialBreakdown(breakdown);

            // Log silently for debugging (user won't see this)
            if (useBackup) {
                console.log('Loaded stats from backup server');
            }

        } catch (error) {
            console.error('Error loading stats:', error.message);

            // If primary server fails, try backup
            if (!useBackup) {
                console.log('Primary server failed, trying backup...');
                loadStats(true); // Try backup server
            } else {
                // Both servers failed - reset to zero
                setTotalItemsQty(0);
                setTotalMaterials(0);
                setMaterialBreakdown({});
            }
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadStats();
        }, [])
    );

    const carbonSavedKg = (totalItemsQty * 0.3).toFixed(1);
    const progress = Math.min(totalItemsQty / WEEKLY_GOAL, 1);
    const progressPercent = Math.round(progress * 100);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Ionicons name="leaf" size={80} color="#113f12" />
                <Text style={styles.title}>RecycleSmart</Text>
                <Text style={styles.tagline}>Small steps for a greener Singapore</Text>
            </View>

            <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                    <Ionicons name="refresh-circle" size={32} color="#0288D1" />
                    <Text style={styles.statNumber}>{totalItemsQty}</Text>
                    <Text style={styles.statLabel}>Total Items</Text>
                </View>

                <View style={styles.statBox}>
                    <Ionicons name="cube" size={32} color="#2E7D32" />
                    <Text style={styles.statNumber}>{totalMaterials}</Text>
                    <Text style={styles.statLabel}>Materials</Text>
                </View>
            </View>

            <View style={styles.tipCard}>
                <Text style={styles.tipTitle}>💡 Recycling Tip</Text>
                <Text style={styles.tipText}>
                    Rinse food containers before recycling to avoid contamination.
                </Text>
            </View>

            <View style={styles.goalCard}>
                <Text style={styles.goalTitle}>🎯 Weekly Goal</Text>
                <Text style={styles.goalText}>
                    {totalItemsQty} / {WEEKLY_GOAL} items recycled
                </Text>

                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
                </View>

                {totalItemsQty >= WEEKLY_GOAL && (
                    <Text style={styles.congratsText}>
                        🎉 Goal reached! Amazing job this week.
                    </Text>
                )}
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.summaryButton}
                    onPress={() => setSummaryOpen(true)}
                >
                    <Ionicons name="analytics" size={22} color="#113f12" style={{ marginRight: 10 }} />
                    <Text style={styles.summaryText}>View Weekly Summary</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.mainButton}
                    onPress={() => navigation.navigate('List')}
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

            <Modal transparent visible={summaryOpen} animationType="fade">
                <Pressable style={styles.backdrop} onPress={() => setSummaryOpen(false)}>
                    <Pressable style={styles.modalCard} onPress={() => {}}>
                        <Text style={styles.modalTitle}>Your Weekly Impact</Text>

                        <Text style={styles.modalText}>
                            In the past week, you recycled{' '}
                            <Text style={styles.bold}>{totalItemsQty} items</Text> across{' '}
                            <Text style={styles.bold}>{totalMaterials} materials</Text>.
                        </Text>

                        <View style={styles.breakdownBox}>
                            {MATERIALS.map((m) => (
                                <View key={m} style={styles.breakdownRow}>
                                    <Text style={styles.breakdownLabel}>{m}</Text>
                                    <Text style={styles.breakdownValue}>
                                        {materialBreakdown[m] || 0}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        <View style={styles.highlightBox}>
                            <Text style={styles.highlightLabel}>Estimated carbon saved</Text>
                            <Text style={styles.highlightValue}>{carbonSavedKg} kg CO₂</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.closeBtn}
                            onPress={() => setSummaryOpen(false)}
                        >
                            <Text style={styles.closeText}>Nice</Text>
                        </TouchableOpacity>
                    </Pressable>
                </Pressable>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#91e06c',
        paddingHorizontal: 25,
    },
    header: {
        alignItems: 'center',
        marginTop: 60,
    },
    title: {
        fontSize: 36,
        fontWeight: '900',
        color: '#e9fcf0',
    },
    tagline: {
        fontSize: 14,
        color: '#111111',
        marginTop: 5,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 40,
    },
    statBox: {
        backgroundColor: '#FFF',
        width: '47%',
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 10,
    },
    statLabel: {
        fontSize: 12,
        color: '#999',
    },
    tipCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginTop: 18,
    },
    tipTitle: {
        fontWeight: '900',
        marginBottom: 6,
    },
    tipText: {
        color: '#555',
        fontWeight: '600',
    },
    goalCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginTop: 14,
    },
    goalTitle: {
        fontWeight: '900',
        marginBottom: 4,
    },
    goalText: {
        color: '#555',
        marginBottom: 8,
    },
    progressBarBg: {
        height: 10,
        backgroundColor: '#e6f4ed',
        borderRadius: 10,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#113f12',
    },
    congratsText: {
        marginTop: 8,
        color: '#113f12',
        fontWeight: '800',
    },
    footer: {
        marginTop: 'auto',
        marginBottom: 40,
    },
    summaryButton: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#cfe7dc',
        flexDirection: 'row',
        paddingVertical: 16,
        paddingHorizontal: 18,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    summaryText: {
        fontSize: 16,
        fontWeight: '900',
    },
    mainButton: {
        backgroundColor: '#113f12',
        flexDirection: 'row',
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    secondaryButton: {
        marginTop: 15,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#113f12',
        fontWeight: '600',
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.35)',
        justifyContent: 'center',
        padding: 20,
    },
    modalCard: {
        backgroundColor: '#FFF',
        borderRadius: 22,
        padding: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '900',
        marginBottom: 10,
    },
    modalText: {
        fontSize: 15,
        marginBottom: 14,
    },
    bold: {
        fontWeight: '900',
    },
    breakdownBox: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#e0efe7',
        paddingVertical: 10,
        marginBottom: 14,
    },
    breakdownRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    breakdownLabel: {
        fontWeight: '700',
        color: '#113f12',
    },
    breakdownValue: {
        fontWeight: '900',
    },
    highlightBox: {
        backgroundColor: '#f3fbf7',
        borderRadius: 16,
        padding: 14,
        marginBottom: 10,
    },
    highlightLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#113f12',
    },
    highlightValue: {
        fontSize: 22,
        fontWeight: '900',
    },
    closeBtn: {
        backgroundColor: '#113f12',
        paddingVertical: 14,
        borderRadius: 14,
        alignItems: 'center',
    },
    closeText: {
        color: '#FFF',
        fontWeight: '900',
        fontSize: 16,
    },
});
