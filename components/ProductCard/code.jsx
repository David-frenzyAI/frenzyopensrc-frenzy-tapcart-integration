import React from "react"
import {
  cva,
  cn,
  Favorite,
  Badge,
  Button,
  Text,
  Price,
  getColor,
  getPaddingStyle,
  isFavoriteIntegrationEnabled,
  addItemToWishlist,
  removeItemFromWishlists,
  getBadgesForProductFn,
  Image,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
  getIdFromGid,
  isTapcartVersion20,
} from "@tapcart/mobile-components"

// #region =-=-=-= STYLES =-=-=-=

const productCardBadgeVariants = cva("absolute truncate pointer-events-none", {
  variants: {
    horizontalPosition: {
      start: "left-0",
      end: "right-0",
      center: "",
    },
    verticalPosition: {
      top: "top-0 mt-2",
      bottom: "bottom-0 mb-2",
      below: "",
    },
    imageSwipeEnabled: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      verticalPosition: "bottom",
      imageSwipeEnabled: true,
      class: "bottom-[18px]",
    },
  ],
})

const productCardFavoriteVariants = cva("absolute ", {
  variants: {
    iconPosition: {
      "top-left": "top-0 left-2 mt-2",
      "top-right": "top-0 right-2 mt-2",
      "bottom-left": "bottom-0 left-2 mb-2",
      "bottom-right": "bottom-0 right-2 mb-2",
      "below-image-on-right": "",
    },
    badgeHorizontalPosition: {
      start: "",
      end: "",
      center: "",
    },
    badgeVerticalPosition: {
      top: "",
      bottom: "",
      below: "",
    },
    isSoldOut: {
      true: "",
      false: "",
    },
    showSoldOutBadge: {
      true: "",
      false: "",
    },
    imageSwipeEnabled: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      iconPosition: "top-left",
      badgeHorizontalPosition: ["start", "center"],
      badgeVerticalPosition: "top",
      showSoldOutBadge: false,
      class: "top-10",
    },
    {
      iconPosition: "top-right",
      badgeHorizontalPosition: ["end", "center"],
      badgeVerticalPosition: "top",
      class: "top-10",
    },
    {
      iconPosition: "bottom-left",
      badgeHorizontalPosition: ["start", "center"],
      badgeVerticalPosition: "bottom",
      class: "bottom-10",
    },
    {
      iconPosition: "bottom-right",
      badgeHorizontalPosition: ["end", "center"],
      badgeVerticalPosition: "bottom",
      class: "bottom-10",
    },
    {
      iconPosition: "bottom-left",
      showSoldOutBadge: true,
      class: "bottom-10",
    },
    {
      iconPosition: ["bottom-left", "bottom-right"],
      imageSwipeEnabled: true,
      class: "bottom-[18px]",
    },
    {
      iconPosition: "bottom-left",
      badgeHorizontalPosition: ["start", "center"],
      badgeVerticalPosition: "bottom",
      isSoldOut: false,
      showSoldOutBadge: false,
      imageSwipeEnabled: true,
      class: "bottom-[58px]",
    },
    {
      iconPosition: "bottom-right",
      badgeHorizontalPosition: ["end", "center"],
      badgeVerticalPosition: "bottom",
      showSoldOutBadge: false,
      imageSwipeEnabled: true,
      class: "bottom-[58px]",
    },
    {
      iconPosition: "bottom-left",
      showSoldOutBadge: true,
      imageSwipeEnabled: true,
      class: "bottom-[58px]",
    },
  ],
  defaultVariants: {
    iconPosition: "below-image-on-right",
  },
})
// #endregion =-=-=-= END STYLES =-=-=-=

// #region =-=-=-= UTILITY FUNCTIONS =-=-=-=
function getPriceRanges(product) {
  // Add comprehensive null checks for dev-templates
  if (!product?.priceRange) {
    return { minPrice: "0.00", currencyCode: "USD" }
  }

  const { minVariantPrice: minPrice, maxVariantPrice: maxPrice } =
    product.priceRange || {}
  const { minVariantPrice: minCompareAt, maxVariantPrice: maxCompareAt } =
    product.compareAtPriceRange || {}

  // Ensure minPrice and maxPrice exist before accessing their properties
  if (!minPrice?.amount) {
    return { minPrice: "0.00", currencyCode: minPrice?.currencyCode || "USD" }
  }

  const floatMinPrice = parseFloat(minPrice.amount)
  const floatMaxPrice =
    minPrice.amount !== maxPrice?.amount &&
    maxPrice?.amount &&
    parseFloat(maxPrice.amount)
  const floatMinCompareAt =
    minCompareAt?.amount && parseFloat(minCompareAt.amount)
  const floatMaxCompareAt =
    minCompareAt?.amount !== maxCompareAt?.amount &&
    maxCompareAt?.amount &&
    parseFloat(maxCompareAt.amount)

  const isSale = product?.variants?.some((variant) => {
    return (
      variant.compareAtPrice &&
      parseFloat(variant.price.amount) <
        parseFloat(variant.compareAtPrice.amount)
    )
  })

  const formattedPrice = {
    price: floatMinPrice,
    isSale,
  }

  if (floatMaxPrice) formattedPrice.priceHigh = floatMaxPrice
  if (floatMinCompareAt) formattedPrice.compareAtPrice = floatMinCompareAt
  if (floatMaxCompareAt) formattedPrice.compareAtPriceHigh = floatMaxCompareAt

  return formattedPrice
}

function getPrice(product) {
  return {
    price: parseFloat(product?.variants?.[0]?.price?.amount),
    compareAtPrice: parseFloat(product?.variants?.[0]?.compareAtPrice?.amount),
    isSale:
      parseFloat(product?.variants?.[0]?.price?.amount) <
      parseFloat(product?.variants?.[0]?.compareAtPrice?.amount),
  }
}

// Use to prevent multiple clicks in quick succession
function throttle(fn, wait) {
  let throttle = false

  return [
    function () {
      return throttle
    },
    function (...args) {
      if (!throttle) {
        fn.apply(this, args)
        throttle = true
        setTimeout(() => {
          throttle = false
        }, wait)
      }
    },
  ]
}

// Return the cheapest available variant for pricing details
const getCheapestProductFromVariants = (productVariants) => {
  if (
    !productVariants ||
    !Array.isArray(productVariants) ||
    productVariants.length === 0
  ) {
    return null
  }
  const availableVariants = productVariants.filter(
    (variant) => variant.availableForSale
  )
  // Use pricing from in-stock variants only. If all are out of stock use all variants.
  const activeVariants = availableVariants.length
    ? availableVariants
    : productVariants

  return activeVariants.reduce((lowest, current) => {
    return parseFloat(current.price.amount) < parseFloat(lowest.price.amount)
      ? current
      : lowest
  })
}
// #endregion =-=-=-= END UTILITY FUNCTIONS =-=-=-=

const ProductImage = React.memo(function ProductImage({
  product,
  componentConfig,
  imageSwipeEnabled,
  tapcartData,
  productImageSize,
  isEagerLoad,
  productBadges,
  badgeSize,
  isSoldOut,
  showSoldOutBadge,
  showDealBadge,
  productCardBadgeVariants,
  productCardTranslations,
  favorited,
  handleFavoriteClick,
  productImageBorderRadiusStyle,
  productCardFavoriteVariants,
  initialImageIndex,
  setCarouselApi,
  openProduct,
}) {
  if (!componentConfig.enabled) return null

  const showProductImageBadge = !isSoldOut && !!productBadges.length
  const showFavoritesIcon =
    componentConfig.favorites?.enabled &&
    componentConfig.favorites?.position !== "below-image-on-right" &&
    isFavoriteIntegrationEnabled(tapcartData?.integrations || [])
  const favoritesConfig = componentConfig.favorites

  return (
    <div
      className="relative w-full overflow-hidden"
      style={productImageBorderRadiusStyle}
    >
      <div
        className="cursor-pointer"
        onClick={openProduct}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            openProduct()
          }
        }}
        role="button"
        tabIndex={0}
      >
        <ProductImageCarousel
          imageSwipeEnabled={imageSwipeEnabled}
          product={product}
          productImageSize={productImageSize}
          componentConfig={componentConfig}
          tapcartData={tapcartData}
          isEagerLoad={isEagerLoad}
          initialImageIndex={initialImageIndex}
          setCarouselApi={setCarouselApi}
        />
      </div>
      {showProductImageBadge &&
        productBadges
          .filter((productBadge) => productBadge.verticalPosition !== "below")
          .map((productBadge, i) => (
            <Badge
              key={i}
              size={badgeSize}
              className={cn(
                productCardBadgeVariants({
                  verticalPosition: productBadge.verticalPosition,
                  horizontalPosition: productBadge.horizontalPosition,
                  imageSwipeEnabled,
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
          size={badgeSize}
          className={cn(
            productCardBadgeVariants({
              verticalPosition: "bottom",
              horizontalPosition: "start",
              imageSwipeEnabled,
            }),
            "bg-stateColors-disabled"
          )}
          alignment="start"
          cornerRadius="rounded"
          type="text-only"
        >
          {productCardTranslations.soldOut}
        </Badge>
      )}
      {showDealBadge && (
        <Badge
          size={badgeSize}
          className={cn(
            productCardBadgeVariants({
              verticalPosition: "top",
              horizontalPosition: "start",
              imageSwipeEnabled,
            })
          )}
          alignment="start"
          cornerRadius="rounded"
          type="text-only"
        >
          {componentConfig?.dealBadge?.amountText}
        </Badge>
      )}
      {showFavoritesIcon && (
        <Favorite
          className={cn(
            !!productBadges.length
              ? [
                  ...productBadges.map((productBadge) =>
                    productCardFavoriteVariants({
                      iconPosition: componentConfig.favorites?.position,
                      badgeHorizontalPosition: productBadge?.horizontalPosition,
                      badgeVerticalPosition: productBadge?.verticalPosition,
                      isSoldOut: !product?.availableForSale,
                      showSoldOutBadge,
                      imageSwipeEnabled,
                    })
                  ),
                ]
              : [
                  productCardFavoriteVariants({
                    iconPosition: componentConfig.favorites?.position,
                    isSoldOut: !product?.availableForSale,
                    showSoldOutBadge,
                    imageSwipeEnabled,
                  }),
                ]
          )}
          selected={favorited}
          onClick={(e) => handleFavoriteClick(e, product)}
          iconUrl={
            favorited
              ? favoritesConfig?.favoritedIcon.url
              : favoritesConfig?.unfavoritedIcon?.url
          }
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
  )
})

const ProductImageCarousel = React.memo(function ProductImageCarousel({
  imageSwipeEnabled,
  product,
  productImageSize,
  componentConfig,
  isEagerLoad,
  initialImageIndex,
  setCarouselApi,
}) {
  const imageConfig = componentConfig.image
  // Simplified to prevent re-renders unless imageSwipeEnabled or product.images changes
  return imageSwipeEnabled ? (
    <Carousel
      className="w-full overflow-hidden relative"
      style={{ aspectRatio: imageConfig?.imageRatio }}
      opts={{ startIndex: initialImageIndex }}
      setApi={setCarouselApi}
    >
      <CarouselContent>
        {product?.images?.map((image, i) => (
          <CarouselItem
            className="pl-0"
            key={image?.id || `${product?.title}-carousel-${i}`}
          >
            <Image
              alt={product?.title}
              aspectRatio={imageConfig?.imageRatio}
              data={image && imageConfig?.enabled ? image : { url: "" }}
              sizes={productImageSize}
              objectFit={imageConfig?.imageScale}
              loading={isEagerLoad && i < 2 ? "eager" : "lazy"}
              disableLoadingAnimation={i !== initialImageIndex}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselDots
        className="absolute left-0 w-full bottom-2"
        dotColor={getColor(imageConfig?.swipeableColor)}
      />
    </Carousel>
  ) : (
    <Image
      alt={product?.title}
      aspectRatio={imageConfig?.imageRatio}
      data={imageConfig?.enabled && product?.images?.[initialImageIndex]}
      sizes={productImageSize}
      objectFit={imageConfig?.imageScale}
      loading={isEagerLoad ? "eager" : "lazy"}
    />
  )
})

export default function ProductCard({
  loadingRef,
  product,
  componentConfig,
  tapcartData,
  translations,
  cacheProduct,
  openProduct,
  addToCart,
  useQuickAdd,
  useWishlist,
  usePriceRanges,
  collectionUsesDynamicImageByAltText,
  collectionUsesDynamicImageByLowestCostVariant,
  useTapcart,
  componentOverrides,
  __tapcartDashboard,
  eagerLoadImages = false,
  disableImageSize = false,
  imageWidth,
}) {
  const Tapcart = useTapcart()
  const isVersion20 = React.useMemo(
    () => isTapcartVersion20(Tapcart?.variables?.device?.version),
    [Tapcart?.variables?.device?.version]
  )
  const productCardTranslations = {
    quickAdd: translations["collection-product-quick-add"],
    soldOut: translations["collection-product-sold-out"],
    addToBag: translations["quick-add-add"],
    viewItem: translations["quick-add-view"],
  }

  // #region =-=-=-= PRODUCT CARD VARIABLES =-=-=-=
  // Always call hooks (Rules of Hooks)
  // Always call hooks unconditionally at the top level to follow the Rules of Hooks.
  const legacyWishlist = useWishlist()

  // Build wishlisted map from webbridge variables (React Native)
  const wishlistItems = React.useMemo(
    () =>
      (Tapcart?.variables?.wishlists || []).flatMap((w) => w?.items || []) ||
      [],
    [Tapcart?.variables?.wishlists]
  )
  const wishlistedProducts = React.useMemo(() => {
    if (isVersion20) {
      return wishlistItems.reduce((map, { productId }) => {
        if (productId) map[productId] = true
        return map
      }, {})
    }
    return legacyWishlist.wishlistedProducts
  }, [wishlistItems, legacyWishlist, isVersion20])

  const productId = React.useMemo(
    () => getIdFromGid(product?.id),
    [product?.id]
  )
  const favorited = React.useMemo(
    () => wishlistedProducts[productId] === true,
    [wishlistedProducts, productId]
  )
  let formattedPrice = usePriceRanges
    ? getPriceRanges(product)
    : getPrice(product)
  const [carouselApi, setCarouselApi] = React.useState()

  const handleFavoriteClick = React.useCallback(
    async (e, product) => {
      e.stopPropagation()

      if (!product?.id) {
        console.error("Missing product id for wishlist toggle")
        return
      }

      const trackingEvent = favorited ? "wishlistRemove" : "wishlistAdd"

      if (isVersion20 && !__tapcartDashboard) {
        try {
          Tapcart?.action?.("track", {
            name: trackingEvent,
            data: product,
          })
        } catch (error) {
          console.error(`Error tracking ${trackingEvent}:`, error)
        }
      }

      if (favorited) {
        if (isVersion20) {
          await removeItemFromWishlists({
            Tapcart,
            productId: product?.id,
          })
        } else {
          legacyWishlist.removeFromWishlist(product)
        }
      } else {
        if (isVersion20) {
          await addItemToWishlist({
            Tapcart,
            integrations: tapcartData?.integrations,
            product: {
              id: product?.id,
              variants: product?.variants,
            },
          })
        } else {
          legacyWishlist.addToWishlist(product)
        }
      }
    },
    [
      favorited,
      isVersion20,
      __tapcartDashboard,
      product?.id,
      Tapcart?.action,
      legacyWishlist,
      tapcartData?.integrations,
    ]
  )

  const { openQuickAddDrawer } = useQuickAdd() || {
    openQuickAddDrawer: () => {},
  }
  const onQuickAdd = React.useCallback(
    (product) => {
      cacheProduct?.(product)
      if (product?.variants?.length > 1) {
        openQuickAddDrawer(product)
      } else if (product?.variants?.length === 1) {
        addToCart({
          lineItems: [
            {
              variantId:
                product?.variants?.[0]?.id?.split(
                  "gid://shopify/ProductVariant/"
                )[1] || product?.variants?.[0]?.id,
              quantity: 1,
            },
          ],
          cartAttributes: [],
        })
      }
    },
    [addToCart, openQuickAddDrawer, cacheProduct]
  )

  const cheapestVariant = React.useMemo(
    () => getCheapestProductFromVariants(product?.variants),
    [product?.variants]
  )

  const productBadges = React.useMemo(
    () =>
      getBadgesForProductFn(
        tapcartData?.["product-badges"]?.plp,
        product?.tags
      ),
    [tapcartData, product?.tags]
  )

  const showSoldOutBadge =
    !product?.availableForSale &&
    (!componentConfig?.quickAdd?.enabled || componentConfig?.dealBadge?.enabled)

  const showDealBadge = componentConfig?.dealBadge?.enabled

  const imageSwipeEnabled = React.useMemo(() => {
    return componentConfig?.image?.allowSwipeable && product?.images?.length > 1
  }, [componentConfig?.image, product?.images])

  let initialImageIndex = 0
  let hasPreferredInitialIndex = false

  if (collectionUsesDynamicImageByAltText) {
    let altTextImageIndex = product?.images?.findIndex(
      (image) => image.altText === collectionUsesDynamicImageByAltText
    )
    if (altTextImageIndex !== -1) {
      initialImageIndex = altTextImageIndex
      hasPreferredInitialIndex = true
    }
  }

  if (
    !hasPreferredInitialIndex &&
    collectionUsesDynamicImageByLowestCostVariant
  ) {
    let cheapestVariantImageIndex = product?.images?.findIndex(
      (image) => image.url === cheapestVariant?.image?.url
    )
    if (cheapestVariantImageIndex !== -1) {
      initialImageIndex = cheapestVariantImageIndex
      hasPreferredInitialIndex = true
    }
  }

  if (!hasPreferredInitialIndex && product?.featuredImage) {
    const featuredImageIndex = product?.images?.findIndex(
      (image) => image.url === product?.featuredImage?.url
    )
    if (featuredImageIndex !== -1) {
      initialImageIndex = featuredImageIndex
      hasPreferredInitialIndex = true
    }
  }

  const productImageBorderRadiusStyle = React.useMemo(
    () => ({
      borderTopLeftRadius: `${componentConfig?.image?.cornerRadius}px`,
      borderTopRightRadius: `${componentConfig?.image?.cornerRadius}px`,
      borderBottomLeftRadius: `${
        componentConfig?.quickAdd?.enabled &&
        componentConfig?.quickAdd?.position === "above"
          ? "0px"
          : componentConfig?.image?.cornerRadius
      }px`,
      borderBottomRightRadius: `${
        componentConfig?.quickAdd?.enabled &&
        componentConfig?.quickAdd?.position === "above"
          ? "0px"
          : componentConfig?.image?.cornerRadius
      }px`,
    }),
    [componentConfig?.image, componentConfig?.quickAdd]
  )

  const productImageSize = React.useMemo(() => {
    // If passed an imageWidth, use that for Image size (takes precedence)
    if (imageWidth) return imageWidth

    // If rendered within a grid (i.e. PLP)
    if (disableImageSize) {
      return undefined
    }

    // Should always be defined
    const imageSize = componentConfig?.image?.imageSize
    if (imageSize) return `${imageSize}px`

    // Default to contained width if necessary
    return undefined
  }, [disableImageSize, componentConfig?.image, imageWidth])

  const badgeSize = "plp-layout-small" // Use small badge size regardless of columns displayed

  const getOpenProductPayload = () => {
    const currentImageIndex =
      // Only consider the on-screen image if the product even has images
      product?.images?.length > 0
        ? carouselApi
          ? carouselApi.selectedScrollSnap()
          : initialImageIndex
        : null

    const selectedVariant =
      product?.variants?.reduce((cheapest, variant) => {
        // Only care about variants that match the image on screen
        // and in stock
        if (
          (currentImageIndex !== null &&
            variant?.image?.url !==
              product?.images?.[currentImageIndex]?.url) ||
          !variant?.availableForSale
        ) {
          return cheapest
        }

        // Find the cheapest one that's both in stock & on screen ^^^
        if (!cheapest || +variant?.price?.amount < +cheapest?.price?.amount) {
          return variant
        }

        return cheapest
        // Default to the already calculated cheapest variant
      }, cheapestVariant) || cheapestVariant

    return {
      productId,
      variantId:
        selectedVariant?.id?.split("gid://shopify/ProductVariant/")[1] ||
        selectedVariant?.id,
    }
  }

  const [productOpenIsThrottled, throttledProductOpen] = React.useMemo(
    () =>
      throttle(() => {
        cacheProduct?.(product)
        return openProduct?.(getOpenProductPayload())
      }, 1000),
    [openProduct, cacheProduct, product]
  )

  // #endregion =-=-=-= END PRODUCT CARD VARIABLES =-=-=-=

  // #region =-=-=-= PRODUCT CARD COMPONENTS =-=-=-=

  function QuickAdd() {
    const quickAddConfig = componentConfig.quickAdd

    if (!quickAddConfig?.enabled) return null

    return (
      <Button
        className={cn(
          "outline-0",
          { "justify-start": quickAddConfig.textAlignment === "left" },
          { "justify-end": quickAddConfig.textAlignment === "right" },
          { "justify-center": quickAddConfig.textAlignment === "center" },
          { "shadow-primary": quickAddConfig.shadow }
        )}
        labelClassName={cn("outline-0", {
          uppercase: quickAddConfig.uppercase,
        })}
        labelStyle={{
          fontFamily: quickAddConfig.font.family,
          fontSize: quickAddConfig.size,
          fontWeight: quickAddConfig.font.weight,
          color: product?.availableForSale
            ? getColor(quickAddConfig.defaultTextColor)
            : getColor(quickAddConfig.soldOutTextColor),
          lineHeight: "130%",
        }}
        style={{
          ...(quickAddConfig?.position === "below" && {
            borderTopLeftRadius: `${quickAddConfig.cornerRadius}px`,
            borderTopRightRadius: `${quickAddConfig.cornerRadius}px`,
          }),
          borderBottomLeftRadius: `${quickAddConfig.cornerRadius}px`,
          borderBottomRightRadius: `${quickAddConfig.cornerRadius}px`,
          columnGap: "8px",
          ...getPaddingStyle(quickAddConfig.padding),
          ...(product?.availableForSale
            ? {
                backgroundColor: getColor(
                  quickAddConfig.defaultBackgroundColor
                ),
                borderColor: getColor(quickAddConfig.defaultBorderColor),
              }
            : {
                backgroundColor: getColor(
                  quickAddConfig.soldOutBackgroundColor
                ),
                borderColor: getColor(quickAddConfig.soldOutBorderColor),
              }),
        }}
        variant="quickadd"
        size="default"
        disabled={product?.availableForSale === false}
        iconUrl={
          product?.availableForSale
            ? quickAddConfig.defaultIcon.url
            : quickAddConfig.soldOutIcon.url
        }
        iconClassName="mr-2"
        iconColor={getColor(
          product?.availableForSale
            ? quickAddConfig.defaultTextColor
            : quickAddConfig.soldOutTextColor
        )}
        onClick={(e) => {
          e.stopPropagation()
          Tapcart?.action?.("trigger/haptic")
          onQuickAdd(product)
        }}
      >
        {product?.availableForSale
          ? quickAddConfig.defaultText
          : quickAddConfig.soldOutText}
      </Button>
    )
  }

  function ProductDetails() {
    // #region =-=-=-= PRODUCT DETAILS COMPONENTS =-=-=-=
    function ProductDetailsBadge() {
      const productBadge = productBadges.find(
        (badge) => badge.verticalPosition === "below"
      )
      const showProductDetailsBadge = !showSoldOutBadge && productBadge
      if (!showProductDetailsBadge) return null
      return (
        <div
          className={cn("mt-2 w-full flex justify-start", {
            "justify-end": productBadge.horizontalPosition === "end",
          })}
        >
          <Badge
            size={badgeSize}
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
      )
    }

    function ProductDealBadge() {
      const dealBadge = componentConfig.dealBadge
      if (!dealBadge) return null

      return (
        <div
          className={cn("flex items-center justify-center")}
          style={{
            marginBottom: "-10px",
          }}
        >
          <Badge
            size="plp-layout-small"
            alignment="center"
            cornerRadius="rounded"
            backgroundColor="text-buttonColors-primaryText"
            fontColor="text-buttonColors-secondaryText"
            style={{
              borderRadius: "38px",
              minWidth: "85%",
              maxWidth: "85%",
            }}
            className={cn(
              "text-xs font-semibold px-4 py-2 w-auto whitespace-nowrap -translate-y-1/2"
            )}
          >
            {dealBadge.expiresText}
          </Badge>
        </div>
      )
    }

    function ProductDetailsTitle() {
      const productTitleConfig = componentConfig.productTitle

      if (!productTitleConfig?.enabled) return null

      return (
        <div className="mt-2">
          <Text
            type="body-secondary"
            className={cn(
              { uppercase: productTitleConfig.uppercase },
              {
                "text-left": productTitleConfig.textAlignment === "left",
              },
              {
                "text-right": productTitleConfig.textAlignment === "right",
              },
              {
                "text-center": productTitleConfig.textAlignment === "center",
              },
              {
                "line-clamp-1": !productTitleConfig.wrapText,
                "line-clamp-2": productTitleConfig.wrapText,
              }
            )}
            style={{
              fontFamily: productTitleConfig.font.family,
              fontWeight: productTitleConfig.font.weight,
              fontSize: productTitleConfig.size,
              color: getColor(productTitleConfig.color),
              ...(productTitleConfig.wrapText
                ? { overflowWrap: "anywhere" }
                : {}),
            }}
          >
            {product?.title}
          </Text>
        </div>
      )
    }

    function ProductDetailsPriceAndFavorite() {
      const favoritesConfig = componentConfig.favorites
      const isFavoritesEnabled = isFavoriteIntegrationEnabled(
        tapcartData?.integrations || []
      )
      const priceConfig = componentConfig.price
      return (
        <div
          className={cn(
            "relative flex flex-row w-full gap-2 justify-end items-center",
            { "justify-start": priceConfig?.textAlignment === "left" },
            { "justify-end": priceConfig?.textAlignment === "right" },
            { "justify-center": priceConfig?.textAlignment === "center" }
          )}
        >
          {priceConfig?.enabled && (
            <div className="mt-1">
              <Price
                {...formattedPrice}
                priceRanges={usePriceRanges}
                currency={cheapestVariant?.price?.currencyCode || "USD"}
                locale={tapcartData?.currency?.locale || "en-US"}
                textAlignment={priceConfig?.textAlignment}
                hideZeroCents={priceConfig?.hideZeroCents}
                standardStyles={{
                  fontFamily: priceConfig?.standardFont?.family,
                  fontWeight: priceConfig?.standardFont?.weight,
                  fontSize: priceConfig?.standardSize,
                  color: getColor(priceConfig?.standardColor),
                }}
                saleStyles={{
                  fontFamily: priceConfig?.saleFont?.family,
                  fontWeight: priceConfig?.saleFont?.weight,
                  fontSize: priceConfig?.saleSize,
                  color: getColor(priceConfig?.saleColor),
                }}
                strikeThroughStyles={{
                  fontFamily: priceConfig?.strikeThroughFont?.family,
                  fontWeight: priceConfig?.strikeThroughFont?.weight,
                  fontSize: priceConfig?.strikeThroughSize,
                  color: getColor(priceConfig?.strikeThroughColor),
                }}
              />
            </div>
          )}
          {favoritesConfig?.enabled &&
            isFavoritesEnabled &&
            favoritesConfig?.position === "below-image-on-right" && (
              <div className="w-8 h-8 flex items-center justify-center">
                <Favorite
                  selected={favorited}
                  onClick={(e) => {
                    handleFavoriteClick(e, product)
                  }}
                  size="small"
                  iconUrl={
                    favorited
                      ? favoritesConfig?.favoritedIcon?.url
                      : favoritesConfig?.unfavoritedIcon?.url
                  }
                  cornerRadius={favoritesConfig?.cornerRadius}
                  layoutType={favoritesConfig?.position}
                  favoriteFillColor={getColor(favoritesConfig?.favoritedColor)}
                  disabledFillColor={getColor(
                    favoritesConfig?.unfavoritedColor
                  )}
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
      )
    }
    // #endregion =-=-=-= PRODUCT DETAILS COMPONENTS =-=-=-=
    return (
      <div
        className="w-full flex-col gap-0 cursor-pointer"
        onClick={throttledProductOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            throttledProductOpen()
          }
        }}
        role="button"
        tabIndex={0}
      >
        <ProductDetailsBadge />
        <ProductDealBadge />
        <ProductDetailsTitle />
        <ProductDetailsPriceAndFavorite />
      </div>
    )
  }

  // Optionally override the default QuickAdd component for one defined at the block level
  const QuickAddComponent = componentOverrides?.quickAdd ? (
    componentOverrides.quickAdd
  ) : (
    <QuickAdd />
  )

  // #endregion =-=-=-= END PRODUCT CARD COMPONENTS =-=-=-=

  if (!product || typeof product !== "object") {
    console.warn(
      `ProductCard: product is missing or invalid: ${JSON.stringify(product)}`
    )
    return null
  }

  return (
    <div
      ref={loadingRef}
      style={{
        height: "100%",
        // Don't apply default productImageSize if imageWidth is passed
        width: imageWidth ? undefined : productImageSize,
      }}
    >
      <div className="w-full h-full product-card">
        <div className="product-clickable">
          <ProductImage
            product={product}
            componentConfig={componentConfig}
            imageSwipeEnabled={imageSwipeEnabled}
            tapcartData={tapcartData}
            productImageSize={productImageSize}
            isEagerLoad={eagerLoadImages}
            productBadges={productBadges}
            badgeSize={badgeSize}
            isSoldOut={!product.availableForSale}
            showSoldOutBadge={showSoldOutBadge}
            showDealBadge={showDealBadge}
            productCardBadgeVariants={productCardBadgeVariants}
            productCardTranslations={productCardTranslations}
            favorited={favorited}
            handleFavoriteClick={handleFavoriteClick}
            productImageBorderRadiusStyle={productImageBorderRadiusStyle}
            productCardFavoriteVariants={productCardFavoriteVariants}
            initialImageIndex={initialImageIndex}
            setCarouselApi={setCarouselApi}
            openProduct={throttledProductOpen}
          />
        </div>
        {componentConfig?.quickAdd?.position === "above" && QuickAddComponent}
        <ProductDetails />
        {componentConfig?.quickAdd?.position === "below" && QuickAddComponent}
      </div>
    </div>
  )
}
