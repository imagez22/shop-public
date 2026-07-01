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
    accessCode,
    publicKey,
    reference,
    authorizationUrl,
}: OpenPaystackPaymentOptions): Promise<PaystackPaymentResult> {
    // Static renderer runs in Node — bail out immediately
    if (typeof window === 'undefined') {
        return { success: false, cancelled: true, reference, status: 'cancelled' };
    }

    if (!accessCode || !publicKey) {
        if (authorizationUrl) {
            window.location.assign(authorizationUrl);
        }
        return { success: false, cancelled: true, reference, status: 'cancelled' };
    }

    // Lazy import so @paystack/inline-js never executes during SSR/static build
    const { default: PaystackPop } = await import('@paystack/inline-js');

    return new Promise((resolve) => {
        const popup = new PaystackPop();
        popup.newTransaction({
            key: publicKey,
            accessCode,
            onSuccess: (transaction: { reference: string }) => {
                resolve({
                    success: true,
                    cancelled: false,
                    reference: transaction.reference ?? reference,
                    status: 'success',
                });
            },
            onCancel: () => {
                resolve({
                    success: false,
                    cancelled: true,
                    reference,
                    status: 'cancelled',
                });
            },
        });
    });
}

export function getPaystackCallbackUrl(_path = 'paystack/callback') {
    return undefined;
}
