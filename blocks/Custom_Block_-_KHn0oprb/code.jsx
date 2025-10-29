import React from "react"

export default function HelloWorld({
  useVariables,
  useActions,
  useWishlist,
  useSearchParams,
  useRouter,
  usePathname,
  pageState,
  tapcartData,
  translations,
  useQuickAdd,
}) {
  // #region =-=-=-= PROVIDED UTILITY HOOKS =-=-=-=
  const appStudioContextVariables = useVariables()
  const actions = useActions()
  const wishlist = useWishlist()
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const quickAdd = useQuickAdd()
  // #endregion =-=-=-= END PROVIDED UTILITY HOOKS =-=-=-=-=

  return (
    <div>
      <h1>hello world</h1>
    </div>
  )
}
