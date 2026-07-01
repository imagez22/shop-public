import { useWindowDimensions } from 'react-native';

export const BP = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;

export function useResponsive() {
    const { width, height } = useWindowDimensions();
    return {
        width,
        height,
        isMobile:  width < BP.md,
        isTablet:  width >= BP.md && width < BP.lg,
        isDesktop: width >= BP.lg,
        // Number of columns for product grid
        columns:
            width >= BP.xl ? 5 :
            width >= BP.lg ? 4 :
            width >= BP.md ? 3 : 2,
    };
}
