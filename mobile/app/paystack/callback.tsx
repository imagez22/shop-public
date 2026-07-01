import { useEffect } from 'react';
import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function PaystackCallback() {
    const router = useRouter();
    const params = useLocalSearchParams<{ reference?: string; trxref?: string; status?: string }>();

    useEffect(() => {
        const reference = typeof params.reference === 'string'
            ? params.reference
            : typeof params.trxref === 'string'
                ? params.trxref
                : '';
        const status = typeof params.status === 'string' ? params.status : '';

        if (typeof window !== 'undefined' && window.opener && reference) {
            window.opener.postMessage(
                {
                    type: status === 'failed' || status === 'cancelled' ? 'paystack-payment:cancelled' : 'paystack-payment:success',
                    reference,
                    status,
                },
                window.location.origin
            );
            window.close();
            return;
        }

        const timeout = setTimeout(() => {
            router.replace('/checkout');
        }, 1500);

        return () => clearTimeout(timeout);
    }, [params.reference, params.trxref, params.status, router]);

    return (
        <Box className="flex-1 items-center justify-center bg-white p-4">
            <Heading className="text-xl mb-2">Payment Completed</Heading>
            <Text className="text-center text-base text-gray-700">
                Your Paystack payment has returned to the app. You can now continue the checkout process.
            </Text>
        </Box>
    );
}
