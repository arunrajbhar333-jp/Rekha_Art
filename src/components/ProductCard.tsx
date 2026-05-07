import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

export function ProductCard({ product, onClick }: ProductCardProps) {
  const images = Array.isArray(product.Images) ? product.Images : [product.Images].filter(Boolean);
  const cover = images[0] || '';
  const count = images.length;

  return (
    <div
      onClick={onClick}
      className="bg-[var(--surface)] rounded-xl overflow-hidden border border-[var(--border)] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group"
    >
      <div className="relative aspect-square overflow-hidden bg-[var(--accent2)]">
        {cover ? (
          <img
            src={cover}
            alt={product.Name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0.3'; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🎨</div>
        )}
        
        <span className="absolute top-2 left-2 bg-white/90 text-[10px] font-bold tracking-wide uppercase px-2 py-1 rounded-full text-[var(--muted)]">
          {product.ID}
        </span>
        
        {count > 1 && (
          <span className="absolute bottom-2 right-2 bg-black/55 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
            <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zm-9-3.5-2.5-3L7 16h10l-3.5-4.5z"/>
            </svg>
            {count}
          </span>
        )}
      </div>
      
      <div className="p-3">
        <div className="text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] mb-1">
          {product.Category || 'Collection'}
        </div>
        <div className="font-['Cormorant_Garamond',serif] text-lg font-semibold text-[var(--ink)] truncate">
          {product.Name}
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-bold">₹{product.Price}</span>
          <button
            onClick={(e) => { e.stopPropagation(); onClick(); }}
            className="w-9 h-9 bg-[var(--accent)] text-white rounded-full flex items-center justify-center hover:bg-[var(--ink)] transition-colors active:scale-90"
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M5 12h14m-7-7 7 7-7 7"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
