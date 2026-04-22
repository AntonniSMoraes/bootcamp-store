import { useLoaderData } from 'react-router';

const AEM_GRAPHQL_URL = import.meta.env.VITE_AEM_GRAPHQL_URL;
const AEM_USER = import.meta.env.VITE_AEM_USER;
const AEM_PASS = import.meta.env.VITE_AEM_PASS;
const AEM_AUTH = btoa(`${AEM_USER}:${AEM_PASS}`);

export async function loader() {
  try {
    const response = await fetch(AEM_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${AEM_AUTH}`,
      },
      body: JSON.stringify({
        query: `{
          bootcampFormList {
            items {
              titulo
              descricao { html }
              preco
              categoria
              stackTecnologico
            }
          }
        }`,
      }),
    });

    if (!response.ok) {
      throw new Error('Falha na resposta do AEM');
    }

    const data = await response.json();
    return {
      products: data.data?.bootcampFormList?.items || [],
      source: 'aem-live',
    };
  } catch (error) {
    console.error('Erro ao buscar AEM:', error);
    return {
      products: [],
      source: 'offline-fallback',
    };
  }
}

export default function About() {
  const { products, source } = useLoaderData();

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif' }}>
      <section style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1>Sobre o Bootcamp 2026</h1>
        <p style={{ fontSize: '1.2rem', color: '#666' }}>
          Treinamento técnico intensivo de 20 dias cobrindo Adobe Commerce,
          Adobe Experience Manager e Shopify.
        </p>
        <span style={{ 
          backgroundColor: source === 'aem-live' ? '#e6f4ea' : '#feeaee', 
          padding: '5px 12px', 
          borderRadius: '20px',
          fontSize: '0.8rem'
        }}>
          Conteúdo gerenciado via AEM ({source})
        </span>
      </section>

      {products.length > 0 ? (
        <section>
          <h2 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
            Produtos em Destaque (via AEM Content Fragments)
          </h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '20px',
            marginTop: '20px'
          }}>
            {products.map((product, index) => (
              <div key={index} style={{ 
                border: '1px solid #ddd', 
                padding: '20px', 
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
              }}>
                <h3 style={{ marginTop: 0 }}>{product.titulo}</h3>
                <div 
                  style={{ color: '#555', fontSize: '0.9rem', marginBottom: '15px' }}
                  dangerouslySetInnerHTML={{ __html: product.descricao?.html }} 
                />
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  fontWeight: 'bold' 
                }}>
                  <span style={{ color: '#2e7d32' }}>
                    R$ {product.preco?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                  <span style={{ 
                    fontSize: '0.7rem', 
                    textTransform: 'uppercase', 
                    background: '#eee', 
                    padding: '2px 8px',
                    borderRadius: '4px' 
                  }}>
                    {product.categoria}
                  </span>
                </div>
                {product.stackTecnologico && (
                  <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#999' }}>
                    Stack: {product.stackTecnologico}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
          Nenhum produto em destaque disponível no momento.
        </div>
      )}
    </div>
  );
}