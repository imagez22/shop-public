import React, { useState } from 'react';
import { ScrollView, Modal, Pressable, View } from 'react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Divider } from '@/components/ui/divider';
import { Image } from '@/components/ui/image';
import { Input, InputField } from '@/components/ui/input';
import { FormControl, FormControlLabel, FormControlLabelText } from '@/components/ui/form-control';
import { Radio, RadioGroup, RadioIndicator, RadioIcon, RadioLabel } from '@/components/ui/radio';
import { CircleIcon } from '@/components/ui/icon';
import { Header } from '../components';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '../firebaseConfig';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { showAlert, formatCurrency, calculateShipping } from '@/utils';
import { openPaystackPayment } from '@/utils/paystack';
import { useThemeColors } from '../context/ThemeContext';

const GHANA_REGIONS = [
    'Greater Accra',
    'Ashanti',
    'Eastern',
    'Central',
    'Western',
    'Western North',
    'Bono',
    'Bono East',
    'Ahafo',
    'Northern',
    'North East',
    'Savannah',
    'Upper East',
    'Upper West',
    'Oti',
    'Volta'
];

const GHANA_DISTRICTS = {
    'Greater Accra': ['Accra Metropolitan', 'Tema Metropolitan', 'Ga West Municipal', 'Ga East Municipal', 'Kpone-Katamanso Municipal'],
    'Ashanti': ['Kumasi Metropolitan', 'Ejisu Municipal', 'Asokore Mampong Municipal', 'Obuasi Municipal', 'Bekwai Municipal'],
    'Eastern': ['Akuapem North Municipal', 'New Juaben North Municipal', 'Lower Manya Krobo Municipal', 'Suhum Municipal', 'Akyemansa District'],
    'Central': ['Cape Coast Metropolitan', 'Komenda Edina Eguafo Abirem Municipal', 'Mfantsiman Municipal', 'Twifo Atti Morkwa District', 'Awutu Senya East Municipal'],
    'Western': ['Sekondi Takoradi Metropolitan', 'Ahanta West Municipal', 'Shama District', 'Wassa Amenfi East Municipal', 'Nzema East Municipal'],
    'Western North': ['Sefwi Wiawso Municipal', 'Bibiani Anhwiaso Bekwai Municipal', 'Juaboso District', 'Sefwi Akontombra District', 'Aowin Municipal'],
    'Bono': ['Sunyani Municipal', 'Berekum Municipal', 'Dormaa Central Municipal', 'Tain District', 'Wenchi Municipal'],
    'Bono East': ['Techiman Municipal', 'Kintampo South Municipal', 'Nkoranza North Municipal', 'Atebubu Amantin Municipal', 'Pru District'],
    'Ahafo': ['Goaso Municipal', 'Asunafo North Municipal', 'Asunafo South District', 'Asutifi District', 'Tano North Municipal'],
    'Northern': ['Tamale Metropolitan', 'Savelugu Municipal', 'Yendi Municipal', 'Gushegu Municipal', 'Karaga District'],
    'North East': ['Nalerigu Gambaga Municipal', 'Mamprugu Moagduri District', 'Bunkpurugu Nakpanduri District', 'East Mamprusi Municipal', 'West Mamprusi Municipal'],
    'Savannah': ['Damongo Municipal', 'West Gonja Municipal', 'North Gonja District', 'East Gonja Municipal', 'Bole District'],
    'Upper East': ['Bolgatanga Municipal', 'Bawku Municipal', 'Kassena Nankana Municipal', 'Talensi District', 'Bongo District'],
    'Upper West': ['Wa Municipal', 'Jirapa Municipal', 'Nadowli Kaleo District', 'Sissala East Municipal', 'Lambussie Karni District'],
    'Oti': ['Dambai', 'Krachi East Municipal', 'Krachi West District', 'Nkwanta South Municipal', 'Jasikan District'],
    'Volta': ['Ho Municipal', 'Keta Municipal', 'Kpando Municipal', 'Hohoe Municipal', 'South Dayi District']
};

export default function CheckoutScreen() {
    const { items, totalAmount, clearCart } = useCart();
    const { user } = useAuth();
    const tc = useThemeColors();

    const isSpecialOrder = items.some(i => i.product?.isPreOrder || i.product?.isHirePurchase);
    const shippingFee = calculateShipping(totalAmount);
    const orderTotal = totalAmount + shippingFee;

    const [address, setAddress] = useState({
        street: 'Nearby Landmark or Street',
        city: 'Accra',
        region: 'Greater Accra',
        district: 'Accra Metropolitan',
        poBox: '',
        digitalAddress: '',
        country: 'Ghana',
        state: '',
        zipCode: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('paystack');
    const [loading, setLoading] = useState(false);
    const [regionModalVisible, setRegionModalVisible] = useState(false);
    const [districtModalVisible, setDistrictModalVisible] = useState(false);

    const currentDistrictOptions = GHANA_DISTRICTS[address.region as keyof typeof GHANA_DISTRICTS] ?? [];

    const [momoNetwork, setMomoNetwork] = useState('mtn');
    const [momoPhone, setMomoPhone] = useState('');

    const handlePlaceOrder = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const fns = getFunctions(app);

            if (paymentMethod === 'cash') {
                const createOrder = httpsCallable<any, { orderId: string; orderNumber: string }>(fns, 'createSecureOrder');
                await createOrder({
                    paymentMethod: 'cash',
                    address: { ...address, id: Date.now().toString() },
                    items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
                    customerEmail: user.email,
                });
                await clearCart();
                showAlert('Order placed! We will contact you for delivery.');
                router.replace('/orders');
                return;
            }

            const channels = paymentMethod === 'mobile_money' ? ['mobile_money'] : ['card', 'bank', 'ussd'];
            const isWeb = Platform.OS === 'web';

            const initSecure = httpsCallable<any, { authorizationUrl: string; accessCode: string; reference: string }>(fns, 'initializePaystackSecure');
            const initRes = await initSecure({
                items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
                email: user.email || 'customer@dwensgh.com',
                currency: 'GHS',
                displayMode: isWeb ? 'popup' : 'redirect',
                channels,
                metadata: {
                    source: 'shop-web',
                    payment_method: paymentMethod,
                    ...(paymentMethod === 'mobile_money' ? { momo_network: momoNetwork, momo_phone: momoPhone } : {}),
                },
            });

            const { authorizationUrl, accessCode, reference } = initRes.data;

            const paymentResult = await openPaystackPayment({
                authorizationUrl,
                accessCode,
                publicKey: process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY,
                reference,
            });

            if (paymentResult.cancelled || !paymentResult.success) {
                setLoading(false);
                return;
            }

            const createOrder = httpsCallable<any, { orderId: string; orderNumber: string }>(fns, 'createSecureOrder');
            await createOrder({
                reference: paymentResult.reference ?? reference,
                paymentMethod,
                address: { ...address, id: Date.now().toString() },
                customerEmail: user.email,
                ...(paymentMethod === 'mobile_money' ? { momoNetwork, momoPhone } : {}),
            });

            await clearCart();
            showAlert('Payment confirmed! Your order has been placed.');
            router.replace('/orders');
        } catch (error: any) {
            console.error('Error placing order:', error);
            const msg = error?.message || '';
            if (msg.includes('not confirmed') || msg.includes('amount')) {
                showAlert('Payment could not be verified. Please contact support if you were charged.');
            } else if (msg.includes('stock')) {
                showAlert(msg);
            } else {
                showAlert('Failed to place order. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box className="flex-1 bg-gray-100 dark:bg-zinc-950">
            <Header />
            <ScrollView>
                <VStack className="gap-2 p-4">
                    <Heading className="text-xl dark:text-gray-100">Checkout</Heading>

                    {/* Shipping address */}
                    <Box className="bg-white dark:bg-zinc-900 p-4 rounded-md">
                        <Heading className="text-md mb-2 dark:text-gray-100">1. Shipping Address</Heading>
                        <VStack className="gap-1">
                            <FormControl>
                                <FormControlLabel>
                                    <FormControlLabelText className="dark:text-gray-300">Street / Landmark</FormControlLabelText>
                                </FormControlLabel>
                                <Input className="dark:border-zinc-700 dark:bg-zinc-800">
                                    <InputField
                                        value={address.street}
                                        onChangeText={t => setAddress({ ...address, street: t })}
                                        className="dark:text-gray-100"
                                        placeholderTextColor={tc.muted}
                                    />
                                </Input>
                            </FormControl>
                            <HStack className="gap-2">
                                <FormControl className="flex-1">
                                    <FormControlLabel>
                                        <FormControlLabelText className="dark:text-gray-300">Region</FormControlLabelText>
                                    </FormControlLabel>
                                    <Pressable
                                        onPress={() => setRegionModalVisible(true)}
                                        className="rounded-md border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-3"
                                    >
                                        <Text className="text-base text-gray-900 dark:text-gray-100">{address.region}</Text>
                                    </Pressable>
                                </FormControl>
                                <FormControl className="flex-1">
                                    <FormControlLabel>
                                        <FormControlLabelText className="dark:text-gray-300">District / Municipality</FormControlLabelText>
                                    </FormControlLabel>
                                    <Pressable
                                        onPress={() => setDistrictModalVisible(true)}
                                        className="rounded-md border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-3"
                                    >
                                        <Text className="text-base text-gray-900 dark:text-gray-100">{address.district}</Text>
                                    </Pressable>
                                </FormControl>
                            </HStack>
                            <HStack className="gap-2">
                                <FormControl className="flex-1">
                                    <FormControlLabel>
                                        <FormControlLabelText className="dark:text-gray-300">City</FormControlLabelText>
                                    </FormControlLabel>
                                    <Input className="dark:border-zinc-700 dark:bg-zinc-800">
                                        <InputField
                                            value={address.city}
                                            onChangeText={t => setAddress({ ...address, city: t })}
                                            className="dark:text-gray-100"
                                            placeholderTextColor={tc.muted}
                                        />
                                    </Input>
                                </FormControl>
                                <FormControl className="flex-1">
                                    <FormControlLabel>
                                        <FormControlLabelText className="dark:text-gray-300">Country</FormControlLabelText>
                                    </FormControlLabel>
                                    <Input className="dark:border-zinc-700 dark:bg-zinc-800">
                                        <InputField
                                            value={address.country}
                                            onChangeText={t => setAddress({ ...address, country: t })}
                                            className="dark:text-gray-100"
                                            placeholderTextColor={tc.muted}
                                        />
                                    </Input>
                                </FormControl>
                            </HStack>
                            <HStack className="gap-2">
                                <FormControl className="flex-1">
                                    <FormControlLabel>
                                        <FormControlLabelText className="dark:text-gray-300">P.O. Box</FormControlLabelText>
                                    </FormControlLabel>
                                    <Input className="dark:border-zinc-700 dark:bg-zinc-800">
                                        <InputField
                                            value={address.poBox}
                                            onChangeText={t => setAddress({ ...address, poBox: t })}
                                            className="dark:text-gray-100"
                                            placeholderTextColor={tc.muted}
                                        />
                                    </Input>
                                </FormControl>
                                <FormControl className="flex-1">
                                    <FormControlLabel>
                                        <FormControlLabelText className="dark:text-gray-300">Digital Address</FormControlLabelText>
                                    </FormControlLabel>
                                    <Input className="dark:border-zinc-700 dark:bg-zinc-800">
                                        <InputField
                                            value={address.digitalAddress}
                                            onChangeText={t => setAddress({ ...address, digitalAddress: t })}
                                            className="dark:text-gray-100"
                                            placeholderTextColor={tc.muted}
                                        />
                                    </Input>
                                </FormControl>
                            </HStack>
                        </VStack>
                    </Box>

                    {/* Region picker modal */}
                    <Modal visible={regionModalVisible} transparent animationType="slide">
                        <View className="flex-1 bg-black/60 justify-end">
                            <Box className="bg-white dark:bg-zinc-900 rounded-t-3xl p-4 max-h-3/4">
                                <Heading className="text-lg mb-3 dark:text-gray-100">Choose Region</Heading>
                                <ScrollView className="mb-4">
                                    {GHANA_REGIONS.map((region) => (
                                        <Pressable
                                            key={region}
                                            onPress={() => {
                                                setAddress({
                                                    ...address,
                                                    region,
                                                    district: GHANA_DISTRICTS[region as keyof typeof GHANA_DISTRICTS]?.[0] ?? '',
                                                });
                                                setRegionModalVisible(false);
                                            }}
                                            className="rounded-md border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-4 py-3 mb-2"
                                        >
                                            <Text className="text-gray-900 dark:text-gray-100 font-medium">{region}</Text>
                                        </Pressable>
                                    ))}
                                </ScrollView>
                                <Button onPress={() => setRegionModalVisible(false)} className="bg-gray-200 dark:bg-zinc-800">
                                    <ButtonText className="text-black dark:text-gray-200">Cancel</ButtonText>
                                </Button>
                            </Box>
                        </View>
                    </Modal>

                    {/* District picker modal */}
                    <Modal visible={districtModalVisible} transparent animationType="slide">
                        <View className="flex-1 bg-black/60 justify-end">
                            <Box className="bg-white dark:bg-zinc-900 rounded-t-3xl p-4 max-h-3/4">
                                <Heading className="text-lg mb-3 dark:text-gray-100">Choose District</Heading>
                                <ScrollView className="mb-4">
                                    {currentDistrictOptions.map((district: string) => (
                                        <Pressable
                                            key={district}
                                            onPress={() => {
                                                setAddress({ ...address, district });
                                                setDistrictModalVisible(false);
                                            }}
                                            className="rounded-md border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-4 py-3 mb-2"
                                        >
                                            <Text className="text-gray-900 dark:text-gray-100 font-medium">{district}</Text>
                                        </Pressable>
                                    ))}
                                </ScrollView>
                                <Button onPress={() => setDistrictModalVisible(false)} className="bg-gray-200 dark:bg-zinc-800">
                                    <ButtonText className="text-black dark:text-gray-200">Cancel</ButtonText>
                                </Button>
                            </Box>
                        </View>
                    </Modal>

                    {/* Payment method */}
                    <Box className="bg-white dark:bg-zinc-900 p-4 rounded-md">
                        <Heading className="text-md mb-2 dark:text-gray-100">2. Payment Method</Heading>
                        <RadioGroup value={paymentMethod} onChange={setPaymentMethod}>
                            <VStack className="gap-2">
                                <Radio value="paystack">
                                    <RadioIndicator className="mr-2"><RadioIcon as={CircleIcon} /></RadioIndicator>
                                    <VStack className="gap-0">
                                        <RadioLabel className="font-semibold dark:text-gray-100">💳 Card / Bank / USSD</RadioLabel>
                                        <Text className="text-xs text-gray-500 dark:text-gray-400">Secure online payment via Paystack</Text>
                                    </VStack>
                                </Radio>

                                <Radio value="mobile_money">
                                    <RadioIndicator className="mr-2"><RadioIcon as={CircleIcon} /></RadioIndicator>
                                    <VStack className="gap-0">
                                        <RadioLabel className="font-semibold dark:text-gray-100">📱 Mobile Money</RadioLabel>
                                        <Text className="text-xs text-gray-500 dark:text-gray-400">MTN MoMo, Vodafone Cash, AirtelTigo</Text>
                                    </VStack>
                                </Radio>

                                {paymentMethod === 'mobile_money' && (
                                    <Box className="ml-8 p-3 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700">
                                        <VStack className="gap-2">
                                            <Text className="text-xs font-medium text-gray-700 dark:text-gray-300">Mobile Network</Text>
                                            <RadioGroup value={momoNetwork} onChange={setMomoNetwork}>
                                                <VStack className="gap-2">
                                                    {[
                                                        { val: 'mtn', label: 'MTN MoMo' },
                                                        { val: 'vod', label: 'Vodafone Cash' },
                                                        { val: 'tgo', label: 'AirtelTigo' },
                                                    ].map(n => (
                                                        <Radio key={n.val} value={n.val}>
                                                            <RadioIndicator className="mr-2"><RadioIcon as={CircleIcon} /></RadioIndicator>
                                                            <RadioLabel className="text-sm dark:text-gray-200">{n.label}</RadioLabel>
                                                        </Radio>
                                                    ))}
                                                </VStack>
                                            </RadioGroup>
                                            <Text className="text-xs font-medium text-gray-700 dark:text-gray-300 mt-1">Mobile Number</Text>
                                            <Input className="dark:border-zinc-600 dark:bg-zinc-700">
                                                <InputField
                                                    value={momoPhone}
                                                    onChangeText={setMomoPhone}
                                                    placeholder="e.g. 0241234567"
                                                    keyboardType="phone-pad"
                                                    className="dark:text-gray-100"
                                                    placeholderTextColor={tc.muted}
                                                />
                                            </Input>
                                        </VStack>
                                    </Box>
                                )}

                                <Radio value="cash">
                                    <RadioIndicator className="mr-2"><RadioIcon as={CircleIcon} /></RadioIndicator>
                                    <VStack className="gap-0">
                                        <RadioLabel className="font-semibold dark:text-gray-100">🚚 Cash on Delivery</RadioLabel>
                                        <Text className="text-xs text-gray-500 dark:text-gray-400">Pay when your order arrives</Text>
                                    </VStack>
                                </Radio>
                            </VStack>
                        </RadioGroup>
                    </Box>

                    {/* Order summary */}
                    <Box className="bg-white dark:bg-zinc-900 p-4 rounded-md">
                        <Heading className="text-md mb-2 dark:text-gray-100">3. Order Summary</Heading>

                        <VStack className="gap-2 mb-3">
                            {items.map((item) => (
                                <HStack key={item.productId} className="gap-3 pb-2 border-b border-gray-200 dark:border-zinc-700">
                                    <Image
                                        source={{ uri: item.product?.images[0] }}
                                        alt={item.product?.name}
                                        className="w-16 h-16 rounded-md"
                                        resizeMode="cover"
                                    />
                                    <VStack className="flex-1 gap-1">
                                        <Text className="text-sm font-medium dark:text-gray-100" numberOfLines={2}>
                                            {item.product?.name}
                                        </Text>
                                        <HStack className="justify-between items-center">
                                            <Text className="text-xs text-gray-600 dark:text-gray-400">Qty: {item.quantity}</Text>
                                            <Text className="text-sm font-semibold dark:text-yellow-400">
                                                {formatCurrency((item.product?.price || 0) * item.quantity)}
                                            </Text>
                                        </HStack>
                                    </VStack>
                                </HStack>
                            ))}
                        </VStack>

                        <VStack className="gap-1">
                            <HStack className="justify-between">
                                <Text className="dark:text-gray-300">Items:</Text>
                                <Text className="dark:text-gray-200">{formatCurrency(totalAmount)}</Text>
                            </HStack>
                            <HStack className="justify-between">
                                <Text className="dark:text-gray-300">Shipping:</Text>
                                <Text className="dark:text-gray-200">{formatCurrency(shippingFee)}</Text>
                            </HStack>
                            <Divider className="my-2 dark:bg-zinc-700" />
                            <HStack className="justify-between">
                                <Heading className="text-md text-red-600 dark:text-yellow-400">Order Total:</Heading>
                                <Heading className="text-md text-red-600 dark:text-yellow-400">{formatCurrency(orderTotal)}</Heading>
                            </HStack>
                        </VStack>

                        {isSpecialOrder ? (
                            <Box className="mt-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-md px-3 py-2" style={{ gap: 3 }}>
                                <Text className="text-xs text-purple-800 dark:text-purple-300">⏱ Estimated delivery: <Text className="font-semibold dark:text-purple-200">30–90 days</Text> for pre-order items.</Text>
                                <Text className="text-xs text-purple-600 dark:text-purple-400">✈ Overseas shipping cost is already included in the product price.</Text>
                            </Box>
                        ) : (
                            <Box className="mt-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-md px-3 py-2">
                                <Text className="text-xs text-amber-800 dark:text-amber-300">🚚 Estimated delivery: <Text className="font-semibold dark:text-amber-200">1–5 business days</Text> after order confirmation.</Text>
                            </Box>
                        )}
                    </Box>

                    <Box className="bg-white dark:bg-zinc-900 p-4 rounded-md">
                        <Button
                            className="mt-4 bg-yellow-400"
                            onPress={handlePlaceOrder}
                            isDisabled={loading}
                        >
                            {loading ? (
                                <ButtonText className="text-black">Processing...</ButtonText>
                            ) : (
                                <ButtonText className="text-black font-bold">Place Your Order</ButtonText>
                            )}
                        </Button>
                    </Box>

                </VStack>
            </ScrollView>
        </Box>
    );
}
