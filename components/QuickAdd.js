'use client';
import { useRouter } from 'next/navigation';
import { useCart } from './CartContext';
import { flyToCart } from './FlyToCart';

export default function QuickAdd({ product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const hasVariants = (product.variants || []).length > 0;
  return (
    <button
      className="btn btn-sm"
      onClick={(e) => {
        if (hasVariants) return router.push('/product/' + product.slug);
        flyToCart(e.currentTarget, product.images?.[0]);
        addItem(product);
      }}
    >
      {hasVariants ? 'Choose' : 'Add to Cart'}
    </button>
  );
}