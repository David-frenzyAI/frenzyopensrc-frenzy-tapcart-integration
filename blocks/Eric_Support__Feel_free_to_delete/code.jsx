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
    const [item, setItem] = React.useState();
    React.useEffect(() => {
        const fetchData = async () => {
            const payload =
                {
                    ab_test_id: null,
                    company_id: null,
                    location_id: null,
                    currency: 'USD',
                    country: 'IN',
                    full_description: true,
                    session_id: null,
                    shop: 'lesetscale.myshopify.com',
                    state: null,
                    config_id:'255b876e-1bd0-4a99-af02-4a868954671a',
                    user_id: 'ea129d6e-e524-4513-bbe0-f2922f03bc79',
                }
            try {
                const url = `https://search1.frenzyai.click/landing-page-recs`
                const response = await fetch(url, {
                    method: 'POST', headers: {
                        accept: 'application/json',
                        "x-frenzy-authorization": 'fcb981cc-74ee-42d6-ade0-74a7e580051c',
                        "X-Shop": 'lesetscale.myshopify.com'
                    }, body: JSON.stringify(payload || {})
                });
                const data = await response.json();
                setItem(data?.data)
                console.log('frenzy data',data)
            } catch (err) {

            }
        }
        fetchData()

    }, [])
  return (
    <div>
      <h1>Frenzy Test Demo</h1>
    </div>
  )
}
