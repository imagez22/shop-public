// Type declaration for @paystack/inline-js (no official @types package exists)
declare module '@paystack/inline-js' {
    interface TransactionOptions {
        key: string;
        accessCode?: string;
        email?: string;
        amount?: number;
        currency?: string;
        ref?: string;
        reference?: string;
        onSuccess?: (transaction: { reference: string; status: string }) => void;
        onCancel?: () => void;
        onLoad?: (response: unknown) => void;
        onError?: (error: unknown) => void;
    }

    class PaystackPop {
        newTransaction(options: TransactionOptions): void;
        cancelTransaction(): void;
    }

    export default PaystackPop;
}
