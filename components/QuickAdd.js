'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './CartContext';
import { flyToCart } from './FlyToCart';
import { Icon } from './Icons';

export default function QuickAdd({ product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const hasVariants = (product.variants || []).length > 0;
  return (
    <button
      className={'btn btn-sm' + (added ? ' added' : '')}
      onClick={(e) => {
        if (hasVariants) return router.push('/product/' + product.slug);
        flyToCart(e.currentTarget, product.images?.[0]);
        addItem(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      }}
    >
      {added
        ? <span className="btn-added-label"><Icon name="check" size={15} /> Added</span>
        : hasVariants ? 'Choose' : 'Add to Cart'}
    </button>
  );
}