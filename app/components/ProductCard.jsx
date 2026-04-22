function ProductCard({product}) {
  const firstVariant = product.variants.nodes[0];
  return (
    <a href={`/products/${product.handle}`} className="product-card">
      {product.featuredImage && (
        <Image
          data={product.featuredImage}
          aspectRatio="1/1"
          sizes="(min-width: 45em) 20vw, 50vw"
        />
      )}
      <div className="product-card__info">
        <h3>{product.title}</h3>
        <Money data={firstVariant.price} />
        {product.techStack && (
          <span className="product-card__tech">
            {product.techStack.value}
          </span>
        )}
        {product.highlightBadge && (
          <span className="product-card__badge">
            {product.highlightBadge.value}
          </span>
        )}
      </div>
    </a>
  );
}