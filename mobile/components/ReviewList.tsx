import React, { useState } from 'react';
import { TouchableOpacity, Alert } from 'react-native';
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Star, User, Flag } from 'lucide-react-native';
import { Review } from '../types';

interface ReviewListProps {
    reviews: Review[];
    currentUserId?: string;
    onReport?: (reviewId: string) => Promise<void>;
}

const ReviewItem = ({
    review,
    currentUserId,
    onReport,
}: {
    review: Review;
    currentUserId?: string;
    onReport?: (reviewId: string) => Promise<void>;
}) => {
    const [reported, setReported] = useState(false);
    const canReport = !!onReport && !!currentUserId && review.userId !== currentUserId;

    const parseDate = (ts: any): Date | null => {
        if (!ts) return null;
        if (ts.toDate) return ts.toDate();
        if (ts.seconds) return new Date(ts.seconds * 1000);
        const d = new Date(ts);
        return isNaN(d.getTime()) ? null : d;
    };

    const handleReport = () => {
        Alert.alert(
            'Report Review',
            'Flag this review as inappropriate?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Report',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await onReport!(review.id);
                            setReported(true);
                        } catch {
                            Alert.alert('Error', 'Could not submit report. Please try again.');
                        }
                    },
                },
            ]
        );
    };

    return (
        <Box className="bg-gray-50 dark:bg-zinc-900 p-4 rounded-lg mb-3">
            <HStack className="justify-between items-start mb-2">
                <HStack className="items-center gap-2">
                    <Box className="bg-gray-200 dark:bg-zinc-700 p-2 rounded-full">
                        <Icon as={User} size="sm" className="text-gray-500 dark:text-gray-400" />
                    </Box>
                    <Text className="font-bold text-gray-800 dark:text-gray-100">{review.userName}</Text>
                </HStack>
                <HStack className="items-center gap-2">
                    <Text className="text-xs text-gray-500 dark:text-gray-400">
                        {parseDate(review.createdAt)?.toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' }) ?? ''}
                    </Text>
                    {canReport && !reported && (
                        <TouchableOpacity onPress={handleReport} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Icon as={Flag} size="xs" style={{ color: '#9ca3af' }} />
                        </TouchableOpacity>
                    )}
                    {reported && (
                        <Text style={{ fontSize: 10, color: '#9ca3af' }}>Reported</Text>
                    )}
                </HStack>
            </HStack>

            <HStack className="mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Icon
                        key={star}
                        as={Star}
                        size="xs"
                        className={`${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                    />
                ))}
            </HStack>

            <Text className="text-gray-700 dark:text-gray-300">{review.comment}</Text>
        </Box>
    );
};

export const ReviewList = ({ reviews, currentUserId, onReport }: ReviewListProps) => {
    if (!reviews || reviews.length === 0) {
        return (
            <Box className="py-4">
                <Text className="text-gray-500 dark:text-gray-400 text-center italic">No reviews yet. Be the first to review!</Text>
            </Box>
        );
    }

    return (
        <VStack className="gap-2">
            {reviews.map((review) => (
                <ReviewItem
                    key={review.id}
                    review={review}
                    currentUserId={currentUserId}
                    onReport={onReport}
                />
            ))}
        </VStack>
    );
};
