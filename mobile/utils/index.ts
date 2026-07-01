import { Platform } from "react-native"
import { Alert } from "react-native"

export const showAlert = (msg: string) => {
    if (Platform.OS === 'web') window.alert(msg)
    else Alert.alert(msg)
}

export const formatCurrency = (amount: number) => {
    if (typeof Intl !== 'undefined' && typeof Intl.NumberFormat === 'function') {
        try {
            return new Intl.NumberFormat('en-GH', {
                style: 'currency',
                currency: 'GHS',
                currencyDisplay: 'symbol',
                minimumFractionDigits: 2,
            }).format(amount);
        } catch {
            // fall through to manual formatting
        }
    }
    return `GH₵${amount.toFixed(2)}`;
}

// Handles Firestore Timestamp objects, ISO strings, and plain Date objects
export const parseDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (typeof val.seconds === 'number') return new Date(val.seconds * 1000);
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
}

export const formatDate = (val: any, opts?: Intl.DateTimeFormatOptions): string => {
    const d = parseDate(val);
    if (!d) return '—';
    return d.toLocaleDateString('en-GH', opts ?? { day: 'numeric', month: 'short', year: 'numeric' });
}

// Shipping fee: price-based tiers + weight override. Use max (most appropriate).
export const calculateShipping = (cartTotal: number, weightKg = 0): number => {
    let priceFee: number;
    if (cartTotal >= 2000) priceFee = 50;
    else if (cartTotal >= 1000) priceFee = 30;
    else if (cartTotal >= 500) priceFee = 25;
    else if (cartTotal >= 300) priceFee = 22;
    else if (cartTotal >= 200) priceFee = 20;
    else if (cartTotal >= 50) priceFee = 15;
    else priceFee = 10;

    if (weightKg > 50) return Math.max(priceFee, 100);
    if (weightKg > 20) return Math.max(priceFee, 50);
    if (weightKg > 10) return Math.max(priceFee, 40);
    return priceFee;
}
