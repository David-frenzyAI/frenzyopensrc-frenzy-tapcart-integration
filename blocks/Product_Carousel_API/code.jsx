import * as React from 'react';

import {
    cva,
    ScrollArea,
    cn,
    Favorite,
    Badge,
    Carousel,
    CarouselContent,
    CarouselDots,
    CarouselItem,
    Button,
    Text,
    Price,
    Image,
    getColor, 
    Skeleton,
    getPaddingStyle,
    getBackgroundAndPaddingStyle,
    AspectRatio,
    getTextStyle,
    stringRatioToInt,
    useProducts,
    Tap,
    getIdFromGid,
    isFavoriteIntegrationEnabled,
    getBadgesForProductFn
} from '@tapcart/mobile-components';

// #region =-=-=-= STYLES =-=-=-=
const productCardBadgeVariants = cva('absolute truncate pointer-events-none', {
    variants: {
        horizontalPosition: {
            start: 'left-0',
            end: 'right-0',
            center: ''
        },
        verticalPosition: {
            top: 'top-0 mt-2',
            bottom: 'bottom-0 mb-2',
            below: ''
        },
        imageSwipeEnabled: {
            true: '',
            false: ''
        }
    },
    compoundVariants: [
        {
            verticalPosition: 'bottom',
            imageSwipeEnabled: true,
            class: 'bottom-[18px]'
        }
    ]
});

const productCardFavoriteVariants = cva('absolute ', {
    variants: {
        iconPosition: {
            'top-left': 'top-0 left-2 mt-2',
            'top-right': 'top-0 right-2 mt-2',
            'bottom-left': 'bottom-0 left-2 mb-2',
            'bottom-right': 'bottom-0 right-2 mb-2',
            'below-image-on-right': ''
        },
        badgeHorizontalPosition: {
            start: '',
            end: '',
            center: ''
        },
        badgeVerticalPosition: {
            top: '',
            bottom: '',
            below: ''
        },
        isSoldOut: {
            true: '',
            false: ''
        },
        showSoldOutBadge: {
            true: '',
            false: ''
        },
        imageSwipeEnabled: {
            true: '',
            false: ''
        }
    },
    compoundVariants: [
        {
            iconPosition: 'top-left',
            badgeHorizontalPosition: ['start', 'center'],
            badgeVerticalPosition: 'top',
            showSoldOutBadge: false,
            class: 'top-10'
        },
        {
            iconPosition: 'top-right',
            badgeHorizontalPosition: ['end', 'center'],
            badgeVerticalPosition: 'top',
            class: 'top-10'
        },
        {
            iconPosition: 'bottom-left',
            badgeHorizontalPosition: ['start', 'center'],
            badgeVerticalPosition: 'bottom',
            class: 'bottom-10'
        },
        {
            iconPosition: 'bottom-right',
            badgeHorizontalPosition: ['end', 'center'],
            badgeVerticalPosition: 'bottom',
            class: 'bottom-10'
        },
        {
            iconPosition: 'bottom-left',
            showSoldOutBadge: true,
            class: 'bottom-10'
        },
        {
            iconPosition: ['bottom-left', 'bottom-right'],
            imageSwipeEnabled: true,
            class: 'bottom-[18px]'
        },
        {
            iconPosition: 'bottom-left',
            badgeHorizontalPosition: ['start', 'center'],
            badgeVerticalPosition: 'bottom',
            isSoldOut: false,
            showSoldOutBadge: false,
            imageSwipeEnabled: true,
            class: 'bottom-[58px]'
        },
        {
            iconPosition: 'bottom-right',
            badgeHorizontalPosition: ['end', 'center'],
            badgeVerticalPosition: 'bottom',
            showSoldOutBadge: false,
            imageSwipeEnabled: true,
            class: 'bottom-[58px]'
        },
        {
            iconPosition: 'bottom-left',
            showSoldOutBadge: true,
            imageSwipeEnabled: true,
            class: 'bottom-[58px]'
        }
    ],
    defaultVariants: {
        iconPosition: 'below-image-on-right'
    }
});
// #endregion =-=-=-= END STYLES =-=-=-=

// #region =-=-=-= UTILITY FUNCTIONS =-=-=-=
// Return the cheapest available variant for pricing details
const getCheapestProductFromVariants = (productVariants) => {
    const availableVariants = productVariants.filter((variant) => variant.availableForSale);
    // Use pricing from in-stock variants only. If all are out of stock use all variants.
    const activeVariants = availableVariants.length ? availableVariants : productVariants;

    return activeVariants.reduce((lowest, current) => {
        return parseFloat(current.price.amount) < parseFloat(lowest.price.amount) ? current : lowest;
    });
};

// Use to prevent multiple clicks in quick succession
function throttle(fn, wait) {
    let throttle = false;

    return [
        function () {
            return throttle;
        },
        function (...args) {
            if (!throttle) {
                fn.apply(this, args);
                throttle = true;
                setInterval(() => {
                    throttle = false;
                }, wait);
            }
        }
    ];
}

function getPriceRanges(product) {
    const { minVariantPrice: minPrice, maxVariantPrice: maxPrice } = product.priceRange;
    const { minVariantPrice: minCompareAt, maxVariantPrice: maxCompareAt } = product.compareAtPriceRange;
    const floatMinPrice = parseFloat(minPrice.amount);
    const floatMaxPrice = minPrice.amount !== maxPrice.amount && parseFloat(maxPrice.amount);
    const floatMinCompareAt = minCompareAt && parseFloat(minCompareAt.amount);
    const floatMaxCompareAt = minCompareAt.amount !== maxCompareAt.amount && parseFloat(maxCompareAt.amount);

    const isSale = product.variants.some((variant) => {
        return variant.compareAtPrice && parseFloat(variant.price.amount) < parseFloat(variant.compareAtPrice.amount);
    });

    const formattedPrice = {
        price: floatMinPrice,
        isSale
    };

    if (floatMaxPrice) formattedPrice.priceHigh = floatMaxPrice;
    if (floatMinCompareAt) formattedPrice.compareAtPrice = floatMinCompareAt;
    if (floatMaxCompareAt) formattedPrice.compareAtPriceHigh = floatMaxCompareAt;

    return formattedPrice;
}

function getPrice(product) {
    return {
        price: parseFloat(product.variants[0]?.price?.amount),
        compareAtPrice: parseFloat(product.variants[0]?.compareAtPrice?.amount),
        isSale: parseFloat(product.variants[0]?.price?.amount) < parseFloat(product.variants[0]?.compareAtPrice?.amount)
    };
}

// #endregion =-=-=-= END UTILITY FUNCTIONS =-=-=-=

function ProductImageCarousel({ imageSwipeEnabled, product, productImageSize, blockConfig, isEagerLoad, initialImageIndex, setCarouselApi, productImage }) {
    const imageConfig = blockConfig.productCard?.image;
    // Simplified to prevent re-renders unless imageSwipeEnabled or product.images changes
    return imageSwipeEnabled ? (
        <Carousel className="w-full overflow-hidden relative" style={{ aspectRatio: imageConfig.imageRatio }} opts={{ startIndex: initialImageIndex }} setApi={setCarouselApi}>
            <CarouselContent>
                {product.images.map((image, i) => (
                    <CarouselItem className="pl-0" key={image.id || `${product.title}-carousel-${i}`}>
                        <Image
                            alt={product.title}
                            aspectRatio={imageConfig.imageRatio}
                            data={image && imageConfig.enabled ? image : { url: '' }}
                            sizes={productImageSize}
                            objectFit={imageConfig.imageScale}
                            loading={isEagerLoad && i < 4 ? 'eager' : 'lazy'}
                        />
                    </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselDots className="absolute left-0 w-full bottom-2" dotColor={getColor(imageConfig?.swipeableColor)} />
        </Carousel>
    ) : (
        <img
            alt={product.title}
            src={productImage}
            sizes={productImageSize}
            objectFit={imageConfig.imageScale}
            loading={isEagerLoad ? 'eager' : 'lazy'}
        />
    );
}

const ProductImageCarouselMemoized = React.memo(ProductImageCarousel);

function ProductImage({
    product,
    blockConfig,
    image,
    imageSwipeEnabled,
    tapcartData,
    productImageSize,
    isEagerLoad,
    productBadges,
    isSoldOut,
    showSoldOutBadge,
    productCardBadgeVariants,
    productCardTranslations,
    favorited,
    handleAddToWishlist,
    productImageBorderRadiusStyle,
    productCardFavoriteVariants,
    initialImageIndex,
    setCarouselApi,
    openProduct
}) {
    if (!blockConfig.productCard?.enabled) return null;

    const showProductImageBadge = !isSoldOut && !!productBadges.length;
    const showFavoritesIcon =
        blockConfig.productCard?.favorites?.enabled && blockConfig.productCard?.favorites?.position !== 'below-image-on-right' && isFavoriteIntegrationEnabled(tapcartData.integrations);
    const favoritesConfig = blockConfig.productCard?.favorites;

    return (
        <div className="relative w-full overflow-hidden" style={productImageBorderRadiusStyle}>
            <Tap>
                <div onTouchEnd={openProduct}>
                    <ProductImageCarouselMemoized
                        imageSwipeEnabled={imageSwipeEnabled}
                        product={product}
                        productImage={image}
                        productImageSize={productImageSize}
                        blockConfig={blockConfig}
                        isEagerLoad={isEagerLoad}
                        initialImageIndex={initialImageIndex}
                        setCarouselApi={setCarouselApi}
                    />
                </div>
            </Tap>
            {showProductImageBadge &&
                productBadges
                    .filter((productBadge) => productBadge.verticalPosition !== 'below')
                    .map((productBadge) => (
                        <Badge
                            size="plp-layout-small"
                            className={cn(
                                productCardBadgeVariants({
                                    verticalPosition: productBadge.verticalPosition,
                                    horizontalPosition: productBadge.horizontalPosition,
                                    imageSwipeEnabled
                                })
                            )}
                            alignment={productBadge.horizontalPosition}
                            cornerRadius={productBadge.cornerRadius}
                            iconUrl={productBadge?.image?.url}
                            fontColor={productBadge.fontColor}
                            backgroundColor={productBadge.backgroundColor}
                        >
                            {productBadge.text}
                        </Badge>
                    ))}
            {showSoldOutBadge && (
                <Badge
                    size="plp-layout-small"
                    className={cn(
                        productCardBadgeVariants({
                            verticalPosition: 'bottom',
                            horizontalPosition: 'start',
                            imageSwipeEnabled
                        }),
                        'bg-stateColors-disabled'
                    )}
                    alignment="start"
                    cornerRadius="rounded"
                    type="text-only"
                >
                    {productCardTranslations.soldOut}
                </Badge>
            )}
            {showFavoritesIcon && (
                <Favorite
                    className={cn(
                        !!productBadges.length
                            ? [
                                ...productBadges.map((productBadge) =>
                                    productCardFavoriteVariants({
                                        iconPosition: blockConfig.productCard?.favorites?.position,
                                        badgeHorizontalPosition: productBadge?.horizontalPosition,
                                        badgeVerticalPosition: productBadge?.verticalPosition,
                                        isSoldOut: !product.availableForSale,
                                        showSoldOutBadge,
                                        imageSwipeEnabled
                                    })
                                )
                            ]
                            : [
                                productCardFavoriteVariants({
                                    iconPosition: blockConfig.productCard?.favorites?.position,
                                    isSoldOut: !product.availableForSale,
                                    showSoldOutBadge,
                                    imageSwipeEnabled
                                })
                            ]
                    )}
                    selected={favorited}
                    onClick={(e) => handleAddToWishlist(e, product)}
                    iconUrl={favorited ? favoritesConfig?.favoritedIcon.url : favoritesConfig?.unfavoritedIcon?.url}
                    cornerRadius={favoritesConfig?.cornerRadius}
                    layoutType={favoritesConfig?.position}
                    favoriteFillColor={getColor(favoritesConfig?.favoritedColor)}
                    disabledFillColor={getColor(favoritesConfig?.unfavoritedColor)}
                    backgroundColor={getColor(favoritesConfig?.backgroundColor)}
                    showBackgroundShadow={favoritesConfig?.shadow}
                    showBackground={favoritesConfig?.showBackground}
                    borderSides={favoritesConfig?.borderSides}
                    borderColorStyle={getColor(favoritesConfig?.borderColor)}
                    borderPadding={favoritesConfig?.padding}
                />
            )}
        </div>
    );
}

const ProductImageMemoized = React.memo(ProductImage);

function ProductCard({
    product,
    blockConfig,
    tapcartData,
    translations,
    openProduct,
    index,
    addToCart,
    useQuickAdd,
    pageState,
    useWishlist,
    usePriceRanges,
    collectionUsesDynamicImageByAltText,
    collectionUsesDynamicImageByLowestCostVariant,
    isReactNative,
    __tapcartDashboard,
    actions
}) {
    if (!product || typeof product !== 'object') {
        console.warn('ProductCard: product is missing or invalid', product);
        return null;
    }

    // #region =-=-=-= PRODUCT CARD VARIABLES =-=-=-=
    const { addToWishlist, removeFromWishlist, wishlistedProducts } = useWishlist() || { wishlistedProducts: {}, addToWishlist: () => { } };
    const productId = React.useMemo(() => getIdFromGid(product.id) || product.id, [product.id]);
    console.log('productId', productId)
    const favorited = React.useMemo(() => wishlistedProducts[productId] === true, [wishlistedProducts, productId]);
    let formattedPrice = usePriceRanges ? getPriceRanges(product) : getPrice(product);
    const [carouselApi, setCarouselApi] = React.useState();

    const handleAddToWishlist = React.useCallback(
        (e, product) => {
            e.stopPropagation();
            if (favorited) {
                if (isReactNative && !__tapcartDashboard) {
                    try {
                        actions.action('track', {
                            name: 'wishlistRemove',
                            data: product
                        });
                    } catch (error) {
                        console.error('Error tracking wishlist remove:', error);
                    }
                }
                removeFromWishlist(product);
            } else {
                if (isReactNative && !__tapcartDashboard) {
                    try {
                        actions.action('track', {
                            name: 'wishlistAdd',
                            data: product
                        });
                    } catch (error) {
                        console.error('Error tracking wishlist add:', error);
                    }
                }
                addToWishlist(product);
            }
        },
        [favorited, removeFromWishlist, addToWishlist, isReactNative, __tapcartDashboard, actions]
    );

    const { dataSourceId } = blockConfig;
    

    const { openQuickAddDrawer } = useQuickAdd() || {
        openQuickAddDrawer: () => { }
    };
    const onQuickAdd = React.useCallback(
        (product) => {
            if (product.variants.length > 1) {
                openQuickAddDrawer(product);
            } else if (product.variants.length === 1) {
                addToCart({
                    lineItems: [
                        {
                            variantId: getIdFromGid(product.variants[0].id) || product.variants[0].id,
                            quantity: 1,
                            attributes: [
                                {
                                    key: "_source",
                                    value: "FrenzyAi",
                                },
                                {
                                    key: "_attribution",
                                    value: "FrenzyAi Tapcart Product",
                                },
                                {
                                    key: "_widget_id",
                                    value: dataSourceId
                                }
                            ],
                        }
                    ],
                    cartAttributes: []
                });
            }
        },
        [addToCart, openQuickAddDrawer]
    );

    const cheapestVariant = React.useMemo(() => getCheapestProductFromVariants(product.variants), [product.variants]);
    const productBadges = React.useMemo(() => getBadgesForProductFn(tapcartData?.['product-badges']?.plp, product.tags), [tapcartData, product.tags]);

    const showSoldOutBadge = !product.availableForSale && !blockConfig.productCard?.quickAdd?.enabled;

    const imageSwipeEnabled = React.useMemo(() => {
        return blockConfig.productCard?.image?.allowSwipeable && product.images.length > 1;
    }, [blockConfig.productCard?.image, product.images]);

    let initialImageIndex = 0;
    let hasPreferredInitialIndex = false;

    if (collectionUsesDynamicImageByAltText) {
        let altTextImageIndex = product.images.findIndex((image) => image.altText === collectionUsesDynamicImageByAltText);
        if (altTextImageIndex !== -1) {
            initialImageIndex = altTextImageIndex;
            hasPreferredInitialIndex = true;
        }
    }

    if (!hasPreferredInitialIndex && collectionUsesDynamicImageByLowestCostVariant) {
        let cheapestVariantImageIndex = product.images.findIndex((image) => image.url === cheapestVariant?.image?.url);
        if (cheapestVariantImageIndex !== -1) {
            initialImageIndex = cheapestVariantImageIndex;
            hasPreferredInitialIndex = true;
        }
    }

    if (!hasPreferredInitialIndex && product.featuredImage) {
        const featuredImageIndex = product.images.findIndex((image) => image.url === product.featuredImage.url);
        if (featuredImageIndex !== -1) {
            initialImageIndex = featuredImageIndex;
            hasPreferredInitialIndex = true;
        }
    }

    const productImageBorderRadiusStyle = React.useMemo(
        () => ({
            borderTopLeftRadius: `${blockConfig.productCard?.image?.cornerRadius}px`,
            borderTopRightRadius: `${blockConfig.productCard?.image?.cornerRadius}px`,
            borderBottomLeftRadius: `${blockConfig.productCard?.quickAdd?.enabled ? '0px' : blockConfig.productCard?.image?.cornerRadius}px`,
            borderBottomRightRadius: `${blockConfig.productCard?.quickAdd?.enabled ? '0px' : blockConfig.productCard?.image?.cornerRadius}px`
        }),
        [blockConfig.productCard?.image, blockConfig.productCard?.quickAdd]
    );

    const isEagerLoad = index < 4;

    const getOpenProductPayload = React.useMemo(() => {
        const currentImageIndex =
            // Only consider the on-screen image if the product even has images
            product?.images?.length > 0 ? (carouselApi ? carouselApi.selectedScrollSnap() : initialImageIndex) : null;

        const selectedVariant = product.variants.reduce((cheapest, variant) => {
            // Only care about variants that match the image on screen
            // and in stock
            if ((currentImageIndex !== null && variant?.image?.url !== product.images[currentImageIndex]?.url) || !variant.availableForSale) {
                return cheapest;
            }

            // Find the cheapest one that's both in stock & on screen ^^^
            if (!cheapest || +variant.price.amount < +cheapest.price.amount) {
                return variant;
            }

            return cheapest;
            // Default to the already calculated cheapest variant
        }, cheapestVariant);

        return {
            productId,
            variantId: selectedVariant.id.split('gid://shopify/ProductVariant/')[1] || selectedVariant.id
        };
    }, [carouselApi, cheapestVariant, initialImageIndex, product.images, product.variants, productId]);

    const [productOpenIsThrottled, throttledProductOpen] = React.useMemo(() => throttle(() => openProduct(getOpenProductPayload), 1000), [openProduct, getOpenProductPayload]);

    const [selectedVariantImage, setSelectedVariantImage] = React.useState(
        product?.featuredImage?.url
    );


    const variantsByColor = React.useMemo(() => {
        const result = {};
        product?.variants?.forEach((variant) => {
            const color = variant.selectedOptions.find(
                (opt) => opt.name === "Color"
            )?.value;
            if (color && !result[color]) {
                result[color] = variant?.image?.url;
            }
        });
        return result;
    }, [product]);
    // #endregion =-=-=-= END PRODUCT CARD VARIABLES =-=-=-=

    // #region =-=-=-= PRODUCT CARD COMPONENTS =-=-=-=

    function QuickAdd() {
        const quickAddConfig = blockConfig.productCard?.quickAdd;
        if (!quickAddConfig?.enabled) return null;
        return (
            <Button
                className={cn(
                    'outline-0',
                    'active:opacity-70',
                    { 'justify-start': quickAddConfig.textAlignment === 'left' },
                    { 'justify-end': quickAddConfig.textAlignment === 'right' },
                    { 'justify-center': quickAddConfig.textAlignment === 'center' },
                    { 'shadow-primary': quickAddConfig.shadow }
                )}
                labelClassName={cn('outline-0', {
                    uppercase: quickAddConfig.uppercase
                })}
                labelStyle={{
                    fontFamily: quickAddConfig.font.family,
                    fontSize: quickAddConfig.size,
                    fontWeight: quickAddConfig.font.weight,
                    color: product.availableForSale ? getColor(quickAddConfig.defaultTextColor) : getColor(quickAddConfig.soldOutTextColor),
                    lineHeight: '130%'
                }}
                style={{
                    borderBottomLeftRadius: `${quickAddConfig.cornerRadius}px`,
                    borderBottomRightRadius: `${quickAddConfig.cornerRadius}px`,
                    columnGap: '8px',
                    ...getPaddingStyle(quickAddConfig.padding),
                    ...(product.availableForSale
                        ? {
                            backgroundColor: getColor(quickAddConfig.defaultBackgroundColor),
                            borderColor: getColor(quickAddConfig.defaultBorderColor)
                        }
                        : {
                            backgroundColor: getColor(quickAddConfig.soldOutBackgroundColor),
                            borderColor: getColor(quickAddConfig.soldOutBorderColor)
                        })
                }}
                variant="quickadd"
                size="default"
                disabled={product.availableForSale === false}
                iconUrl={product.availableForSale ? quickAddConfig.defaultIcon.url : quickAddConfig.soldOutIcon.url}
                iconColor={getColor(product.availableForSale ? quickAddConfig.defaultTextColor : quickAddConfig.soldOutTextColor)}
                onClick={(e) => {
                    e.stopPropagation();
                    onQuickAdd(product);
                }}
            >
                {product.availableForSale ? quickAddConfig.defaultText : quickAddConfig.soldOutText}
            </Button>
        );
    }

    function ProductDetails() {
        // #region =-=-=-= PRODUCT DETAILS COMPONENTS =-=-=-=
        function ProductDetailsBadge() {
            const productBadge = productBadges.find((badge) => badge.verticalPosition === 'below');
            const showProductDetailsBadge = !showSoldOutBadge && productBadge;
            if (!showProductDetailsBadge) return null;
            return (
                <div
                    className={cn('mt-2 w-full flex justify-start', {
                        'justify-end': productBadge.horizontalPosition === 'end'
                    })}
                >
                    <Badge
                        size="plp-layout-small"
                        alignment={productBadge.horizontalPosition}
                        className="truncate"
                        cornerRadius={productBadge.cornerRadius}
                        iconUrl={productBadge?.image?.url}
                        fontColor={productBadge.fontColor}
                        backgroundColor={productBadge.backgroundColor}
                    >
                        {productBadge.text}
                    </Badge>
                </div>
            );
        }

        function ProductDetailsTitle() {
            const productTitleConfig = blockConfig.productCard?.productTitle;
            if (!productTitleConfig?.enabled) return null;
            return (
                <div className="w-full mt-2">
                    <Text
                        type="body-secondary"
                        className={cn(
                            { uppercase: productTitleConfig.uppercase },
                            {
                                'text-left': productTitleConfig.textAlignment === 'left'
                            },
                            {
                                'text-right': productTitleConfig.textAlignment === 'right'
                            },
                            {
                                'text-center': productTitleConfig.textAlignment === 'center'
                            },
                            {
                                'line-clamp-2': !productTitleConfig.wrapText,
                                'line-clamp-1': !productTitleConfig.wrapText,
                                'break-words': productTitleConfig.wrapText
                            }
                        )}
                        style={{
                            fontFamily: productTitleConfig.font.family,
                            fontWeight: productTitleConfig.font.weight,
                            fontSize: productTitleConfig.size,
                            color: getColor(productTitleConfig.color)
                        }}
                    >
                        {product.title}
                    </Text>
                </div>
            );
        }

        function ProductDetailsPriceAndFavorite() {
            const favoritesConfig = blockConfig.productCard?.favorites;
            const isFavoritesEnabled = isFavoriteIntegrationEnabled(tapcartData.integrations);
            const priceConfig = blockConfig.productCard?.price;
            return (
                <div
                    className={cn(
                        'relative flex flex-row w-full gap-2 mt-1 justify-end items-center',
                        { 'justify-start': priceConfig?.textAlignment === 'left' },
                        { 'justify-end': priceConfig?.textAlignment === 'right' },
                        { 'justify-center': priceConfig?.textAlignment === 'center' }
                    )}
                >
                    {priceConfig?.enabled && (
                        <div>
                            <Price
                                {...formattedPrice}
                                priceRanges={usePriceRanges}
                                currency={cheapestVariant.price.currencyCode}
                                locale={tapcartData.currency.locale}
                                textAlignment={priceConfig?.textAlignment}
                                standardStyles={{
                                    fontFamily: priceConfig?.standardFont?.family,
                                    fontWeight: priceConfig?.standardFont?.weight,
                                    fontSize: priceConfig?.standardSize,
                                    color: getColor(priceConfig?.standardColor)
                                }}
                                saleStyles={{
                                    fontFamily: priceConfig?.saleFont?.family,
                                    fontWeight: priceConfig?.saleFont?.weight,
                                    fontSize: priceConfig?.saleSize,
                                    color: getColor(priceConfig?.saleColor)
                                }}
                                strikeThroughStyles={{
                                    fontFamily: priceConfig?.strikeThroughFont?.family,
                                    fontWeight: priceConfig?.strikeThroughFont?.weight,
                                    fontSize: priceConfig?.strikeThroughSize,
                                    color: getColor(priceConfig?.strikeThroughColor)
                                }}
                            />
                        </div>
                    )}
                    {favoritesConfig?.enabled && isFavoritesEnabled && favoritesConfig?.position === 'below-image-on-right' && (
                        <div className="w-8 h-8 flex items-center justify-center">
                            <Favorite
                                selected={favorited}
                                onClick={(e) => {
                                    handleAddToWishlist(e, product);
                                }}
                                size="small"
                                iconUrl={favorited ? favoritesConfig?.favoritedIcon?.url : favoritesConfig?.unfavoritedIcon?.url}
                                cornerRadius={favoritesConfig?.cornerRadius}
                                layoutType={favoritesConfig?.position}
                                favoriteFillColor={getColor(favoritesConfig?.favoritedColor)}
                                disabledFillColor={getColor(favoritesConfig?.unfavoritedColor)}
                                backgroundColor={getColor(favoritesConfig?.backgroundColor)}
                                showBackgroundShadow={favoritesConfig?.shadow}
                                showBackground={favoritesConfig?.showBackground}
                                borderSides={favoritesConfig?.borderSides}
                                borderColorStyle={getColor(favoritesConfig?.borderColor)}
                                borderPadding={favoritesConfig?.padding}
                            />
                        </div>
                    )}
                </div>
            );
        }

        const ProductDetailsVariants = React.memo(
            function ProductDetailsVariants() {
                const productTitleConfig = blockConfig.productCard?.productTitle;
                const uniqueImageMap = {};
                Object.entries(variantsByColor).forEach(([color, imageUrl]) => {
                    if (!uniqueImageMap[imageUrl]) {
                        uniqueImageMap[imageUrl] = color;
                    }
                });

                //get the selected color name
                const selectedColorName = Object.entries(uniqueImageMap).find(
                    ([imageUrl]) => imageUrl === selectedVariantImage
                )?.[1];

                return (
                    <>
                        <Text style={{
                            fontFamily: productTitleConfig.font.family,
                            fontWeight: '500',
                            fontSize: productTitleConfig.size,
                            fontStyle: 'italic',
                            color: '#989898'
                        }}>
                            {selectedColorName.split('-').join(' ')}
                        </Text>
                        <div
                            style={{
                                marginTop: "8px",
                                display: "flex",
                                gap: "4px",
                                flexWrap: "wrap",
                            }}
                        >
                            {Object.entries(uniqueImageMap)
                                .slice(0, 4)
                                .map(([imageUrl, color]) => {
                                    const isSelected = imageUrl === selectedVariantImage;

                                    return (
                                        <button
                                            key={color}
                                            title={color}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedVariantImage(imageUrl);
                                            }}
                                            style={{
                                                width: "22px",
                                                height: "30px",
                                                overflow: "hidden",
                                                border: isSelected ? "1px solid black" : "none",

                                                padding: 1,
                                                cursor: "pointer",
                                                backgroundColor: "transparent",
                                                margin: 0,
                                                display: "flex",
                                                justifyContent: "center",
                                                alignItems: "center",
                                            }}
                                        >
                                            <img
                                                src={imageUrl}
                                                alt={color}
                                                style={{
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "cover",
                                                }}
                                            />

                                        </button>
                                    );
                                })}
                            {Object.entries(uniqueImageMap).length > 4 && (
                                <Text
                                    style={{
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        fontFamily: productTitleConfig.font.family,
                                        fontWeight: '400',
                                        fontSize: productTitleConfig.size,
                                        color: "#767676",
                                        textDecoration: 'underline',
                                        marginLeft: '4px'
                                    }}
                                >
                                    +{Object.entries(uniqueImageMap).length - 4}
                                </Text>
                            )}

                        </div>
                    </>
                );
            }
        );
        // #endregion =-=-=-= PRODUCT DETAILS COMPONENTS =-=-=-=

        return (
            <div className="w-full flex-col justify-start items-start gap-0 inline-flex active:opacity-70 cursor-pointer" onClick={throttledProductOpen}>
                <ProductDetailsBadge />
                <ProductDetailsTitle />
                <ProductDetailsPriceAndFavorite />
                <ProductDetailsVariants />
            </div>
        );
    }
    // #endregion =-=-=-= END PRODUCT CARD COMPONENTS =-=-=-=

    return (
        <div>
            <div className="w-[138px] product-card">
                <div
                    className="product-clickable"
                    style={{
                        height: `${138 / stringRatioToInt(blockConfig.productCard.image.imageRatio)}px`
                    }}
                >
                    <ProductImageMemoized
                        product={product}
                        blockConfig={blockConfig}
                        image={selectedVariantImage}
                        imageSwipeEnabled={imageSwipeEnabled}
                        tapcartData={tapcartData}
                        productImageSize="138px"
                        isEagerLoad={isEagerLoad}
                        productBadges={productBadges}
                        isSoldOut={!product.availableForSale}
                        showSoldOutBadge={showSoldOutBadge}
                        productCardBadgeVariants={productCardBadgeVariants}
                        productCardTranslations={translations}
                        favorited={favorited}
                        handleAddToWishlist={handleAddToWishlist}
                        productImageBorderRadiusStyle={productImageBorderRadiusStyle}
                        productCardFavoriteVariants={productCardFavoriteVariants}
                        initialImageIndex={initialImageIndex}
                        setCarouselApi={setCarouselApi}
                        openProduct={throttledProductOpen}
                    />
                </div>
                <QuickAdd />
                <ProductDetails />
            </div>
        </div>
    );
}

const MemoizedProductCard = React.memo(ProductCard);

export default function FrenzyAiProductCarousel({
    blockConfig,
    tapcartData,
    translations,
    pageState,
    useActions,
    useVariables,
    useSearchParams,
    useQuickAdd = () => { },
    useWishlist = () => { },
    __tapcartDashboard
}) {
    // #region =-=-=-= PRODUCT GRID COMPONENTS =-=-=-=
    function CarouselLoading({ borderRadius, quickAddBorderRadius, aspectRatio }) {
        const cardStyle = !blockConfig.productCard.quickAdd.enabled
            ? {
                borderBottomLeftRadius: borderRadius + 'px',
                borderBottomRightRadius: borderRadius + 'px'
            }
            : {};

        const CarouselLoadingItem = () => (
            <div>
                <div className="relative w-[138px] flex items-center justify-center p-0">
                    {blockConfig.productCard.enabled && (
                        <AspectRatio ratio={stringRatioToInt(aspectRatio)}>
                            <Skeleton
                                className="w-full h-full rounded-none"
                                style={{
                                    ...cardStyle,
                                    borderTopLeftRadius: borderRadius + 'px',
                                    borderTopRightRadius: borderRadius + 'px'
                                }}
                            />
                        </AspectRatio>
                    )}
                </div>
                {blockConfig.productCard.quickAdd.enabled && (
                    <Skeleton
                        className="h-8 w-full rounded-none"
                        style={{
                            borderBottomLeftRadius: quickAddBorderRadius + 'px',
                            borderBottomRightRadius: quickAddBorderRadius + 'px'
                        }}
                    />
                )}
                {blockConfig.productCard.productTitle.enabled && <Skeleton className="h-4 w-full mt-2 rounded" />}
                {blockConfig.productCard.price.enabled && <Skeleton className="h-6 w-1/2 mt-2 rounded" />}
            </div>
        );

        return (
            <div className="flex space-x-4">
                {Array(3)
                    .fill(0)
                    .map((_, index) => (
                        <CarouselLoadingItem key={index} />
                    ))}
            </div>
        );
    }

    function Header({ header, collectionTitle, titleStyle, style }) {
        return (
            <div className="flex justify-between items-center mb-2" style={style}>
                <Text variant="title" style={titleStyle}>
                    {header.title.enabled && collectionTitle}
                </Text>
            </div>
        );
    }
    // #endregion =-=-=-= END PRODUCT GRID COMPONENTS =-=-=-=-=
    const { itemsShown } = blockConfig;
    const webbridgeActions = useActions();
    const variables = useVariables();
    const searchParams = useSearchParams();
    const isOnDevice = Boolean(variables?.device && Object.keys(variables?.device).length > 0);
    const isReactNative = variables.isReactNative;

    const lang = searchParams.get('lang') || pageState.searchParams.locale || pageState.locale;
    const country = searchParams.get('country') || variables.cart?.currency?.slice(0, 2) || pageState.country;

    const appUsesPriceRanges = tapcartData?.shopifySettings?.priceRanges?.enabled || false;

    // --- FRENZY AI API INTEGRATION ---
    const FRENZY_AI_API_KEY = tapcartData.integrations.find((integration) => integration.name === 'frenzyai')?.key;
    const RECOMMENDED_PRODUCTS_ENDPOINT = 'products/recommended';
    const CUSTOM_ID_ENDPOINT = 'custom/id';
    const ENDPOINT = blockConfig.useStandardEndpoint ? RECOMMENDED_PRODUCTS_ENDPOINT : `${CUSTOM_ID_ENDPOINT}/${blockConfig.dataSourceId}/edit`;
    const LIMIT = itemsShown || 4;

    // Helper to extract numeric ID from GID
    const extractNumericId = (gid) => {
        if (!gid) return null;
        const match = String(gid).match(/\d+$/);
        return match ? match[0] : null;
    };

    // Get the current product ID from context (PDP or fallback)
    const productId = searchParams.get('productId') || pageState.searchParams.productId;
    const frenzyProductId = productId ? String(productId).replace('gid://shopify/Product/', '') : null;

    // State for Frenzy AI products
    const [frenzyProducts, setFrenzyProducts] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);

    // Fetch recommendations from Frenzy AI
    React.useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                if (!frenzyProductId) {
                    setFrenzyProducts([]);
                    setLoading(false);
                    return;
                }

                // Only include product ID parameter for standard endpoint
                const urlParams = new URLSearchParams({
                    limit: LIMIT,
                    filter_oos: 'yes',
                    context: 'default',
                    key: FRENZY_AI_API_KEY,
                    shopify_product_ids: frenzyProductId
                });

                const url = `https://api.frenzyai.com/v1/${ENDPOINT}?${urlParams.toString()}`;
                const response = await fetch(url, { method: 'GET', headers: { accept: 'application/json' } });
                const data = await response.json();
                
                setFrenzyProducts(Array.isArray(data.data) ? data.data : []);
            } catch (err) {
                setError(err.message);
                setFrenzyProducts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [frenzyProductId, LIMIT, ENDPOINT, blockConfig.useStandardEndpoint, FRENZY_AI_API_KEY]);
   
    // Hydrate with Tapcart product data
    const { products = [] } = useProducts({
        productIds: frenzyProducts.map(p => extractNumericId(p.admin_graphql_api_id)).filter(Boolean),
        baseURL: pageState.baseAPIURL,
        queryVariables: {
            language: lang,
            country: country,
            appId: tapcartData.appId,
        },
        mock: false,
        onlyAvailableProducts: false,
    }) || {};

    // Filter out excluded products
    const excludedIds = blockConfig.excludedProductIds ? blockConfig.excludedProductIds.split(',').map(id => id.trim()) : [];
    const filteredProducts = products.filter(product => !excludedIds.includes(String(product.id).replace('gid://shopify/Product/', '')));

    const openProduct = React.useCallback(
        (props) => {
            webbridgeActions.openProduct(props)
        },
        [webbridgeActions]
    )

    const addToCart = React.useCallback(
        (props) => {
            webbridgeActions.addToCart(props);
        },
        [webbridgeActions]
    );

    const { header } = blockConfig;
    const { title } = header;

    // header
    const titleStyle = React.useMemo(() => getTextStyle(title), [title]);

    const productCardTranslations = {
        quickAdd: translations['collection-product-quick-add'],
        soldOut: translations['collection-product-sold-out'],
        addToBag: translations['quick-add-add'],
        viewItem: translations['quick-add-view']
    };

    if (isOnDevice && !products.length && !loading) {
        return null;
    }

    const {
        paddingLeft: containerPaddingLeft,
        paddingRight: containerPaddingRight,
        ...containerStyle
    } = blockConfig.backgroundAndPadding?.enabled ? getBackgroundAndPaddingStyle(blockConfig.backgroundAndPadding) : undefined;

    return (
        <div className="flex flex-col" style={containerStyle}>
            {/* ***********************
           Start of Title and Action Button Block
           *********************** */}
            {/* HEADER */}
            {header.enabled && (
                <Header
                    header={header}
                    titleStyle={titleStyle}
                    collectionTitle={title.text}
                    style={{
                        paddingLeft: containerPaddingLeft,
                        paddingRight: containerPaddingRight
                    }}
                />
            )}
            {/* ***********************
           End of Title and Action Button Block
           *********************** */}

            {/* ***********************
           Start of Scrollable Product Carousel Block
           *********************** */}
            <ScrollArea className="w-full" scrollbar={false}>
                <div
                    className="flex space-x-4"
                    style={{
                        position: 'relative',
                        paddingLeft: containerPaddingLeft,
                        paddingRight: containerPaddingRight
                    }}
                >
                    {!loading &&
                        filteredProducts
                            .slice(0, itemsShown)
                            .map((product, i) => (
                                <MemoizedProductCard
                                    key={`${product?.handle}_${i}`}
                                    product={product}
                                    blockConfig={blockConfig}
                                    tapcartData={tapcartData}
                                    translations={productCardTranslations}
                                    openProduct={openProduct}
                                    addToCart={addToCart}
                                    useQuickAdd={useQuickAdd}
                                    index={i}
                                    pageState={pageState}
                                    useWishlist={useWishlist}
                                    usePriceRanges={appUsesPriceRanges}
                                    collectionUsesDynamicImageByAltText={false}
                                    collectionUsesDynamicImageByLowestCostVariant={false}
                                    isReactNative={isReactNative}
                                    __tapcartDashboard={__tapcartDashboard}
                                    actions={webbridgeActions}
                                />
                            ))}
                    {loading && (
                        <CarouselLoading
                            quickAddBorderRadius={blockConfig.productCard.quickAdd.cornerRadius}
                            borderRadius={blockConfig.productCard.image.cornerRadius}
                            aspectRatio={blockConfig.productCard.image.imageRatio}
                        />
                    )}
                </div>
            </ScrollArea>
            {/* ***********************
           End of Scrollable Product Carousel Block
           *********************** */}
        </div>
    );
} 