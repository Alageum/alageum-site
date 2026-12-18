import ProductIcon from './ProductIcon';
import ProductPhotograph from './ProductPhotograph';
import { getProductPhotograph } from '@/lib/catalog/photography';

// The product page shows the equipment's appearance only: its photo, or the type icon when there is none.
export default function ProductPhotoVisual({ product }) {
  return <div className="product-visual-stack">{getProductPhotograph(product) ? <ProductPhotograph product={product} caption={false}/> : <div className="product-visual"><ProductIcon product={product} size={160}/></div>}</div>;
}
