import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, Platform, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, Redirect } from 'expo-router';
import { authAPI } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

export default function ManageUsers() {
    const [users, setUsers] = useState<any[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const { isAdmin, user: currentUser, isLoading: isAuthLoading } = useAuth();
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (!isAuthLoading && isAdmin) {
            fetchUsers();
        }
    }, [isAdmin, isAuthLoading]);

    const fetchUsers = async () => {
        try {
            const { data } = await authAPI.listUsers();
            setUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Fetch users error:', error);
            if (Platform.OS === 'web') window.alert("Failed to load user list");
            else Alert.alert("Error", "Failed to load user list");
        } finally {
            setIsDataLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (id === currentUser?.id) {
            if (Platform.OS === 'web') window.alert("You cannot delete yourself");
            else Alert.alert("Error", "You cannot delete yourself");
            return;
        }

        try {
            await authAPI.deleteUser(id);
            setUsers(prev => prev.filter(u => u._id !== id));
            if (Platform.OS === 'web') window.alert("User deleted");
            else Alert.alert("Success", "User deleted");
        } catch (error) {
            console.error('Delete error:', error);
            if (Platform.OS === 'web') window.alert("Failed to delete user");
            else Alert.alert("Error", "Failed to delete user");
        }
    };

    if (isAuthLoading) return null;
    if (!isAdmin) return <Redirect href="/tabs/tab1" />;

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardContent}>
                <TouchableOpacity
                    style={styles.infoBox}
                    onPress={() => {
                        console.log('Selected User for detail:', item.name, item.email);
                        setSelectedUser(item);
                        setIsModalVisible(true);
                    }}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.userName}>{item.name}</Text>
                        {item.role === 'admin' && (
                            <View style={styles.adminBadge}>
                                <Text style={styles.adminBadgeText}>ADMIN</Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.userEmail}>{item.email}</Text>
                    <Text style={styles.viewLink}>Tap to view details</Text>
                </TouchableOpacity>

                {item._id !== currentUser?.id && (
                    <Text
                        style={styles.deleteBtn}
                        onPress={() => {
                            if (Platform.OS === 'web') {
                                if (window.confirm(`Delete user ${item.name}?`)) handleDelete(item._id);
                            } else {
                                Alert.alert("Delete User", `Delete ${item.name}?`, [
                                    { text: "Cancel", style: "cancel" },
                                    { text: "Delete", style: "destructive", onPress: () => handleDelete(item._id) }
                                ]);
                            }
                        }}
                    >
                        DELETE
                    </Text>
                )}
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.backBtn} onPress={() => router.back()}>←</Text>
                <Text style={styles.title}>Store Users</Text>
                <TouchableOpacity onPress={fetchUsers} style={{ padding: 5 }}>
                    <Text style={{ color: '#fff', fontSize: 18 }}>↻</Text>
                </TouchableOpacity>
            </View>

            {isDataLoading ? (
                <View style={styles.loadingBox}>
                    <ActivityIndicator size="large" color="#A94A4A" />
                </View>
            ) : (
                <FlatList
                    data={users}
                    renderItem={renderItem}
                    keyExtractor={(item: any) => item._id}
                    contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 16 }}
                    ListEmptyComponent={<Text style={styles.emptyText}>No users found</Text>}
                />
            )}

            {/* User Details Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={isModalVisible}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>User Details</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    console.log('Closing modal');
                                    setIsModalVisible(false);
                                }}
                                style={{ padding: 10 }}
                            >
                                <Text style={styles.closeBtn}>CLOSE</Text>
                            </TouchableOpacity>
                        </View>

                        {selectedUser ? (
                            <ScrollView
                                style={styles.modalScroll}
                                key={selectedUser._id || selectedUser.id}
                            >
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>User ID</Text>
                                    <Text style={styles.detailValue}>{selectedUser._id || selectedUser.id}</Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Full Name</Text>
                                    <Text style={styles.detailValue}>{selectedUser.name || 'N/A'}</Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Email Address</Text>
                                    <Text style={styles.detailValue}>{selectedUser.email}</Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Phone Number</Text>
                                    <Text style={styles.detailValue}>{selectedUser.phone || 'Not provided'}</Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>ID Card / Passport</Text>
                                    <Text style={styles.detailValue}>{selectedUser.identityCard || 'Not provided'}</Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Role</Text>
                                    <Text style={[styles.detailValue, { textTransform: 'uppercase', color: selectedUser.role === 'admin' ? '#A94A4A' : '#666' }]}>
                                        {selectedUser.role}
                                    </Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Address</Text>
                                    <Text style={styles.detailValue}>{selectedUser.address || 'Not provided'}</Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Account Created</Text>
                                    <Text style={styles.detailValue}>
                                        {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : 'N/A'}
                                    </Text>
                                </View>
                            </ScrollView>
                        ) : (
                            <View style={{ padding: 20 }}>
                                <Text style={{ color: '#666', textAlign: 'center' }}>No user selected or data missing</Text>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        paddingHorizontal: 16,
    },
    backBtn: {
        color: '#ff4444',
        fontSize: 24,
        fontWeight: 'bold',
    },
    title: {
        color: '#A94A4A',
        fontSize: 20,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    loadingBox: {
        marginTop: 50,
        alignItems: 'center',
    },
    card: {
        backgroundColor: '#0a0a0a',
        borderWidth: 1,
        borderColor: '#1a1a1a',
        padding: 16,
        marginBottom: 12,
        borderRadius: 4,
    },
    cardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    infoBox: {
        flex: 1,
    },
    userName: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
        marginRight: 8,
    },
    adminBadge: {
        backgroundColor: 'rgba(169, 74, 74, 0.2)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 2,
        borderWidth: 1,
        borderColor: '#A94A4A',
    },
    adminBadgeText: {
        color: '#A94A4A',
        fontSize: 8,
        fontWeight: 'bold',
    },
    userEmail: {
        color: '#666',
        fontSize: 12,
        marginTop: 2,
    },
    detailText: {
        color: '#888',
        fontSize: 11,
        marginTop: 2,
    },
    joinedText: {
        color: '#444',
        fontSize: 10,
        marginTop: 4,
    },
    viewLink: {
        color: '#A94A4A',
        fontSize: 10,
        marginTop: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#0a0a0a',
        width: '90%',
        maxWidth: 500,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#1a1a1a',
        padding: 16,
        maxHeight: '80%',
        position: 'relative',
        minHeight: 150,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#1a1a1a',
        paddingBottom: 10,
    },
    modalTitle: {
        color: '#A94A4A',
        fontSize: 18,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    closeBtn: {
        color: '#666',
        fontSize: 12,
        fontWeight: 'bold',
    },
    modalScroll: {
    },
    detailRow: {
        marginBottom: 16,
    },
    detailLabel: {
        color: '#444',
        fontSize: 10,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 4,
    },
    detailValue: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
    },
    deleteBtn: {
        color: '#ff4444',
        fontSize: 11,
        fontWeight: 'bold',
        padding: 8,
        borderWidth: 1,
        borderColor: '#331111',
        borderRadius: 2,
    },
    emptyText: {
        color: '#444',
        textAlign: 'center',
        marginTop: 100,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
});
