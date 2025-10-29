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
        <div style={{ "display": "flex", "flexDirection": "column", "gap": "50px" }}>
            <div>
                <span>pageState</span>
                <pre>{JSON.stringify(pageState, null, 2)}</pre>
            </div>

            <div>
                <span>tapcartData</span>
                <pre>{JSON.stringify(tapcartData, null, 2)}</pre>
            </div>

            <div>
                <span>useVariables</span>
                <pre>{JSON.stringify(appStudioContextVariables, null, 2)}</pre>
            </div>

            
        </div>
    )
}
