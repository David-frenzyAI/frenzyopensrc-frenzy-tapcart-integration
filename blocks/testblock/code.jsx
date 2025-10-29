import * as React from 'react';

import {Text} from '@tapcart/mobile-components';


export default function HelloWorld({
                                       useVariables,
                                       image,
                                       borderSides = []
                                   }) {
    React.useEffect(() => {

        const checkShopifyAndLoadScript = () => {
            if (typeof window !== 'undefined' && !window.Shopify) {
                window.Shopify = {
                    shop: 'lesetscale.myshopify.com',
                };
            }
            if (window.Shopify?.shop &&
                typeof window !== 'undefined' &&
                typeof document !== 'undefined' &&
                typeof document.getElementById === 'function') {
                // if (!document.getElementById('frenzyCDN')) {
                if (!document.getElementById('frenzyCDN')) {
                    const script = document.createElement('script');
                    script.id = 'frenzyCDN';
                    script.defer = true;
                    script.src = 'https://www.helenjon.com/cdn/shop/t/189/assets/bundle.min.js?v=99979179567162434971752238058';

                    script.setAttribute('data-frenzyurl', 'https://search1.frenzyai.click');
                    script.setAttribute('data-frenzyapikey', 'fcb981cc-74ee-42d6-ade0-74a7e580051c');
                    script.setAttribute('data-moneyformat', '$');

                    script.onload = () => {
                        window.FrenzyAI?.init?.();
                    };

                    document.body.appendChild(script);
                } else {
                    window.FrenzyAI?.init?.();
                }
            } else {
                // Retry after delay until Shopify is defined
                setTimeout(checkShopifyAndLoadScript, 100);
            }
        };

        checkShopifyAndLoadScript();
    }, []);
    const borderStyles = getBorderStyle(borderSides);

    function getBorderStyle(sides = []) {
        if (sides.includes('all')) {
            return {border: '2px solid #d65353'};
        }

        return {
            borderTop: sides.includes('top') ? '2px solid #000' : 'none',
            borderRight: sides.includes('right') ? '2px solid #000' : 'none',
            borderBottom: sides.includes('bottom') ? '2px solid #000' : 'none',
            borderLeft: sides.includes('left') ? '2px solid #000' : 'none',
        };
    }

    // const variables = useVariables();
    // const customer = variables?.customer || {}
    const {customer = {}, title} = useVariables?.() || {};
    console.log(customer)
    const containerStyles = {
        padding: '50px 20px',
        margin: '10px',
        textAlign: 'center',
    };
    return (
        <React.Fragment>
            <div style={{...borderStyles, ...containerStyles}}>
                <Text type={'h1'}>Hello {customer?.firstName} block from the CLI!</Text>
                <Text type={'h1'}>Hello Frenzy !!!! </Text>
                <Text type={'h1'}>Good</Text>
                <div style={{display:"flex",justifyContent:"center"}}>
                    {image?.url && (
                        <img src={image.url} alt="Banner" style={{width: '50%', margin: '20px 0'}}/>
                    )}</div>

                <h2>{title}</h2>
                <div
                    className="frenzy_landing_page_carousel_section"
                    ab_test_id="1"
                    config_id="d1c91695-03d3-4d22-8882-2fcdaf5c8ba9"
                >

                </div>
            </div>
        </React.Fragment>
    );
}

