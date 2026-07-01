import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

export type PaystackPaymentResult = {
    success: boolean;
    cancelled: boolean;
    reference?: string | null;
    status?: string;
};

export type OpenPaystackPaymentOptions = {
    authorizationUrl?: string;
    callbackUrl?: string;
    reference?: string;
    accessCode?: string;
    publicKey?: string;
};

export async function openPaystackPayment({
    authorizationUrl,
    callbackUrl,
    reference,
}: OpenPaystackPaymentOptions): Promise<PaystackPaymentResult> {
    if (!authorizationUrl) {
        return { success: false, cancelled: true, reference };
    }

    const result = await WebBrowser.openAuthSessionAsync(authorizationUrl, callbackUrl ?? undefined);

    if (result.type === 'success') {
        let finalReference = reference;
        let finalStatus = 'success';

        try {
            const urlObj = new URL(result.url);
            finalReference =
                urlObj.searchParams.get('reference') ||
                urlObj.searchParams.get('trxref') ||
                reference;
            finalStatus = urlObj.searchParams.get('status') || 'success';
        } catch {
            // URL parsing failed, keep defaults
        }

        const succeeded = finalStatus !== 'failed' && finalStatus !== 'cancelled';
        return {
            success: succeeded,
            cancelled: !succeeded,
            reference: finalReference,
            status: finalStatus,
        };
    }

    return {
        success: false,
        cancelled: true,
        reference,
        status: 'cancelled',
    };
}

export function getPaystackCallbackUrl(path = 'paystack/callback') {
    return Linking.createURL(path);
}
