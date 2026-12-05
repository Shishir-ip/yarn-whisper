'use client';
import { useRouter } from 'next/navigation';
import { useCart } from './CartContext';

export default function QuickAdd({ product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const hasVariants = (product.variants || []).length > 0;
  return (
    <button
      className="btn btn-sm"
      onClick={() => hasVariants ? router.push('/product/' + product.slug) : addItem(product)}
    >
      {hasVariants ? 'Choose' : 'Add to Cart'}
    </button>
  );
}