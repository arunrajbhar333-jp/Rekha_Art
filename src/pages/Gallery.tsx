import { useState, useEffect, useMemo } from 'react';
import { Navbar } from '../components/Navbar';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import type { Product, Settings } from '../types';

interface GalleryProps {
  onNavigate: (page: 'gallery' | 'admin') => void;
  scriptUrl: string;
}

export function Gallery({ onNavigate, scriptUrl }: GalleryProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings>({ upiId: '', qrLink: '', whatsapp: '' });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, settingsRes] = await Promise.all([
          fetch(scriptUrl).then(r => r.json()),
          fetch(`${scriptUrl}?action=settings`).then(r => r.json())
        ]);
        setProducts(productsRes);
        setSettings(settingsRes);
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [scriptUrl]);

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.Category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCat = activeCategory === 'All' || p.Category === activeCategory;
      const matchQuery = !searchQuery || 
        p.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.Description || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [products, activeCategory, searchQuery]);

  const handleProductClick = async (product: Product) => {
    setSelectedProduct(product);
    // Track click
    try {
      await fetch(scriptUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'track', id: product.ID })
      });
    } catch (e) {
      // Ignore tracking errors
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar onNavigate={onNavigate} />
      
      {/* Hero */}
      <div className="max-w-4xl mx-auto px-6 pt-12 pb-6">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-[var(--accent)] mb-2 block">
          ✦ Handcrafted Collection
        </span>
        <h1 className="font-['Cormorant_Garamond',serif] text-4xl md:text-5xl font-light leading-tight">
          Original Art,<br />
          <em className="text-[var(--accent)]">Delivered to You</em>
        </h1>
      </div>
      
      {/* Search & Filters */}
      <div className="max-w-6xl mx-auto px-6 pb-6">
        <div className="flex items-center gap-3 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3 mb-4 focus-within:border-[var(--accent)] transition-colors">
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-[var(--muted)]">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Search artworks…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 text-xs font-medium px-4 py-2 rounded-full border transition-all ${
                activeCategory === cat
                  ? 'bg-[var(--ink)] text-white border-[var(--ink)]'
                  : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      
      {/* Product Grid */}
      <div className="max-w-6xl mx-auto px-6 pb-20">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-[var(--surface)] rounded-xl border border-[var(--border)] overflow-hidden animate-pulse">
                <div className="aspect-square bg-[#e8e0d8]" />
                <div className="p-3">
                  <div className="h-3 w-1/2 bg-[#e8e0d8] rounded mb-2" />
                  <div className="h-4 w-3/4 bg-[#e8e0d8] rounded mb-3" />
                  <div className="h-4 w-1/3 bg-[#e8e0d8] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 text-[var(--muted)]">
            <div className="text-5xl mb-4">🎨</div>
            <p>No artworks found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.ID}
                product={product}
                onClick={() => handleProductClick(product)}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Product Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          settings={settings}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
