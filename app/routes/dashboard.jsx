import { useLoaderData } from "react-router";

const AEM_GRAPHQL_URL = import.meta.env.VITE_AEM_GRAPHQL_URL;
const COMMERCE_API_URL = import.meta.env.VITE_MAGENTO_API_URL;
const AEM_USER = import.meta.env.VITE_AEM_USER;
const AEM_PASS = import.meta.env.VITE_AEM_PASS;
const AEM_AUTH = btoa(`${AEM_USER}:${AEM_PASS}`);

export async function loader({context}) {
    const results = {
        commerce: {status: 'offline', count: 0},
        aem: {status: 'offline', count: 0},
        shopify: {status: 'offline', count: 0},
    };

    const [commerceResult, aemResult, shopifyResult] = await Promise.allSettled([
        fetchCommerce(),
        fetchAem(),
        fetchShopify(context),
    ]);

    if (commerceResult.status === 'fulfilled') results.commerce = commerceResult.value;
    if (aemResult.status === 'fulfilled') results.aem = aemResult.value;
    if (shopifyResult.status === 'fulfilled') results.shopify = shopifyResult.value;

    return results;
}

async function fetchCommerce() {
    try {
        const res = await fetch(COMMERCE_API_URL);
        if (!res.ok) return { status: 'offline', count: 0 };
        const data = await res.json();
        
        if (data.length > 0) {
            console.log("--- TESTE DE ATRIBUTOS MAGENTO ---");
            console.log("Nome:", data[0].name);
            console.log("Highlight:", data[0].bootcamp_highlight);
            console.log("Tech Stack:", data[0].tech_stack);
        }

        return { status: 'ok', count: data.length };
    } catch (e) { return { status: 'offline', count: 0 }; }
}
async function fetchAem() {
    try {
        const res = await fetch(AEM_GRAPHQL_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${AEM_AUTH}`,
            },
            body: JSON.stringify({
                query: `{ bootcampFormList { items { titulo } } }`,
            }),
        });
        if (!res.ok) return {status: 'offline', count: 0};
        const data = await res.json();
        return { status: 'ok', count: data.data?.bootcampFormList?.items?.length || 0 };
    } catch (e) { return {status: 'offline', count: 0}; }
}

async function fetchShopify(context) {
  try {
    const { storefront } = context;

    if (!storefront) throw new Error("Storefront context not found");

    const data = await storefront.query(`
      query getProductsCount {
        products(first: 10) {
          nodes {
            id
          }
        }
      }
    `);

    return {
      status: 'ok',
      count: data?.products?.nodes?.length || 0
    };
  } catch (error) {
    console.error("Erro Shopify:", error);
    return { status: 'offline', count: 0 };
  }
}

export default function Dashboard() {
    const { commerce, aem, shopify } = useLoaderData();

    return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1 style={{ borderBottom: '2px solid #eee', paddingBottom: '1rem' }}>
                Dashboard de Integração
            </h1>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginTop: '2rem' }}>
                <StatusCard title="Adobe Commerce" data={commerce} color="#EE0000" />
                <StatusCard title="Adobe AEM" data={aem} color="#FF5A5F" />
                <StatusCard title="Shopify Storefront" data={shopify} color="#96BF48" />
            </div>

            <div style={{ marginTop: '3rem', padding: '1rem', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
                <h3>Checklist de Validação - Dia 18</h3>
                <ul>
                    <li>Status Commerce: {commerce.status === 'ok' ? '✅' : '❌'}</li>
                    <li>Status AEM: {aem.status === 'ok' ? '✅' : '❌'}</li>
                    <li>Status Shopify: {shopify.status === 'ok' ? '✅' : '❌'}</li>
                </ul>
            </div>
        </div>
    );
}

function StatusCard({ title, data, color }) {
    const isOnline = data.status === 'ok';
    return (
        <div style={{ 
            border: `2px solid ${isOnline ? color : '#ccc'}`, 
            padding: '1.5rem', 
            borderRadius: '12px',
            backgroundColor: isOnline ? `${color}05` : '#fffafa'
        }}>
            <h3 style={{ color: color, marginTop: 0 }}>{title}</h3>
            <p>Status: <strong style={{ color: isOnline ? 'green' : 'red' }}>
                {isOnline ? 'ONLINE' : 'OFFLINE'}
            </strong></p>
            {isOnline && <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{data.count} Itens</p>}
        </div>
    );
}