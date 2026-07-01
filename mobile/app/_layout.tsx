import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import '@/global.css'
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, CartProvider, WishlistProvider, ThemeProvider, useTheme } from "../context";
import { OfflineBanner } from "../components/OfflineBanner";
import { ErrorBoundary } from "../components/ErrorBoundary";

function ThemedApp() {
    const { theme } = useTheme();
    return (
        <GluestackUIProvider mode={theme}>
            <AuthProvider>
                <CartProvider>
                    <WishlistProvider>
                        <OfflineBanner />
                        <Stack screenOptions={{ headerShown: false }}>
                            <Stack.Screen name="(tabs)" />
                            <Stack.Screen name="checkout" />
                            <Stack.Screen name="paystack/callback" />
                            <Stack.Screen name="orders/index" options={{ headerShown: true, title: "Orders" }} />
                            <Stack.Screen name="orders/[id]" options={{ headerShown: true, title: "Order" }} />
                            <Stack.Screen name="(auth)/login" options={{ headerShown: true, title: "Login" }} />
                            <Stack.Screen name="(auth)/register" options={{ headerShown: true, title: "Register" }} />
                            <Stack.Screen name="(auth)/forgot-password" options={{ headerShown: true, title: "Reset Password" }} />
                            <Stack.Screen name="wishlist" options={{ headerShown: false }} />
                            <Stack.Screen name="addresses" options={{ headerShown: false }} />
                            <Stack.Screen name="hire-purchase/index" options={{ headerShown: false }} />
                        </Stack>
                    </WishlistProvider>
                </CartProvider>
            </AuthProvider>
        </GluestackUIProvider>
    );
}

export default function RootLayout() {
    return (
        <ErrorBoundary>
            <SafeAreaProvider>
                <ThemeProvider>
                    <ThemedApp />
                </ThemeProvider>
            </SafeAreaProvider>
        </ErrorBoundary>
    );
}
