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
    React.useEffect(() => {
        if (typeof document.createElement === 'function') {
            const script = document.createElement('script');
            // script.setAttribute('type', 'module');
            // script.setAttribute('defer', '');
            // script.setAttribute('src', 'https://hello-montek.js');
            script.setAttribute('ab_test_id', '1');
            script.setAttribute('config_id', 'd1c91695-03d3-4d22-8882-2fcdaf5c8ba9');

            const targetDiv = document.querySelector('.frenzy_landing_page_carousel_section');
            if (targetDiv) {
                targetDiv.appendChild(script);
            }
        }
    }, []);

  return (
      <div>
          <h1>hello world  test block</h1>
          <h1>This is new section</h1>
      </div>
  )
}
