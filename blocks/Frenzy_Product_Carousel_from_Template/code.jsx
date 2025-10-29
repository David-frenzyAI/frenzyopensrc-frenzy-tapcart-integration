import * as React from "react"

import {
  ScrollArea,
  useInfiniteScroll,
  useCollection,
  Button,
  Text,
  getColor,
  Skeleton,
  getBackgroundAndPaddingStyle,
  getButtonProps,
  AspectRatio,
  getTextStyle,
  stringRatioToInt,
  getIdFromGid,
} from "@tapcart/mobile-components"
import { ProductCard } from "@tapcart/app-studio-components"

const MemoizedProductCard = React.memo(ProductCard)

export default function CollectionProductCarousel({
  blockConfig,
  tapcartData,
  pageState,
  useActions,
  useVariables,
  useSearchParams,
}) {
  const searchParams = useSearchParams()
  const variables = useVariables()

  const lang =
    searchParams.get("lang") ||
    pageState.searchParams.locale ||
    pageState.locale
  const country =
    searchParams.get("country") ||
    variables.cart?.currency?.slice(0, 2) ||
    pageState.country

  const productCardImageSize = Number(
    blockConfig.productCard.image.imageSize || 138
  )

  // #region =-=-=-= PRODUCT GRID COMPONENTS =-=-=-=
  function CarouselLoading({
    borderRadius,
    quickAddBorderRadius,
    aspectRatio,
  }) {
    const cardStyle = !blockConfig.productCard.quickAdd.enabled
      ? {
          borderBottomLeftRadius: borderRadius + "px",
          borderBottomRightRadius: borderRadius + "px",
        }
      : {}

    const CarouselLoadingItem = () => (
      <div>
        <div
          className={`relative flex items-center justify-center p-0`}
          style={{ width: productCardImageSize + "px" }}
        >
          {blockConfig.productCard.enabled && (
            <AspectRatio ratio={stringRatioToInt(aspectRatio)}>
              <Skeleton
                className="w-full h-full rounded-none"
                style={{
                  ...cardStyle,
                  borderTopLeftRadius: borderRadius + "px",
                  borderTopRightRadius: borderRadius + "px",
                }}
              />
            </AspectRatio>
          )}
        </div>
        {blockConfig.productCard.quickAdd.enabled && (
          <Skeleton
            className="h-8 w-full rounded-none"
            style={{
              borderBottomLeftRadius: quickAddBorderRadius + "px",
              borderBottomRightRadius: quickAddBorderRadius + "px",
            }}
          />
        )}
        {blockConfig.productCard.productTitle.enabled && (
          <Skeleton className="h-4 w-full mt-2 rounded" />
        )}
        {blockConfig.productCard.price.enabled && (
          <Skeleton className="h-6 w-1/2 mt-2 rounded" />
        )}
      </div>
    )

    return (
      <div className="flex space-x-4">
        {Array(3)
          .fill(0)
          .map((_, index) => (
            <CarouselLoadingItem key={index} />
          ))}
      </div>
    )
  }

  function Header({ header, collectionTitle, titleStyle, buttonProps, style }) {
    return (
      <div className="flex justify-between items-center pb-3" style={style}>
        <Text variant="title" style={titleStyle}>
          {header.title.enabled && collectionTitle}
        </Text>
        {header.callToAction.enabled && (
          <Button
            iconClassName="ml-1"
            iconSize="sm"
            className="p-0"
            {...buttonProps}
          >
            {header.callToAction.text}
          </Button>
        )}
      </div>
    )
  }
  // #endregion =-=-=-= END PRODUCT GRID COMPONENTS =-=-=-=-=
  const { collectionId, itemsShown } = blockConfig

  const webbridgeActions = useActions()

  const appUsesPriceRanges =
    tapcartData?.shopifySettings?.priceRanges?.enabled || false
  const appUsesDynamicImageByAltText =
    tapcartData?.shopifySettings?.dynamicProductSettings?.imageTagVariant
      ?.enabled
  const appUsesDynamicImageByLowestCostVariant =
    tapcartData?.shopifySettings?.dynamicProductSettings?.lowestCostVariant
      ?.enabled

  const {
    specificCollection,
    maxProductCollection,
    loading: collectionLoading,
  } = useCollection({
    apiUrl: pageState.baseAPIURL,
    appId: tapcartData.appId,
    language: lang,
    collectionId: blockConfig?.collectionId || undefined,
    getCollections: !Boolean(blockConfig.collectionId),
    limit: !Boolean(blockConfig.collectionId) ? 1 : undefined,
    fetchMaxProduct: !blockConfig?.collectionId,
  })

  const collection = blockConfig?.collectionId
    ? specificCollection
    : maxProductCollection

  const collectionToFetchID = collectionId || collection?.id

  // limit amount of items returned by infinite scroll
  const { isLoadingMore, isEmpty, ref, products, isLoading } =
    useInfiniteScroll({
      initialData: {
        apiURL: pageState.baseAPIURL + "/products/by-page",
      },
      queryVariables: {
        collectionId: collectionToFetchID,
        appId: tapcartData.appId,
        language: lang,
        country: country,
      },
      direction: "horizontal",
      productLimit: itemsShown,
    })

  let collectionUsesDynamicImageByAltText,
    collectionUsesDynamicImageByLowestCostVariant

  if (collection) {
    collectionUsesDynamicImageByAltText =
      appUsesDynamicImageByAltText && collection?.dynamicImageByAltText?.value
    collectionUsesDynamicImageByLowestCostVariant =
      appUsesDynamicImageByLowestCostVariant &&
      collection?.dynamicImageByLowestCostVariant?.value
  }

  const openProduct = React.useCallback(
    (props) => {
      webbridgeActions.openProduct(props)
    },
    [webbridgeActions]
  )

  const addToCart = React.useCallback(
    (props) => {
      webbridgeActions.addToCart(props)
    },
    [webbridgeActions]
  )

  const openCollection = React.useCallback(
    (collectionId) => {
      webbridgeActions.openCollection({ collectionId })
    },
    [webbridgeActions]
  )
  const { header } = blockConfig
  const { title, callToAction } = header

  // header
  const buttonProps = React.useMemo(
    () => ({
      ...getButtonProps(callToAction),
      iconPosition: "right",
      iconStrokeColor: getColor(callToAction.iconColor),
      variant: "link",
      onClick: () => {
        openCollection(collectionId || getIdFromGid(collection?.id))
      },
    }),
    [callToAction, collectionId, openCollection, collection]
  )
  const titleStyle = React.useMemo(() => getTextStyle(title), [title])

  if (isEmpty && !isLoading && !isLoadingMore && !collectionLoading) {
    return null
  }

  const {
    paddingLeft: containerPaddingLeft,
    paddingRight: containerPaddingRight,
    ...containerStyle
  } = blockConfig.backgroundAndPadding?.enabled
    ? getBackgroundAndPaddingStyle(blockConfig.backgroundAndPadding)
    : undefined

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
          buttonProps={buttonProps}
          collectionTitle={collection?.title}
          style={{
            paddingLeft: containerPaddingLeft,
            paddingRight: containerPaddingRight,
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
            paddingLeft: containerPaddingLeft,
            paddingRight: containerPaddingRight,
          }}
        >
          {!collectionLoading &&
            products.map((product, i) => {
              if (!product || typeof product !== "object") {
                console.warn(
                  "ProductCard: product is missing or invalid",
                  product
                )
                return null
              }

              return (
                <div key={`${product?.handle}_${i}`}>
                  <MemoizedProductCard
                    product={product}
                    componentConfig={blockConfig.productCard}
                    openProduct={openProduct}
                    addToCart={addToCart}
                    index={i}
                    usePriceRanges={appUsesPriceRanges}
                    collectionUsesDynamicImageByAltText={
                      collectionUsesDynamicImageByAltText
                    }
                    collectionUsesDynamicImageByLowestCostVariant={
                      collectionUsesDynamicImageByLowestCostVariant
                    }
                  />
                </div>
              )
            })}
          {isLoadingMore || isLoading || collectionLoading ? (
            <CarouselLoading
              quickAddBorderRadius={
                blockConfig.productCard.quickAdd.cornerRadius
              }
              borderRadius={blockConfig.productCard.image.cornerRadius}
              aspectRatio={blockConfig.productCard.image.imageRatio}
            />
          ) : (
            <div ref={ref} />
          )}
        </div>
      </ScrollArea>
      {/* ***********************
           End of Scrollable Product Carousel Block
           *********************** */}
    </div>
  )
}
