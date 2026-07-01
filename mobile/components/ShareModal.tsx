import React, { useState } from 'react';
import { Modal, Pressable, Share, Platform, Linking, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface ShareModalProps {
    isOpen: boolean;
    onClose: () => void;
    productUrl: string;
    productName: string;
    productPrice?: string;
}

const WHATSAPP_NUMBER = '233246880607';

const openUrl = (url: string) => {
    if (Platform.OS === 'web') {
        window.open(url, '_blank');
    } else {
        Linking.openURL(url);
    }
};

export const ShareModal = ({ isOpen, onClose, productUrl, productName, productPrice }: ShareModalProps) => {
    const [copied, setCopied] = useState(false);

    const shareText = productPrice
        ? `Check out ${productName} for ${productPrice} on DWENS Shop! ${productUrl}`
        : `Check out ${productName} on DWENS Shop! ${productUrl}`;

    const handleWhatsApp = () => {
        openUrl(`https://wa.me/?text=${encodeURIComponent(shareText)}`);
        onClose();
    };

    const handleTwitter = () => {
        openUrl(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`);
        onClose();
    };

    const handleFacebook = () => {
        openUrl(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`);
        onClose();
    };

    const handleTelegram = () => {
        openUrl(`https://t.me/share/url?url=${encodeURIComponent(productUrl)}&text=${encodeURIComponent(shareText)}`);
        onClose();
    };

    const handleCopyLink = async () => {
        if (Platform.OS === 'web') {
            await navigator.clipboard.writeText(productUrl);
        } else {
            const Clipboard = require('expo-clipboard');
            await Clipboard.setStringAsync(productUrl);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleNativeShare = async () => {
        try {
            await Share.share({ message: shareText, url: productUrl, title: productName });
        } catch {}
        onClose();
    };

    if (!isOpen) return null;

    return (
        <Modal visible={isOpen} animationType="slide" transparent onRequestClose={onClose}>
            <Pressable style={styles.backdrop} onPress={onClose}>
                <View style={styles.sheet}>
                    <View style={styles.handle} />
                    <View style={styles.header}>
                        <Text style={styles.title}>Share Product</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Text style={styles.closeX}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.productName} numberOfLines={2}>{productName}</Text>

                    <View style={styles.iconRow}>
                        <TouchableOpacity style={styles.iconBtn} onPress={handleWhatsApp}>
                            <View style={[styles.iconCircle, { backgroundColor: '#25D366' }]}>
                                <Text style={styles.iconText}>💬</Text>
                            </View>
                            <Text style={styles.iconLabel}>WhatsApp</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.iconBtn} onPress={handleTwitter}>
                            <View style={[styles.iconCircle, { backgroundColor: '#000' }]}>
                                <Text style={[styles.iconText, { fontWeight: '900', fontSize: 18 }]}>𝕏</Text>
                            </View>
                            <Text style={styles.iconLabel}>X / Twitter</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.iconBtn} onPress={handleFacebook}>
                            <View style={[styles.iconCircle, { backgroundColor: '#1877F2' }]}>
                                <Text style={[styles.iconText, { fontWeight: '900', fontSize: 24 }]}>f</Text>
                            </View>
                            <Text style={styles.iconLabel}>Facebook</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.iconBtn} onPress={handleTelegram}>
                            <View style={[styles.iconCircle, { backgroundColor: '#229ED9' }]}>
                                <Text style={styles.iconText}>✈️</Text>
                            </View>
                            <Text style={styles.iconLabel}>Telegram</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.row} onPress={handleCopyLink}>
                        <Text style={styles.rowIcon}>{copied ? '✅' : '🔗'}</Text>
                        <Text style={[styles.rowText, copied && { color: '#16a34a' }]}>
                            {copied ? 'Link Copied!' : 'Copy Link'}
                        </Text>
                    </TouchableOpacity>

                    {Platform.OS !== 'web' && (
                        <TouchableOpacity style={styles.row} onPress={handleNativeShare}>
                            <Text style={styles.rowIcon}>⬆️</Text>
                            <Text style={styles.rowText}>More Options</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        style={[styles.row, styles.contactRow]}
                        onPress={() => {
                            openUrl(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi, I need help with a product on DWENS Shop')}`);
                            onClose();
                        }}
                    >
                        <Text style={styles.rowIcon}>📞</Text>
                        <Text style={[styles.rowText, { color: '#25D366' }]}>Contact Support on WhatsApp</Text>
                    </TouchableOpacity>
                </View>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 20, paddingBottom: 40, paddingTop: 12 },
    handle: { width: 40, height: 4, backgroundColor: '#d1d5db', borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    title: { fontSize: 17, fontWeight: '700', color: '#111' },
    closeBtn: { padding: 6 },
    closeX: { fontSize: 16, color: '#6b7280' },
    productName: { fontSize: 13, color: '#6b7280', marginBottom: 20 },
    iconRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
    iconBtn: { alignItems: 'center', gap: 6 },
    iconCircle: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
    iconText: { fontSize: 22, color: '#fff' },
    iconLabel: { fontSize: 11, color: '#374151', fontWeight: '500' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
    contactRow: { marginTop: 4 },
    rowIcon: { fontSize: 20, width: 28, textAlign: 'center' },
    rowText: { fontSize: 15, color: '#111827', fontWeight: '500' },
});
