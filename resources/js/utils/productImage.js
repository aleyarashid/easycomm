export const getProductImageUrl = (product) => {
  if (!product) return null;
  if (product.preview) return `/storage/${product.preview}`;
  const firstThumb = Array.isArray(product.thumbnails)
    ? product.thumbnails.find((t) => t && t.thumbnail)?.thumbnail
    : null;
  return firstThumb ? `/storage/${firstThumb}` : null;
};

export const getProductGallery = (product) => {
  if (!product) return [];
  const items = [];
  const seen = new Set();

  const push = (relPath, label, isPreview = false) => {
    if (!relPath || seen.has(relPath)) return;
    seen.add(relPath);
    items.push({
      path: relPath,
      url: `/storage/${relPath}`,
      label,
      isPreview,
    });
  };

  if (product.preview) {
    push(product.preview, product.product_name || 'Main Preview', true);
  }

  if (Array.isArray(product.thumbnails)) {
    product.thumbnails.forEach((t, idx) => {
      if (t?.thumbnail) {
        push(t.thumbnail, `Thumbnail ${idx + 1}`, false);
      }
    });
  }

  return items;
};
