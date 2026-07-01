import React, { useEffect, useState, useMemo } from 'react';
import { FlatList, View, StyleSheet } from 'react-native';
import { useResponsive } from '../../hooks/use-responsive';
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { HStack } from "@/components/ui/hstack";
import { Heading } from "@/components/ui/heading";
import { Button, ButtonText } from "@/components/ui/button";
import { useLocalSearchParams } from 'expo-router';
import { Header, ProductCard, ProductSkeletonGrid } from '../../components';
import { FilterModal } from '../../components/FilterModal';
import { Filter, SearchX } from 'lucide-react-native';
import { Icon } from "@/components/ui/icon";
import { productAPI } from '../../services/api';
import { Product, ProductFilter } from '../../types';
import { useThemeColors } from '../../context/ThemeContext';

export default function SearchScreen() {
    const { q, categoryId, subCategoryId, brand } = useLocalSearchParams();
    const { columns } = useResponsive();
    const tc = useThemeColors();
    const cardWidth = `${(100 / columns).toFixed(2)}%` as any;
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortOrder, setSortOrder] = useState<ProductFilter['sortOrder']>();
    const [isDeal, setIsDeal] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filterParams, setFilterParams] = useState({
        priceRange: 'all',
        rating: 'all',
        inStock: false,
        categoryId: (categoryId as string) || '',
        subCategoryId: (subCategoryId as string) || '',
        brand: (brand as string) || ''
    });

    useEffect(() => {
        setFilterParams(prev => ({
            ...prev,
            categoryId: (categoryId as string) || prev.categoryId,
            subCategoryId: (subCategoryId as string) || prev.subCategoryId,
            brand: (brand as string) || prev.brand
        }));
    }, [categoryId, subCategoryId, brand]);

    useEffect(() => {
        let cancelled = false;
        const run = async () => {
            setLoading(true);
            try {
                const filter: ProductFilter = {};
                if (filterParams.categoryId) filter.categoryId = filterParams.categoryId;
                if (filterParams.subCategoryId) filter.subCategoryId = filterParams.subCategoryId;
                if (filterParams.brand) filter.brand = filterParams.brand;
                if (q) filter.query = (q as string);
                if (sortOrder) filter.sortOrder = sortOrder;
                if (isDeal) filter.isDeal = true;
                if (filterParams.priceRange !== 'all') {
                    const [min, max] = filterParams.priceRange.split('-');
                    filter.minPrice = Number(min);
                    filter.maxPrice = max ? Number(max) : 100000;
                }
                if (filterParams.rating !== 'all') filter.minRating = Number(filterParams.rating);
                const res = await productAPI.getByFilter(filter);
                if (!cancelled) {
                    let data = res.data;
                    if (filterParams.inStock) data = data.filter(p => p.inStock);
                    setProducts(data);
                }
            } catch (error) {
                console.error('Error searching products:', error);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        const delay = (q as string)?.trim() ? 300 : 0;
        const timer = setTimeout(run, delay);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [q, sortOrder, isDeal, filterParams]);

    const pageTitle = q
        ? `Results for "${q}"`
        : filterParams.brand
            ? `${filterParams.brand} Products`
            : filterParams.subCategoryId ? 'Subcategory Results'
            : filterParams.categoryId ? 'Category Results'
            : 'All Products';

    const ListHeader = useMemo(() => (
        <Box className="p-4 pb-2 dark:bg-zinc-950">
            <Heading className="text-xl mb-4 dark:text-gray-100">{pageTitle}</Heading>
            <HStack className="mb-4 gap-2">
                <Button
                    size="sm"
                    variant="outline"
                    action="primary"
                    onPress={() => setIsFilterOpen(true)}
                    className="mr-2"
                >
                    <Icon as={Filter} className="text-black mr-2" />
                    <ButtonText className="text-black">Filters</ButtonText>
                </Button>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={[
                        { label: 'Lowest Price', value: 'price_asc' as const },
                        { label: 'Highest Rating', value: 'rating_desc' as const },
                        { label: 'Newest', value: 'newest' as const },
                    ]}
                    keyExtractor={item => item.value}
                    renderItem={({ item }) => (
                        <Button
                            size="sm"
                            variant={sortOrder === item.value ? 'solid' : 'outline'}
                            action="primary"
                            onPress={() => setSortOrder(sortOrder === item.value ? undefined : item.value)}
                            className="mr-2"
                        >
                            <ButtonText>{item.label}</ButtonText>
                        </Button>
                    )}
                />
            </HStack>
            <FilterModal
                isOpen={isFilterOpen}
                onClose={() => setIsFilterOpen(false)}
                onApply={setFilterParams}
                currentFilters={filterParams}
            />
        </Box>
    // eslint-disable-next-line react-hooks/exhaustive-deps
    ), [pageTitle, sortOrder, isFilterOpen, filterParams]);

    if (loading) {
        return (
            <Box className="flex-1 bg-gray-100 dark:bg-zinc-950">
                <Header />
                <ProductSkeletonGrid count={columns * 3} />
            </Box>
        );
    }

    if (products.length === 0) {
        return (
            <Box className="flex-1 bg-gray-100 dark:bg-zinc-950">
                <Header />
                {ListHeader}
                <Box className="flex-1 justify-center items-center py-16">
                    <Icon as={SearchX} size="xl" style={{ color: '#d1d5db', marginBottom: 16 }} />
                    <Text className="text-gray-700 dark:text-gray-200" style={{ fontSize: 17, fontWeight: '700', marginBottom: 6 }}>
                        No results found
                    </Text>
                    <Text className="text-gray-400 dark:text-gray-500" style={{ fontSize: 13, textAlign: 'center', maxWidth: 260, lineHeight: 20 }}>
                        {q
                            ? `We couldn't find anything for "${q}". Try different keywords or remove filters.`
                            : 'Try searching by product name, brand, or category.'}
                    </Text>
                </Box>
            </Box>
        );
    }

    return (
        <Box className="flex-1 bg-gray-100">
            <Header />
            <FlatList
                key={String(columns)}
                data={products}
                numColumns={columns}
                keyExtractor={item => item.id}
                ListHeaderComponent={ListHeader}
                renderItem={({ item }) => (
                    <View style={{ flex: 1, maxWidth: cardWidth, padding: 4 }}>
                        <ProductCard product={item} />
                    </View>
                )}
                columnWrapperStyle={columns > 1 ? styles.row : undefined}
                contentContainerStyle={[styles.content, { backgroundColor: tc.bg }]}
            />
        </Box>
    );
}

const styles = StyleSheet.create({
    row: { paddingHorizontal: 12 },
    content: { paddingBottom: 24 },
});
