import React, { useState } from 'react';
import { ScrollView, Pressable, Linking, ActivityIndicator, TextInput, StyleSheet, View, Text, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Divider } from "@/components/ui/divider";
import { Icon } from "@/components/ui/icon";
import { Header } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useThemeColors } from '../../context/ThemeContext';
import { storage } from '../../firebaseConfig';
import { router } from 'expo-router';
import { Package, MapPin, Heart, LogOut, ChevronRight, CreditCard, Phone, MessageCircle, Camera, Edit3, Check, X, BookmarkCheck } from 'lucide-react-native';

export default function ProfileScreen() {
    const { user, logout, isAuthenticated, updateUser } = useAuth();
    const tc = useThemeColors();
    const [uploading, setUploading] = useState(false);
    const [editingPhone, setEditingPhone] = useState(false);
    const [phoneInput, setPhoneInput] = useState('');

    const handleLogout = async () => {
        await logout();
        router.replace('/');
    };

    const handlePickPhoto = async () => {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission required', 'Allow photo access to set a profile picture.'); return; }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: 'images',
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.35,
        });
        if (result.canceled || !user) return;
        setUploading(true);
        try {
            const uri = result.assets[0].uri;
            const blob = await fetch(uri).then(r => r.blob());
            const uid = user.firebaseUserId || user.id;
            const storageRef = ref(storage, `profile-pictures/${uid}`);
            await uploadBytes(storageRef, blob);
            const url = await getDownloadURL(storageRef);
            await updateUser({ profilePicture: url });
        } catch (e) {
            Alert.alert('Upload failed', 'Could not upload photo. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const handleSavePhone = async () => {
        if (!phoneInput.trim()) return;
        await updateUser({ phone: phoneInput.trim() });
        setEditingPhone(false);
    };

    if (!isAuthenticated) {
        return (
            <Box className="flex-1 bg-white dark:bg-zinc-950 justify-center items-center p-4">
                <Heading className="text-xl mb-4">Profile</Heading>
                <Text style={styles.signInMsg}>Sign in to view your profile, orders, and addresses.</Text>
                <Button onPress={() => router.push('/(auth)/login')} className="bg-yellow-400 w-full mt-4">
                    <ButtonText className="text-black">Sign In</ButtonText>
                </Button>
            </Box>
        );
    }

    const menuItems = [
        { icon: Package, label: 'Your Orders', route: '/orders' },
        { icon: BookmarkCheck, label: 'My Pre-Orders', route: '/pre-orders' },
        { icon: Heart, label: 'Your Wish List', route: '/wishlist' },
        { icon: MapPin, label: 'Your Addresses', route: '/addresses' },
        { icon: CreditCard, label: 'Hire Purchase Plans', route: '/hire-purchase' },
    ];

    return (
        <Box className="flex-1" style={{ backgroundColor: tc.bg }}>
            <Header />
            <ScrollView>
                {/* Profile card */}
                <Box className="p-5 mb-2" style={{ backgroundColor: tc.card }}>
                    <HStack className="gap-4 items-center">
                        <Pressable onPress={handlePickPhoto} style={styles.avatarWrap}>
                            {user?.profilePicture ? (
                                <Image
                                    source={{ uri: user.profilePicture }}
                                    style={styles.avatar}
                                    contentFit="cover"
                                    cachePolicy="memory-disk"
                                />
                            ) : (
                                <View style={styles.avatarFallback}>
                                    <Text style={styles.avatarInitials}>
                                        {(user?.name || 'U').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                                    </Text>
                                </View>
                            )}
                            <View style={styles.cameraOverlay}>
                                {uploading
                                    ? <ActivityIndicator size="small" color="#fff" />
                                    : <Icon as={Camera} size="sm" style={{ color: '#fff' }} />
                                }
                            </View>
                        </Pressable>

                        <VStack className="flex-1 gap-0.5">
                            <Text style={[styles.userName, { color: tc.text }]}>{user?.name}</Text>
                            <Text style={[styles.userEmail, { color: tc.subtext }]}>{user?.email}</Text>
                        </VStack>
                    </HStack>
                </Box>

                {/* Contact section */}
                <Box className="px-4 py-4 mb-2" style={{ backgroundColor: tc.card }}>
                    <Text style={styles.sectionLabel}>Contact</Text>

                    {editingPhone ? (
                        <HStack className="gap-2 items-center mt-2">
                            <TextInput
                                style={styles.phoneInput}
                                value={phoneInput}
                                onChangeText={setPhoneInput}
                                placeholder="e.g. +233241234567"
                                keyboardType="phone-pad"
                                autoFocus
                            />
                            <Pressable onPress={handleSavePhone} style={styles.iconBtn}>
                                <Icon as={Check} size="sm" style={{ color: '#16a34a' }} />
                            </Pressable>
                            <Pressable onPress={() => setEditingPhone(false)} style={styles.iconBtn}>
                                <Icon as={X} size="sm" style={{ color: '#ef4444' }} />
                            </Pressable>
                        </HStack>
                    ) : (
                        <HStack className="gap-3 items-center mt-2">
                            <Text style={[styles.phoneText, !user?.phone && styles.phonePlaceholder]}>
                                {user?.phone || 'No phone number — tap edit to add one'}
                            </Text>
                            <Pressable
                                onPress={() => { setPhoneInput(user?.phone || ''); setEditingPhone(true); }}
                                style={styles.iconBtn}
                                hitSlop={8}
                            >
                                <Icon as={Edit3} size="sm" style={{ color: '#6b7280' }} />
                            </Pressable>
                        </HStack>
                    )}

                    {user?.phone && !editingPhone && (
                        <HStack className="gap-3 mt-3">
                            <Pressable onPress={() => Linking.openURL(`tel:${user.phone}`)} style={[styles.contactBtn, styles.callBtn]}>
                                <Icon as={Phone} size="sm" style={{ color: '#fff' }} />
                                <Text style={styles.contactBtnText}>Call</Text>
                            </Pressable>
                            <Pressable onPress={() => Linking.openURL(`sms:${user.phone}`)} style={[styles.contactBtn, styles.smsBtn]}>
                                <Icon as={MessageCircle} size="sm" style={{ color: '#fff' }} />
                                <Text style={styles.contactBtnText}>SMS</Text>
                            </Pressable>
                        </HStack>
                    )}
                </Box>

                {/* Menu items */}
                <Box className="px-4 py-2 mb-2" style={{ backgroundColor: tc.card }}>
                    <Text style={styles.sectionLabel}>Your Account</Text>
                    <VStack>
                        {menuItems.map((item, index) => (
                            <React.Fragment key={index}>
                                <Pressable onPress={() => router.push(item.route as any)} style={styles.menuRow}>
                                    <HStack className="gap-4 items-center" style={{ flex: 1 }}>
                                        <Icon as={item.icon} style={{ color: '#4b5563' }} />
                                        <Text style={[styles.menuLabel, { color: tc.text }]}>{item.label}</Text>
                                    </HStack>
                                    <Icon as={ChevronRight} style={{ color: '#9ca3af' }} />
                                </Pressable>
                                {index < menuItems.length - 1 && <Divider />}
                            </React.Fragment>
                        ))}
                    </VStack>
                </Box>

                <Box className="p-4">
                    <Button variant="outline" onPress={handleLogout} className="border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900">
                        <HStack className="gap-2 items-center">
                            <Icon as={LogOut} size="sm" style={{ color: '#374151' }} />
                            <ButtonText className="text-black">Sign Out</ButtonText>
                        </HStack>
                    </Button>
                </Box>
            </ScrollView>
        </Box>
    );
}

const styles = StyleSheet.create({
    signInMsg: { color: '#6b7280', textAlign: 'center' },
    avatarWrap: { position: 'relative', width: 72, height: 72 },
    avatar: { width: 72, height: 72, borderRadius: 36 },
    avatarFallback: {
        width: 72, height: 72, borderRadius: 36,
        backgroundColor: '#D4AF37', alignItems: 'center', justifyContent: 'center',
    },
    avatarInitials: { fontSize: 26, fontWeight: '700', color: '#1a1a1a' },
    cameraOverlay: {
        position: 'absolute', bottom: 0, right: 0,
        backgroundColor: '#1f2937', borderRadius: 12,
        width: 24, height: 24, alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#fff',
    },
    userName: { fontSize: 17, fontWeight: '700' },
    userEmail: { fontSize: 13, color: '#6b7280' },
    sectionLabel: { fontSize: 11, fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 },
    phoneText: { fontSize: 15, flex: 1 },
    phonePlaceholder: { color: '#9ca3af', fontStyle: 'italic', fontSize: 13 },
    phoneInput: {
        flex: 1, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8,
        paddingHorizontal: 10, paddingVertical: 6, fontSize: 15, color: '#111827',
    },
    iconBtn: { padding: 4 },
    contactBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 16, paddingVertical: 9, borderRadius: 8, flex: 1, justifyContent: 'center',
    },
    callBtn: { backgroundColor: '#16a34a' },
    smsBtn: { backgroundColor: '#2563eb' },
    contactBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
    menuRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
    menuLabel: { fontSize: 15 },
});
