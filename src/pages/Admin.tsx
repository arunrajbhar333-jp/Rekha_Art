import { useState, useCallback, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { ImageUploader } from '../components/ImageUploader';
import { Toast } from '../components/Toast';
import type { Product, ImageUpload } from '../types';

interface AdminProps {
  onNavigate: (page: 'gallery' | 'admin') => void;
  scriptUrl: string;
}

const emptyImage: ImageUpload = { file: null, preview: '', base64: '' };

export function Admin({ onNavigate, scriptUrl }: AdminProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'stats'>('upload');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Paintings');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<ImageUpload[]>([
    { ...emptyImage },
    { ...emptyImage },
    { ...emptyImage }
  ]);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ message: string; isError: boolean } | null>(null);
  const [stats, setStats] = useState<Product[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);

  const handleImageChange = useCallback((index: number, image: ImageUpload) => {
    setImages(prev => {
      const newImages = [...prev];
      newImages[index] = image;
      return newImages;
    });
  }, []);

  const loadStats = async () => {
    setLoadingStats(true);
    try {
      const data = await fetch(scriptUrl).then(r => r.json());
      const sorted = data.sort((a: Product, b: Product) => (b.Clicks || 0) - (a.Clicks || 0));
      setStats(sorted);
    } catch (err) {
      setToast({ message: 'Failed to load stats', isError: true });
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'stats') {
      loadStats();
    }
  }, [activeTab]);

  const handlePublish = async () => {
    if (!name.trim() || !price.trim()) {
      setToast({ message: 'Name aur Price required hai!', isError: true });
      return;
    }

    const uploadedImages = images.filter(img => img.base64);
    if (uploadedImages.length === 0) {
      setToast({ message: 'Kam se kam 1 photo upload karein!', isError: true });
      return;
    }

    setUploading(true);

    try {
      // Send images as base64
      const imageData = uploadedImages.map(img => img.base64);

      const res = await fetch(scriptUrl, {
        method: 'POST',
        body: JSON.stringify({
          action: 'add',
          name: name.trim(),
          price: price.trim(),
          images: imageData,
          category,
          desc: description.trim()
        })
      });

      const data = await res.json();

      if (data.status === 'success') {
        setToast({ message: `✓ Published! Product ID: ${data.id}`, isError: false });
        // Reset form
        setName('');
        setPrice('');
        setDescription('');
        setCategory('Paintings');
        setImages([{ ...emptyImage }, { ...emptyImage }, { ...emptyImage }]);
      } else {
        setToast({ message: data.message || 'Kuch galat hua. Dobara try karein.', isError: true });
      }
    } catch (err) {
      setToast({ message: 'Network error. SCRIPT_URL check karein.', isError: true });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="dark min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Navbar isAdmin onNavigate={onNavigate} />
      
      <div className="max-w-lg mx-auto px-5 py-7">
        <p className="text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] mb-4">
          Admin Panel
        </p>
        
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all border ${
              activeTab === 'upload'
                ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:border-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            📤 Upload Product
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all border ${
              activeTab === 'stats'
                ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:border-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            📊 Click Stats
          </button>
        </div>
        
        {/* Upload Panel */}
        {activeTab === 'upload' && (
          <div className="animate-fadeIn">
            {/* Product Info Card */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 mb-5">
              <div className="mb-4">
                <label className="block text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sunset Landscape"
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)] transition-colors"
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] mb-2">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 1500"
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)] transition-colors"
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] mb-2">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)] transition-colors cursor-pointer"
                >
                  <option value="Paintings">Paintings</option>
                  <option value="Sketches">Sketches</option>
                  <option value="Custom Art">Custom Art</option>
                  <option value="Digital Art">Digital Art</option>
                  <option value="General">General</option>
                </select>
              </div>
              
              <div>
                <label className="block text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description…"
                  rows={3}
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)] transition-colors resize-y min-h-[80px]"
                />
              </div>
            </div>
            
            {/* Image Upload Card */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 mb-5">
              <span className="block text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] mb-3">
                📸 Product Images (up to 3)
              </span>
              
              <div className="bg-[var(--surface2)] rounded-xl p-3 mb-4 text-xs text-[var(--muted)] leading-relaxed">
                <p>📱 <strong>Photo 1</strong> = Cover image (gallery mein dikhega)</p>
                <p className="mt-1">🖼️ <strong>Photo 2 & 3</strong> = Extra photos (product detail mein dikhega)</p>
                <p className="mt-2 text-[var(--accent)]">Max size: 5MB per image</p>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <ImageUploader
                  index={0}
                  label="Photo 1"
                  required
                  image={images[0]}
                  onImageChange={handleImageChange}
                />
                <ImageUploader
                  index={1}
                  label="Photo 2"
                  image={images[1]}
                  onImageChange={handleImageChange}
                />
                <ImageUploader
                  index={2}
                  label="Photo 3"
                  image={images[2]}
                  onImageChange={handleImageChange}
                />
              </div>
            </div>
            
            {/* Publish Button */}
            <button
              onClick={handlePublish}
              disabled={uploading}
              className="w-full py-4 bg-[var(--accent)] text-white rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 hover:bg-[#a93226] transition-colors active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? (
                <>
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  Uploading...
                </>
              ) : (
                <>
                  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  Publish Product
                </>
              )}
            </button>
          </div>
        )}
        
        {/* Stats Panel */}
        {activeTab === 'stats' && (
          <div className="animate-fadeIn">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden mb-5">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="text-left text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] p-4">ID</th>
                    <th className="text-left text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] p-4">Name</th>
                    <th className="text-left text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] p-4">₹</th>
                    <th className="text-left text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] p-4">Clicks</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingStats ? (
                    <tr>
                      <td colSpan={4} className="text-center py-12 text-[var(--muted)]">
                        Loading…
                      </td>
                    </tr>
                  ) : stats.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-12 text-[var(--muted)]">
                        No products yet.
                      </td>
                    </tr>
                  ) : (
                    stats.map(product => (
                      <tr key={product.ID} className="border-b border-[var(--border)] last:border-b-0">
                        <td className="p-4 text-sm">{product.ID}</td>
                        <td className="p-4 text-sm">{product.Name}</td>
                        <td className="p-4 text-sm">₹{product.Price}</td>
                        <td className="p-4">
                          <span className="bg-[var(--surface2)] text-[var(--accent)] text-xs font-bold px-3 py-1 rounded-full">
                            {product.Clicks || 0}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            <button
              onClick={loadStats}
              disabled={loadingStats}
              className="w-full py-4 bg-[var(--accent)] text-white rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 hover:bg-[#a93226] transition-colors active:scale-[0.98] disabled:opacity-50"
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path d="M1 4v6h6"/>
                <path d="M3.51 15a9 9 0 1 0 .49-5.15"/>
              </svg>
              Refresh Stats
            </button>
          </div>
        )}
      </div>
      
      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          isError={toast.isError}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
