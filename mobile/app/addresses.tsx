import React, { useState } from 'react';
import { ScrollView, Modal, View, Alert, Platform } from 'react-native';
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Icon } from "@/components/ui/icon";
import { Divider } from "@/components/ui/divider";
import { Input, InputField } from "@/components/ui/input";
import { FormControl, FormControlLabel, FormControlLabelText } from "@/components/ui/form-control";
import { Header, BackBar } from '../components';
import { useAuth } from '../context/AuthContext';
import { Address } from '../types';
import { MapPin, Plus, Trash2, CheckCircle, Pencil } from 'lucide-react-native';
import { showAlert } from '@/utils';

const EMPTY_FORM: Partial<Address> = {
    street: '',
    city: 'Accra',
    region: 'Greater Accra',
    district: '',
    country: 'Ghana',
    poBox: '',
    digitalAddress: '',
    isDefault: false,
};

export default function AddressesScreen() {
    const { user, updateUser } = useAuth();
    const [modalVisible, setModalVisible] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState<Partial<Address>>(EMPTY_FORM);

    const addresses: Address[] = user?.addresses ?? [];

    const openAdd = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setModalVisible(true);
    };

    const openEdit = (address: Address) => {
        setEditingId(address.id);
        setForm({ ...address });
        setModalVisible(true);
    };

    const handleSave = async () => {
        if (!form.street?.trim() || !form.city?.trim() || !form.region?.trim()) {
            showAlert('Street, City, and Region are required.');
            return;
        }
        setSaving(true);
        try {
            const entry: Address = {
                id: editingId ?? Date.now().toString(),
                street: form.street.trim(),
                city: form.city.trim(),
                region: form.region.trim(),
                district: form.district?.trim() ?? '',
                country: form.country?.trim() ?? 'Ghana',
                poBox: form.poBox?.trim() ?? '',
                digitalAddress: form.digitalAddress?.trim() ?? '',
                isDefault: form.isDefault ?? false,
            };

            let updated: Address[];
            if (editingId) {
                updated = addresses.map(a => a.id === editingId ? entry : a);
            } else {
                updated = [...addresses, entry];
            }

            // Propagate default flag
            if (entry.isDefault) {
                updated = updated.map(a => ({ ...a, isDefault: a.id === entry.id }));
            }

            await updateUser({ addresses: updated });
            setModalVisible(false);
        } catch (err) {
            showAlert('Failed to save address. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (Platform.OS === 'web') {
            if (!window.confirm('Delete this address?')) return;
            await updateUser({ addresses: addresses.filter(a => a.id !== id) });
        } else {
            Alert.alert('Delete address?', 'This cannot be undone.', [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await updateUser({ addresses: addresses.filter(a => a.id !== id) });
                    }
                },
            ]);
        }
    };

    const handleSetDefault = async (id: string) => {
        await updateUser({
            addresses: addresses.map(a => ({ ...a, isDefault: a.id === id })),
        });
    };

    const f = (key: keyof Address, value: string) =>
        setForm(prev => ({ ...prev, [key]: value }));

    return (
        <Box className="flex-1 bg-gray-100">
            <Header />
            <BackBar title="Your Addresses" />

            <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
                <HStack className="justify-between items-center mb-2">
                    <Heading className="text-xl">Your Addresses</Heading>
                    <Button onPress={openAdd} className="bg-yellow-400 rounded-full px-4">
                        <Icon as={Plus} size="sm" className="text-black mr-1" />
                        <ButtonText className="text-black font-semibold">Add New</ButtonText>
                    </Button>
                </HStack>

                {addresses.length === 0 ? (
                    <Box className="bg-white rounded-xl p-8 items-center">
                        <Icon as={MapPin} size="xl" className="text-gray-300 mb-3" />
                        <Text className="text-gray-500 text-center">No saved addresses yet.</Text>
                        <Text className="text-gray-400 text-sm text-center mt-1">
                            Add an address to speed up checkout.
                        </Text>
                    </Box>
                ) : (
                    <VStack className="gap-3">
                        {addresses.map(address => (
                            <Box key={address.id} className="bg-white rounded-xl p-4 border border-gray-100"
                                style={{ shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 }}
                            >
                                {address.isDefault && (
                                    <HStack className="gap-1 mb-2">
                                        <Icon as={CheckCircle} size="sm" className="text-green-500" />
                                        <Text className="text-xs text-green-600 font-bold uppercase tracking-wide">Default</Text>
                                    </HStack>
                                )}
                                <Text className="font-bold text-gray-900">{address.street}</Text>
                                {address.district ? (
                                    <Text className="text-gray-600 text-sm">{address.district}, {address.region}</Text>
                                ) : (
                                    <Text className="text-gray-600 text-sm">{address.region}</Text>
                                )}
                                <Text className="text-gray-600 text-sm">{address.city}, {address.country}</Text>
                                {(address.poBox || address.digitalAddress) && (
                                    <HStack className="gap-3 mt-1">
                                        {address.poBox && <Text className="text-gray-400 text-xs">P.O. Box {address.poBox}</Text>}
                                        {address.digitalAddress && <Text className="text-gray-400 text-xs">GPS: {address.digitalAddress}</Text>}
                                    </HStack>
                                )}

                                <Divider className="my-3" />

                                <HStack className="gap-2">
                                    <Button size="sm" variant="outline" onPress={() => openEdit(address)} className="border-gray-300 flex-1">
                                        <Icon as={Pencil} size="xs" className="text-gray-600 mr-1" />
                                        <ButtonText className="text-gray-800">Edit</ButtonText>
                                    </Button>
                                    {!address.isDefault && (
                                        <Button size="sm" variant="outline" onPress={() => handleSetDefault(address.id)} className="border-green-400 flex-1">
                                            <ButtonText className="text-green-600">Set Default</ButtonText>
                                        </Button>
                                    )}
                                    <Button size="sm" onPress={() => handleDelete(address.id)} className="bg-red-500 px-3">
                                        <Icon as={Trash2} size="sm" className="text-white" />
                                    </Button>
                                </HStack>
                            </Box>
                        ))}
                    </VStack>
                )}
            </ScrollView>

            {/* ── Add / Edit modal ── */}
            <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
                    <Box className="bg-white rounded-t-3xl p-5">
                        <Heading className="text-lg mb-4">
                            {editingId ? 'Edit Address' : 'Add New Address'}
                        </Heading>

                        <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
                            <VStack className="gap-3 pb-2">
                                <FormControl>
                                    <FormControlLabel><FormControlLabelText>Street / Landmark *</FormControlLabelText></FormControlLabel>
                                    <Input className="rounded-lg">
                                        <InputField
                                            value={form.street}
                                            onChangeText={t => f('street', t)}
                                            placeholder="Nearby landmark or street"
                                        />
                                    </Input>
                                </FormControl>

                                <HStack className="gap-3">
                                    <FormControl className="flex-1">
                                        <FormControlLabel><FormControlLabelText>City *</FormControlLabelText></FormControlLabel>
                                        <Input className="rounded-lg">
                                            <InputField value={form.city} onChangeText={t => f('city', t)} />
                                        </Input>
                                    </FormControl>
                                    <FormControl className="flex-1">
                                        <FormControlLabel><FormControlLabelText>Region *</FormControlLabelText></FormControlLabel>
                                        <Input className="rounded-lg">
                                            <InputField value={form.region} onChangeText={t => f('region', t)} />
                                        </Input>
                                    </FormControl>
                                </HStack>

                                <HStack className="gap-3">
                                    <FormControl className="flex-1">
                                        <FormControlLabel><FormControlLabelText>District</FormControlLabelText></FormControlLabel>
                                        <Input className="rounded-lg">
                                            <InputField value={form.district} onChangeText={t => f('district', t)} />
                                        </Input>
                                    </FormControl>
                                    <FormControl className="flex-1">
                                        <FormControlLabel><FormControlLabelText>Country</FormControlLabelText></FormControlLabel>
                                        <Input className="rounded-lg">
                                            <InputField value={form.country} onChangeText={t => f('country', t)} />
                                        </Input>
                                    </FormControl>
                                </HStack>

                                <HStack className="gap-3">
                                    <FormControl className="flex-1">
                                        <FormControlLabel><FormControlLabelText>P.O. Box</FormControlLabelText></FormControlLabel>
                                        <Input className="rounded-lg">
                                            <InputField value={form.poBox} onChangeText={t => f('poBox', t)} />
                                        </Input>
                                    </FormControl>
                                    <FormControl className="flex-1">
                                        <FormControlLabel><FormControlLabelText>GhanaPost GPS</FormControlLabelText></FormControlLabel>
                                        <Input className="rounded-lg">
                                            <InputField
                                                value={form.digitalAddress}
                                                onChangeText={t => f('digitalAddress', t)}
                                                placeholder="GA-123-4567"
                                            />
                                        </Input>
                                    </FormControl>
                                </HStack>
                            </VStack>
                        </ScrollView>

                        <HStack className="gap-3 mt-4">
                            <Button onPress={() => setModalVisible(false)} className="bg-gray-100 flex-1 rounded-full">
                                <ButtonText className="text-gray-800">Cancel</ButtonText>
                            </Button>
                            <Button
                                onPress={handleSave}
                                isDisabled={saving}
                                className="bg-yellow-400 flex-1 rounded-full"
                            >
                                <ButtonText className="text-black font-semibold">
                                    {saving ? 'Saving…' : 'Save Address'}
                                </ButtonText>
                            </Button>
                        </HStack>
                    </Box>
                </View>
            </Modal>
        </Box>
    );
}
