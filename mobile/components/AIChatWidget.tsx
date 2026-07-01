import React, { useState, useRef, useEffect } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, ScrollView,
    StyleSheet, Platform, KeyboardAvoidingView, ActivityIndicator,
    Linking, Animated
} from 'react-native';
import { useThemeColors } from '../context/ThemeContext';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

const WHATSAPP_NUMBER = '233246880607';
const FUNCTIONS_URL = 'https://us-central1-shop-5048b.cloudfunctions.net/aiChat';

const QUICK_REPLIES = [
    'What products do you have?',
    'How does pre-order work?',
    'How can I track my order?',
    'What are your payment options?',
];

const openWhatsApp = () => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi, I need help with DWENS Shop')}`;
    if (Platform.OS === 'web') {
        window.open(url, '_blank');
    } else {
        Linking.openURL(url);
    }
};

export const AIChatWidget = () => {
    const tc = useThemeColors();
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: 'Hi! I\'m the DWENS Shop assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<ScrollView>(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: open ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [open]);

    const sendMessage = async (text?: string) => {
        const content = (text || input).trim();
        if (!content || loading) return;

        const userMsg: Message = { role: 'user', content };
        const updated = [...messages, userMsg];
        setMessages(updated);
        setInput('');
        setLoading(true);

        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

        try {
            const res = await fetch(FUNCTIONS_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: updated.slice(-10) }),
            });
            const data = await res.json();
            setMessages(prev => [...prev, { role: 'assistant', content: data.response || 'Sorry, I could not get a response. Please try again or contact us on WhatsApp.' }]);
        } catch {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'I\'m having trouble connecting right now. Please contact us directly on WhatsApp for immediate help!'
            }]);
        } finally {
            setLoading(false);
            setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
        }
    };

    return (
        <View style={styles.container} pointerEvents="box-none">
            {open && (
                <Animated.View style={[styles.chatWindow, { opacity: fadeAnim, backgroundColor: tc.card, borderColor: tc.border }]}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>AI</Text>
                            </View>
                            <View>
                                <Text style={styles.headerTitle}>DWENS Assistant</Text>
                                <Text style={styles.headerSub}>● Online</Text>
                            </View>
                        </View>
                        <View style={styles.headerActions}>
                            <TouchableOpacity onPress={openWhatsApp} style={styles.waBtn}>
                                <Text style={styles.waBtnText}>💬 WhatsApp</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setOpen(false)} style={styles.closeBtn}>
                                <Text style={styles.closeBtnText}>✕</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Messages */}
                    <ScrollView
                        ref={scrollRef}
                        style={[styles.messages, { backgroundColor: tc.imageBg }]}
                        contentContainerStyle={styles.messagesContent}
                        showsVerticalScrollIndicator={false}
                        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
                    >
                        {messages.map((msg, i) => (
                            <View key={i} style={[
                                styles.bubble,
                                msg.role === 'user'
                                    ? styles.userBubble
                                    : [styles.aiBubble, { backgroundColor: tc.card, borderColor: tc.border }],
                            ]}>
                                <Text style={[
                                    styles.bubbleText,
                                    msg.role === 'user' ? styles.userText : { color: tc.text },
                                ]}>
                                    {msg.content}
                                </Text>
                            </View>
                        ))}
                        {loading && (
                            <View style={[styles.bubble, styles.aiBubble, { backgroundColor: tc.card, borderColor: tc.border }]}>
                                <ActivityIndicator size="small" color="#6b7280" />
                            </View>
                        )}
                    </ScrollView>

                    {/* Quick replies */}
                    {messages.length <= 1 && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.quickScroll, { backgroundColor: tc.imageBg }]}>
                            {QUICK_REPLIES.map((q, i) => (
                                <TouchableOpacity key={i} style={[styles.quickChip, { backgroundColor: tc.input }]} onPress={() => sendMessage(q)}>
                                    <Text style={[styles.quickChipText, { color: tc.accent }]}>{q}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}

                    {/* Input */}
                    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                        <View style={[styles.inputRow, { backgroundColor: tc.card, borderTopColor: tc.border }]}>
                            <TextInput
                                style={[styles.input, { backgroundColor: tc.input, color: tc.text }]}
                                value={input}
                                onChangeText={setInput}
                                placeholder="Ask anything..."
                                placeholderTextColor={tc.muted}
                                onSubmitEditing={() => sendMessage()}
                                returnKeyType="send"
                                multiline={false}
                            />
                            <TouchableOpacity
                                style={(!input.trim() || loading) ? [styles.sendBtn, styles.sendBtnDisabled] : styles.sendBtn}
                                onPress={() => sendMessage()}
                                disabled={!input.trim() || loading}
                            >
                                <Text style={styles.sendBtnText}>➤</Text>
                            </TouchableOpacity>
                        </View>
                    </KeyboardAvoidingView>
                </Animated.View>
            )}

            {/* FAB */}
            <TouchableOpacity style={styles.fab} onPress={() => setOpen(o => !o)} activeOpacity={0.85}>
                <Text style={styles.fabText}>{open ? '✕' : '🤖'}</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 90,
        right: 16,
        alignItems: 'flex-end',
        zIndex: 999,
    },
    chatWindow: {
        width: 320,
        height: 440,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 12,
        overflow: 'hidden',
        borderWidth: 1,
    },
    header: {
        backgroundColor: '#1a1a2e',
        paddingHorizontal: 14,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f59e0b', justifyContent: 'center', alignItems: 'center' },
    avatarText: { color: '#fff', fontWeight: '800', fontSize: 12 },
    headerTitle: { color: '#fff', fontWeight: '700', fontSize: 14 },
    headerSub: { color: '#86efac', fontSize: 10 },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    waBtn: { backgroundColor: '#25D366', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 },
    waBtnText: { color: '#fff', fontSize: 10, fontWeight: '600' },
    closeBtn: { padding: 4 },
    closeBtnText: { color: '#9ca3af', fontSize: 16 },
    messages: { flex: 1 },
    messagesContent: { padding: 12, gap: 8 },
    bubble: { maxWidth: '80%', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
    aiBubble: { alignSelf: 'flex-start', borderWidth: 1 },
    userBubble: { backgroundColor: '#1a1a2e', alignSelf: 'flex-end' },
    bubbleText: { fontSize: 13, lineHeight: 18 },
    userText: { color: '#fff' },
    quickScroll: { paddingHorizontal: 12, paddingVertical: 8 },
    quickChip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
    quickChipText: { fontSize: 11, fontWeight: '600' },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderTopWidth: 1,
        gap: 8,
    },
    input: {
        flex: 1,
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 8,
        fontSize: 13,
    },
    sendBtn: { backgroundColor: '#1a1a2e', borderRadius: 20, width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
    sendBtnDisabled: { backgroundColor: '#d1d5db' },
    sendBtnText: { color: '#fff', fontSize: 14 },
    fab: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: '#1a1a2e',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 8,
    },
    fabText: { fontSize: 22 },
});
