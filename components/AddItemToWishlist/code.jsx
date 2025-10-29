import * as React from "react"
import {
  Button,
  Text,
  WishlistSelect,
  WishlistSelectItem,
  Wishlist as WishlistComponent,
  SelectorContainer,
  Selectors,
  useProductOptions,
  useProducts,
  getButtonProps,
  getColor,
  getIdFromGid,
  FallbackOnCondition,
  getTextStyle,
  getBackgroundAndPaddingStyle,
} from "@tapcart/mobile-components"
import { productGidFromId } from "packages/tapcart-mobile-components/lib/utils"

// Utility functions for variant selector styling
const isOptionDisabled = (
  selectedOptions,
  optionType,
  optionValue,
  variants
) => {
  return !variants.some(
    (variant) =>
      variant.availableForSale &&
      variant.selectedOptions.every((option) => {
        if (option.name === optionType) {
          return option.value === optionValue
        }
        return selectedOptions[option.name] === option.value
      })
  )
}

const getTextStyleWithAvailability = (textConfig, isSelected, isSoldOut) => {
  const style = getTextStyle(textConfig)
  if (isSelected) {
    if (textConfig.selectedTextColor) {
      style.color = getColor(textConfig.selectedTextColor)
    }
    return style
  }

  if (isSoldOut) {
    if (textConfig.soldOutTextColor) {
      style.color = getColor(textConfig.soldOutTextColor)
    }
    return style
  }

  if (textConfig.unselectedTextColor) {
    style.color = getColor(textConfig.unselectedTextColor)
  }
  return style
}

const getBackgroundAndPaddingStyleWithAvailability = (
  backgroundAndPaddingConfig,
  isSelected,
  isSoldOut
) => {
  const style = getBackgroundAndPaddingStyle(backgroundAndPaddingConfig)
  if (isSelected) {
    if (backgroundAndPaddingConfig.selectedBackgroundColor) {
      style.backgroundColor = getColor(
        backgroundAndPaddingConfig.selectedBackgroundColor
      )
    }
    return style
  }

  if (isSoldOut) {
    if (backgroundAndPaddingConfig.soldOutBackgroundColor) {
      style.backgroundColor = getColor(
        backgroundAndPaddingConfig.soldOutBackgroundColor
      )
    }
    return style
  }

  if (backgroundAndPaddingConfig.unselectedBackgroundColor) {
    style.backgroundColor = getColor(
      backgroundAndPaddingConfig.unselectedBackgroundColor
    )
  }
  return style
}

// Wishlist Login Content - extracted from wishlist-login-drawer
function WishlistLoginContent({ componentConfig, translations, onLoginClick }) {
  // Create login button props using the shared button config approach
  const loginConfig = React.useMemo(
    () => componentConfig?.unauthenticated || {},
    [componentConfig]
  )
  const loginButtonConfig = React.useMemo(() => {
    const config = {
      color: loginConfig.buttonColor || {
        type: "brand-kit",
        value: "buttonColors-primaryText",
      },
      font: loginConfig.buttonFont || { family: "unset", weight: "600" },
      size: loginConfig.buttonSize || 16,
      uppercase: false,
      wrapText: false,
      backgroundColor: loginConfig.buttonBackgroundColor || {
        type: "brand-kit",
        value: "buttonColors-primaryFill",
      },
      borderColor: loginConfig.buttonBorderColor || {
        type: "brand-kit",
        value: "buttonColors-primaryOutlineColor",
      },
      cornerRadius: loginConfig.buttonCornerRadius || 8,
      padding: loginConfig.buttonPadding || {
        top: 12,
        bottom: 12,
        left: 16,
        right: 16,
      },
      iconColor: loginConfig.buttonIconColor || {
        type: "brand-kit",
        value: "buttonColors-primaryText",
      },
      iconDetails: loginConfig.buttonIconDetails || { url: null },
      backgroundShadow: loginConfig.buttonShadow || false,
    }
    if (loginConfig?.buttonLayout === "full") {
      config.width = "100%"
      config.marginLeft = 0
      config.marginRight = 0
    }
    if (loginConfig?.buttonLayout === "left") {
      config.marginLeft = 0
      config.marginRight = "auto"
    }
    if (loginConfig?.buttonLayout === "right") {
      config.marginLeft = "auto"
      config.marginRight = 0
    }
    if (loginConfig?.buttonLayout === "center") {
      config.marginLeft = "auto"
      config.marginRight = "auto"
    }
    return config
  }, [loginConfig])

  const loginButtonProps = React.useMemo(() => {
    const baseProps = getButtonProps(loginButtonConfig)
    return {
      ...baseProps,
      iconStrokeColor: getColor(loginButtonConfig.iconColor),
      style: {
        ...baseProps?.style,
        width: loginButtonConfig.width || baseProps?.style?.width || "100%",
        marginLeft: loginButtonConfig.marginLeft || 0,
        marginRight: loginButtonConfig.marginRight || 0,
        display: "flex",
        alignItems: "center",
      },
    }
  }, [loginButtonConfig])
  // Compute container padding as an array for easy use
  const defaultPadding = [32, 32, 32, 32]
  const containerPadding = loginConfig.containerPadding
    ? [
        loginConfig.containerPadding.top ?? 32,
        loginConfig.containerPadding.right ?? 32,
        loginConfig.containerPadding.bottom ?? 32,
        loginConfig.containerPadding.left ?? 32,
      ]
    : defaultPadding

  const containerStyle = {
    padding: containerPadding.map((v) => `${v}px`).join(" "),
  }

  // Helper to convert positive padding to negative offset for background
  const negativePadding = containerPadding.map((v) => `-${v}px`)

  // Use a simple fade-in with inline style, leveraging CSS transitions
  // No keyframes needed, just transition opacity from 0 to 1 on mount
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    // Trigger fade-in after mount
    setVisible(true)
  }, [])

  const fadeInStyle = {
    opacity: visible ? 1 : 0,
    transition: "opacity 0.6s ease",
    ...containerStyle,
  }

  return (
    <div
      className="flex flex-col items-center justify-center relative"
      style={fadeInStyle}
    >
      {loginConfig.favoritesBackground?.url && (
        // The background is absolutely positioned and set to not scroll with content.
        // We use pointerEvents: "none" to prevent interaction, and overflow: "hidden" to ensure no scrollbars.
        <div
          className="absolute"
          style={{
            top: negativePadding[0],
            right: negativePadding[1],
            bottom: negativePadding[2],
            left: negativePadding[3],
            position: "absolute",
            backgroundImage: `url(${loginConfig.favoritesBackground.url})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            zIndex: 0,
            pointerEvents: "none", // disables pointer events so background can't be scrolled/interacted with
            overflow: "hidden", // ensures no scrollbars appear
          }}
        />
      )}
      <div className="pb-safe empty:pb-0 relative z-10">
        {/** Favorite message with configurable typography */}
        <Text
          className="px-4"
          style={getTextStyle({
            font: loginConfig?.favoriteMessageFont || {
              family: "unset",
              weight: "400",
            },
            size: loginConfig?.favoriteMessageSize,
            textAlignment:
              loginConfig?.favoriteMessageTextAlignment || "center",
            color: loginConfig?.favoriteMessageTextColor,
            uppercase: loginConfig?.favoriteMessageUppercase,
            wrapText: true,
          })}
        >
          {loginConfig?.favoriteMessage ||
            translations["account-create-favorite"] ||
            "Create an account to save your favorites"}
        </Text>
        <div style={{ height: `${loginConfig.contentGap || 16}px` }} />
        <Button className="w-full" onClick={onLoginClick} {...loginButtonProps}>
          {loginConfig.buttonText ||
            translations["account-login-action"] ||
            "Login"}
        </Button>
      </div>
    </div>
  )
}

// Main Wishlist Content - handles all wishlist functionality when authenticated
function WishlistContent({
  productId,
  supportsMultipleLists,
  Tapcart,
  tapcartData,
  pageState,
  translations,
  componentConfig,
  __tapcartDashboard,
}) {
  const nextAppUrl = pageState?.baseAPIURL || ""
  const wishlists = React.useMemo(() => {
    return Tapcart?.variables?.wishlists || []
  }, [Tapcart?.variables?.wishlists])

  // State management
  const [selectedWishlistId, setSelectedWishlistId] = React.useState(
    wishlists[0]?.id || wishlists[0]?._id || null
  )
  const [isLoading, setIsLoading] = React.useState(false)
  const [isSelectOpen, setIsSelectOpen] = React.useState(false)
  const selectorContainerRef = React.useRef(null)
  // Derive selected wishlist from wishlists and selectedWishlistId
  const selectedWishlist = React.useMemo(() => {
    return (
      wishlists.find(
        (w) => w.id === selectedWishlistId || w._id === selectedWishlistId
      ) ?? null
    )
  }, [wishlists, selectedWishlistId])

  // Update selected wishlist when wishlists change
  React.useEffect(() => {
    if (!selectedWishlistId && wishlists[0]) {
      setSelectedWishlistId(wishlists[0].id || wishlists[0]._id)
    }
  }, [wishlists, selectedWishlistId])

  // Fetch product images for wishlist display
  const productIds = React.useMemo(() => {
    return (
      wishlists?.flatMap((wishlist) =>
        wishlist?.items?.[0]?.productId ? [wishlist?.items?.[0]?.productId] : []
      ) || []
    )
  }, [wishlists])

  // Add productId to the list if not already present
  const finalProductIds = React.useMemo(() => {
    if (productId && !productIds.includes(productId)) {
      return [
        ...productIds.map((id) => getIdFromGid(id)),
        getIdFromGid(productId),
      ]
    }
    return productIds
  }, [productId, productIds])

  const { products: allProducts, error } = useProducts(
    finalProductIds.length > 0
      ? {
          productIds: finalProductIds,
          baseURL: __tapcartDashboard
            ? `${nextAppUrl}/${tapcartData?.appId}/api/v1`
            : nextAppUrl,
        }
      : null
  )

  const productsById =
    allProducts
      .map((product) => ({ ...product, id: getIdFromGid(product.id) }))
      ?.reduce((acc, product) => {
        acc[product.id] = product
        return acc
      }, {}) || {}

  const product = productsById[productId] || null

  // Extract variants from product if provided
  const variants = React.useMemo(
    () => product?.variants || [],
    [product?.variants]
  )

  // Use product options hook for variant selection
  const { selectedOptions, handleSelect, selectedVariant } =
    useProductOptions(variants)

  // Add image URLs to wishlists
  const wishlistsWithImages =
    wishlists?.map((wishlist) => {
      const productId = wishlist?.items?.[0]?.productId
      const product = productId ? productsById[productId] : null

      return {
        ...wishlist,
        imageUrl: product?.images?.[0]?.url ?? undefined,
      }
    }) || []

  // Handle creating new wishlist
  const handleCreateNew = async () => {
    if (!Tapcart?.action) {
      console.error("Tapcart action unavailable")
      return
    }

    if (isLoading) return

    setIsLoading(true)

    try {
      if (supportsMultipleLists) {
        await Tapcart.action("screen/open", {
          destination: {
            type: "internal",
            url: "/wishlist-create?source=popover&productId=" + productId,
          },
        })
      }
    } catch (error) {
      console.error("Error creating new wishlist:", error)
    }
  }

  // TS helper for library component typing mismatch
  const WishlistSelectItemAny = /** @type {any} */ (WishlistSelectItem)

  // Handle saving product to selected wishlist
  const handleSave = async () => {
    if (isLoading || !product) return
    if (!Tapcart?.action) {
      console.error("Tapcart action unavailable")
      return
    }

    setIsLoading(true)
    const variantId = getIdFromGid(selectedVariant?.id)

    if (!variantId) {
      console.error("No matching variant found")
      setIsLoading(false)
      return
    }

    if (!selectedWishlist?.id && !selectedWishlist?._id) {
      console.error("No wishlist selected")
      setIsLoading(false)
      return
    }

    try {
      try {
        Tapcart?.action?.("track", {
          name: "wishlistAdd",
          data: product,
        })
      } catch (error) {
        console.error("Error tracking wishlist add:", error)
      }
      await Tapcart.action("wishlist/item/add", {
        productId,
        variantId,
        wishlistId: selectedWishlistId,
      })
      Tapcart.action("app/toast", {
        message: translations["wishlist-added-success"] || "Added to wishlist",
        type: "success",
      })
      await Tapcart?.action?.("go/back", {})
    } catch (error) {
      console.error("Failed to add to wishlist:", error)
      Tapcart.action("app/toast", {
        message:
          translations["generic-toast-error-message"] ||
          "Failed to add to wishlist",
        type: "error",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Create wishlist select style configuration from componentConfig.wishlistSelect
  const wishlistSelectStyleConfig = React.useMemo(() => {
    const wishlistSelectSettings = componentConfig?.wishlistSelect || {}

    return {
      triggerBackgroundColor: wishlistSelectSettings?.triggerBackgroundColor,
      triggerBorderColor: wishlistSelectSettings?.triggerBorderColor,
      triggerCornerRadius: wishlistSelectSettings?.triggerCornerRadius,
      triggerPadding: wishlistSelectSettings?.triggerPadding,
      dropdownIcon: wishlistSelectSettings?.dropdownIcon,
      dropdownIconColor: wishlistSelectSettings?.dropdownIconColor,
      dropdownIconSize: wishlistSelectSettings?.dropdownIconSize,
      contentBackgroundColor: wishlistSelectSettings?.contentBackgroundColor,
      contentBorderColor: wishlistSelectSettings?.contentBorderColor,
      contentCornerRadius: wishlistSelectSettings?.contentCornerRadius,
      contentMaxHeight: wishlistSelectSettings?.contentMaxHeight,
      defaultImageIcon: wishlistSelectSettings?.defaultImageIcon,
      defaultImageBackground: wishlistSelectSettings?.defaultImageBackground,
      defaultImageIconColor: wishlistSelectSettings?.defaultImageIconColor,
      imageLeftBorderRadius: wishlistSelectSettings?.imageLeftBorderRadius,
      imageRightBorderRadius: wishlistSelectSettings?.imageRightBorderRadius,
      itemHoverColor: wishlistSelectSettings?.itemHoverColor,
      itemSelectedColor: wishlistSelectSettings?.itemSelectedColor,
      itemDividerColor: wishlistSelectSettings?.itemDividerColor,
      nameTextColor: wishlistSelectSettings?.nameTextColor,
      nameFont: wishlistSelectSettings?.nameFont,
      nameSize: wishlistSelectSettings?.nameSize,
      countTextColor: wishlistSelectSettings?.countTextColor,
      countFont: wishlistSelectSettings?.countFont,
      countSize: wishlistSelectSettings?.countSize,
      createNewTextColor: wishlistSelectSettings?.createNewTextColor,
      createNewBackgroundColor:
        wishlistSelectSettings?.createNewBackgroundColor,
      createNewBorderColor: wishlistSelectSettings?.createNewBorderColor,
      headerText: wishlistSelectSettings?.headerText,
      headerFont: wishlistSelectSettings?.headerFont,
      headerSize: wishlistSelectSettings?.headerSize,
      headerColor: wishlistSelectSettings?.headerColor,
      headerTextAlignment: wishlistSelectSettings?.headerTextAlignment,
      headerUppercase: wishlistSelectSettings?.headerUppercase,
      placeholderText: wishlistSelectSettings?.placeholderText,
    }
  }, [componentConfig?.wishlistSelect])

  // Create button configuration from componentConfig.button
  const buttonConfig = React.useMemo(() => {
    const buttonSettings = componentConfig?.button || {}
    const config = {
      // Text styling - with defaults for required fields
      color: buttonSettings?.color || {
        type: "brand-kit",
        value: "buttonColors-primaryText",
      },
      font: buttonSettings?.font || { family: "unset", weight: "600" },
      size: buttonSettings?.size || 14,
      uppercase: buttonSettings?.uppercase || false,
      wrapText: false, // Required by TextStyle
      // Background and padding
      backgroundColor: buttonSettings?.backgroundColor || {
        type: "brand-kit",
        value: "buttonColors-primaryFill",
      },
      borderColor: buttonSettings?.borderColor || {
        type: "brand-kit",
        value: "buttonColors-primaryOutlineColor",
      },
      cornerRadius: buttonSettings?.cornerRadius || 8,
      padding: buttonSettings?.padding || {
        top: 12,
        bottom: 12,
        left: 16,
        right: 16,
      },
      // Icon
      iconColor: buttonSettings?.iconColor || {
        type: "brand-kit",
        value: "buttonColors-primaryText",
      },
      iconDetails: buttonSettings?.iconDetails || { url: null },
      // Shadow
      backgroundShadow: buttonSettings?.backgroundShadow || false,
    }

    if (buttonSettings?.buttonLayout === "full") {
      config.width = "100%"
      config.marginLeft = 0
      config.marginRight = 0
    }
    if (buttonSettings?.buttonLayout === "left") {
      config.marginLeft = 0
      config.marginRight = "auto"
    }
    if (buttonSettings?.buttonLayout === "right") {
      config.marginLeft = "auto"
      config.marginRight = 0
    }
    if (buttonSettings?.buttonLayout === "center") {
      config.marginLeft = "auto"
      config.marginRight = "auto"
    }
    return config
  }, [componentConfig?.button])

  // Get button props using the helper function
  const buttonProps = React.useMemo(() => {
    return {
      ...getButtonProps(buttonConfig),
      iconStrokeColor: getColor(buttonConfig.iconColor),
      style: {
        ...getButtonProps(buttonConfig)?.style,
        width: buttonConfig.width || getButtonProps(buttonConfig)?.style?.width,
        marginLeft: buttonConfig.marginLeft || 0,
        marginRight: buttonConfig.marginRight || 0,
      },
    }
  }, [buttonConfig])

  // Create variant selectors configuration from componentConfig.variantSelectors
  const variantSelectorsConfig = React.useMemo(() => {
    const variantSelectorsSettings = componentConfig?.variantSelectors || {}

    return {
      // Label styling
      labelTextStyle: {
        font: variantSelectorsSettings?.labelFont || {
          family: "unset",
          weight: "unset",
        },
        size: variantSelectorsSettings?.labelSize || 16,
        color: variantSelectorsSettings?.labelColor || {
          type: "brand-kit",
          value: "textColors-primaryColor",
        },
        textAlignment: variantSelectorsSettings?.labelTextAlignment || "left",
        uppercase: variantSelectorsSettings?.labelUppercase || false,
        wrapText: false,
      },
      // Selector text styling - flattened for utility function compatibility
      selectorTextStyle: {
        font: variantSelectorsSettings?.textFont || {
          family: "unset",
          weight: "unset",
        },
        size: variantSelectorsSettings?.textSize || 15,
        color: variantSelectorsSettings?.unselectedTextColor || {
          type: "brand-kit",
          value: "textColors-secondaryColor",
        },
        selectedTextColor: variantSelectorsSettings?.selectedTextColor || {
          type: "brand-kit",
          value: "textColors-primaryColor",
        },
        unselectedTextColor: variantSelectorsSettings?.unselectedTextColor || {
          type: "brand-kit",
          value: "textColors-secondaryColor",
        },
        soldOutTextColor: variantSelectorsSettings?.soldOutTextColor || {
          type: "brand-kit",
          value: "stateColors-disabled",
        },
        uppercase: variantSelectorsSettings?.textUppercase || false,
        textAlignment: "left",
        wrapText: false,
      },
      // Selector background and padding - flattened for utility function compatibility
      selectorBackgroundAndPadding: {
        backgroundColor: variantSelectorsSettings?.unselectedBackgroundColor,
        borderColor: variantSelectorsSettings?.unselectedBorderColor || {
          type: "brand-kit",
          value: "coreColors-dividingLines",
        },
        selectedBackgroundColor:
          variantSelectorsSettings?.selectedBackgroundColor,
        unselectedBackgroundColor:
          variantSelectorsSettings?.unselectedBackgroundColor,
        soldOutBackgroundColor:
          variantSelectorsSettings?.soldOutBackgroundColor,
        selectedBorderColor: variantSelectorsSettings?.selectedBorderColor || {
          type: "brand-kit",
          value: "coreColors-brandColorPrimary",
        },
        unselectedBorderColor:
          variantSelectorsSettings?.unselectedBorderColor || {
            type: "brand-kit",
            value: "coreColors-dividingLines",
          },
        soldOutBorderColor: variantSelectorsSettings?.soldOutBorderColor || {
          type: "brand-kit",
          value: "coreColors-dividingLines",
        },
        borderWidth: variantSelectorsSettings?.borderWidth ?? 1,
        cornerRadius: variantSelectorsSettings?.cornerRadius || 4,
        padding: variantSelectorsSettings?.selectorPadding || {
          top: 8,
          bottom: 8,
          left: 16,
          right: 16,
        },
      },
      // Container styling
      containerPadding: variantSelectorsSettings?.containerPadding || {
        top: 16,
        bottom: 16,
        left: 12,
        right: 16,
      },
      containerBackgroundColor:
        variantSelectorsSettings?.containerBackgroundColor,
      containerBorderColor: variantSelectorsSettings?.containerBorderColor || {
        type: "brand-kit",
        value: "coreColors-dividingLines",
      },
      optionGap: variantSelectorsSettings?.optionGap || 10,
      hideSingleVariants: variantSelectorsSettings?.hideSingleVariants || false,
    }
  }, [componentConfig?.variantSelectors])

  const dividerConfig = React.useMemo(() => {
    const dividerSettings = componentConfig?.dividers || {}
    const fallbackColor = {
      type: "brand-kit",
      value: "coreColors-dividingLines",
    }
    const thickness =
      typeof dividerSettings?.thickness === "number"
        ? Math.max(0, dividerSettings.thickness)
        : 1
    const spacing =
      typeof dividerSettings?.spacing === "number"
        ? Math.max(0, dividerSettings.spacing)
        : 16

    return {
      enabled: dividerSettings?.enabled ?? true,
      color: getColor(dividerSettings?.color || fallbackColor),
      thickness,
      spacing,
    }
  }, [componentConfig?.dividers])

  const renderDivider = ({
    prevBottomPadding = 0,
    nextTopPadding = 0,
  } = {}) => {
    if (!dividerConfig.enabled || dividerConfig.thickness <= 0) {
      return null
    }

    const baseSpacing = dividerConfig.spacing
    const paddingDelta = nextTopPadding - prevBottomPadding

    let topMargin = baseSpacing + paddingDelta / 2
    let bottomMargin = baseSpacing - paddingDelta / 2

    if (topMargin < 0) {
      bottomMargin += topMargin
      topMargin = 0
    }

    if (bottomMargin < 0) {
      topMargin += bottomMargin
      bottomMargin = 0
    }

    return (
      <div
        style={{
          height: `${dividerConfig.thickness}px`,
          backgroundColor: dividerConfig.color,
          flexShrink: 0,
          marginTop: `${topMargin}px`,
          marginBottom: `${bottomMargin}px`,
          marginLeft: `-20px`,
          marginRight: `-20px`,
        }}
      />
    )
  }

  // Calculate margin for dropdown expansion
  const minSelectOpenMargin = "180px"
  const shouldAddExtraMargin =
    isSelectOpen && (product?.options?.length ?? 0) < 2

  const getPaddingValue = (value) =>
    typeof value === "number" && !Number.isNaN(value) ? value : 0

  const sections = []

  if (supportsMultipleLists && componentConfig?.wishlistSelect?.enabled) {
    sections.push({
      key: "wishlist-select",
      paddingTop: 0,
      paddingBottom: 0,
      content: (
        <div>
          <WishlistSelect
            defaultValue={selectedWishlistId || undefined}
            onChange={(value) => {
              setSelectedWishlistId(value)
            }}
            onOpenChange={(isOpen) => setIsSelectOpen(isOpen)}
            onCreateNew={handleCreateNew}
            translations={translations}
            styleConfig={wishlistSelectStyleConfig}
          >
            {wishlistsWithImages?.map((wishlist) => (
              <WishlistSelectItemAny key={wishlist?.id} value={wishlist?.id}>
                {({ isTrigger }) => (
                  <WishlistComponent
                    name={wishlist.name}
                    amount={wishlist.items?.length || 0}
                    imgUrl={wishlist.imageUrl}
                    isTrigger={isTrigger}
                    translations={translations}
                    styleConfig={wishlistSelectStyleConfig}
                    headerText={wishlistSelectStyleConfig?.headerText}
                  />
                )}
              </WishlistSelectItemAny>
            ))}
          </WishlistSelect>
          {/* Extra margin for dropdown expansion */}
          <div
            className="transition-[height] duration-300 ease-in-out overflow-hidden"
            style={{
              height: shouldAddExtraMargin ? minSelectOpenMargin : "0px",
            }}
          />
        </div>
      ),
    })
  }

  if (
    product?.variants &&
    product.variants.length > 1 &&
    componentConfig?.variantSelectors?.enabled
  ) {
    product.options
      ?.filter((option) => {
        // Hide single variants if configured
        return !(
          variantSelectorsConfig.hideSingleVariants && option.values.length <= 1
        )
      })
      ?.forEach((option, i) => {
        const paddingTop = getPaddingValue(
          variantSelectorsConfig.containerPadding.top
        )
        const paddingBottom = getPaddingValue(
          variantSelectorsConfig.containerPadding.bottom
        )

        sections.push({
          key: `variant-${option.name || i}`,
          paddingTop,
          paddingBottom,
          content: (
            <div
              style={{
                backgroundColor: variantSelectorsConfig.containerBackgroundColor
                  ? getColor(variantSelectorsConfig.containerBackgroundColor)
                  : undefined,
                padding: `${variantSelectorsConfig.containerPadding.top}px ${variantSelectorsConfig.containerPadding.right}px ${variantSelectorsConfig.containerPadding.bottom}px ${variantSelectorsConfig.containerPadding.left}px`,
                display: "flex",
                flexDirection: "column",
                gap: `${variantSelectorsConfig.optionGap}px`,
              }}
            >
              <Text
                style={getTextStyle(variantSelectorsConfig.labelTextStyle)}
                className="px-1"
              >
                {option.name}
              </Text>
              <SelectorContainer containerRef={selectorContainerRef}>
                {option.values.map((value, j) => {
                  const isSelected = selectedOptions[option.name] === value
                  const isSoldOut = isOptionDisabled(
                    selectedOptions,
                    option.name,
                    value,
                    variants
                  )
                  return (
                    <Selectors
                      label={value}
                      value={value}
                      key={`${value}_${j}`}
                      selected={isSelected}
                      disabled={isSoldOut}
                      onClick={() => handleSelect(option.name, value)}
                      className="transition duration-300 ease-in-out"
                      style={{
                        ...getBackgroundAndPaddingStyleWithAvailability(
                          variantSelectorsConfig.selectorBackgroundAndPadding,
                          isSelected,
                          isSoldOut
                        ),
                        outlineColor: getColor(
                          isSelected
                            ? variantSelectorsConfig
                                .selectorBackgroundAndPadding
                                .selectedBorderColor
                            : isSoldOut
                            ? variantSelectorsConfig
                                .selectorBackgroundAndPadding.soldOutBorderColor
                            : variantSelectorsConfig
                                .selectorBackgroundAndPadding
                                .unselectedBorderColor
                        ),
                        outlineWidth: `${variantSelectorsConfig.selectorBackgroundAndPadding.borderWidth}px`,
                      }}
                      textStyle={{
                        ...getTextStyleWithAvailability(
                          variantSelectorsConfig.selectorTextStyle,
                          isSelected,
                          isSoldOut
                        ),
                        fontSize: `${variantSelectorsConfig.selectorTextStyle.size}px`,
                        fontFamily:
                          variantSelectorsConfig.selectorTextStyle.font
                            .family !== "unset"
                            ? variantSelectorsConfig.selectorTextStyle.font
                                .family
                            : undefined,
                        fontWeight:
                          variantSelectorsConfig.selectorTextStyle.font
                            .weight !== "unset"
                            ? variantSelectorsConfig.selectorTextStyle.font
                                .weight
                            : undefined,
                        textTransform: variantSelectorsConfig.selectorTextStyle
                          .uppercase
                          ? "uppercase"
                          : "none",
                      }}
                    />
                  )
                })}
              </SelectorContainer>
            </div>
          ),
        })
      })
  }

  if (productId && componentConfig?.button?.enabled) {
    sections.push({
      key: "button",
      paddingTop: 16,
      paddingBottom: 16,
      content: (
        <div className="py-4">
          <Button
            className="w-full"
            onClick={handleSave}
            disabled={!selectedVariant}
            loading={isLoading}
            {...buttonProps}
          >
            {componentConfig?.button?.text ||
              translations["quick-add-ctaSave"] ||
              "Save to Wishlist"}
          </Button>
        </div>
      ),
    })
  }

  if (!productId && (!wishlists || wishlists.length === 0)) {
    sections.push({
      key: "empty",
      paddingTop: 32,
      paddingBottom: 32,
      content: (
        <div className="flex flex-col items-center justify-center p-8">
          <Text type="body-primary" className="text-center mb-4">
            {translations["wishlist-empty-message"] || "No wishlists yet"}
          </Text>
          <Button
            onClick={handleCreateNew}
            variant="outline"
            {...buttonProps}
            style={{
              ...buttonProps.style,
              color:
                getColor(wishlistSelectStyleConfig?.createNewTextColor) ||
                buttonProps.style?.color,
            }}
          >
            {componentConfig?.button?.text ||
              translations["wishlist-dropdown-create-list-button"] ||
              "Create New List"}
          </Button>
        </div>
      ),
    })
  }

  return (
    <div className="flex flex-col justify-center">
      {sections.map((section, index) => {
        const previousSection = sections[index - 1]

        return (
          <React.Fragment key={section.key}>
            {index > 0 &&
              renderDivider({
                prevBottomPadding: getPaddingValue(
                  previousSection?.paddingBottom
                ),
                nextTopPadding: getPaddingValue(section.paddingTop),
              })}
            {section.content}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export default function AddItemToWishlist({
  productId,
  supportsMultipleLists = true,
  translations = {},
  tapcartData,
  useTapcart,
  pageState,
  componentConfig = {
    wishlistSelect: {},
    button: {},
    unauthenticated: {},
    dividers: {},
    variantSelectors: {},
  }, // Manifest configuration
  __tapcartDashboard,
}) {
  // Use mock data if available, otherwise fall back to hook
  const Tapcart = useTapcart()
  // Handle wishlist authentication - extracted from wishlist-login-drawer
  const handleWishlistLogin = React.useCallback(() => {
    const isNewCustomerAccountEnabled = tapcartData.integrations.find(
      (integration) =>
        integration.name === "newCustomerAccount" && integration.enabled
    )
    if (!isNewCustomerAccountEnabled) {
      Tapcart.action("screen/open", {
        destination: {
          type: "internal",
          url: "authentication?source=popover&productId=" + productId,
        },
        presentation: {
          transition: "popover",
          style: "default",
          snapPoints: [0.5, 0.75],
        },
        header: {
          visible: false,
        },
      })
      return
    } else {
      Tapcart?.action("authentication/close")
      Tapcart?.action("authentication/open")
    }
    return
  }, [Tapcart])

  // Check if user is authenticated
  const isUserAuthenticated = React.useMemo(() => {
    return !!(
      Tapcart?.variables?.customer?.id || Tapcart?.variables?.customer?.email
    )
  }, [Tapcart?.variables?.customer])

  if (!Tapcart?.variables?.isInitialized && !__tapcartDashboard) {
    return null
  }

  return (
    <div className="w-full z-0">
      <FallbackOnCondition
        condition={!isUserAuthenticated}
        fallback={
          <WishlistLoginContent
            componentConfig={componentConfig}
            translations={translations}
            onLoginClick={handleWishlistLogin}
          />
        }
      >
        <WishlistContent
          supportsMultipleLists={supportsMultipleLists}
          productId={productId}
          Tapcart={Tapcart}
          tapcartData={tapcartData}
          pageState={pageState}
          translations={translations}
          componentConfig={componentConfig}
          __tapcartDashboard={__tapcartDashboard}
        />
      </FallbackOnCondition>
    </div>
  )
}
