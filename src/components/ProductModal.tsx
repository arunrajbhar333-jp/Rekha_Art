import { useState, useEffect } from 'react';
import type { Product, Settings } from '../types';

interface ProductModalProps {
  product: Product;
  settings: Settings;
  onClose: () => void;
}

export function ProductModal({ product, settings, onClose }: ProductModalProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [touchStart, setTouchStart] = useState(0);

  const images = Array.isArray(product.Images) ? product.Images.filter(Boolean) : [product.Images].filter(Boolean);
  if (images.length === 0) images.push('');

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const shiftImage = (dir: number) => {
    setCurrentIdx((prev) => (prev + dir + images.length) % images.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStart;
    if (Math.abs(dx) > 40) shiftImage(dx < 0 ? 1 : -1);
  };

  const upiId = settings.upiId || 'yourupi@bank';
  const qrUrl = settings.qrLink ||
    `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${encodeURIComponent(upiId)}%26pn=RekhaArt%26am=${product.Price}%26cu=INR`;
  const waNum = settings.whatsapp || '919999999999';

  const handleUpiPay = () => {
    window.location.href = `upi://pay?pa=${upiId}&pn=RekhaArt&am=${product.Price}&cu=INR`;
  };

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(`Hi! I've paid for *${product.Name}* (ID: ${product.ID}) — ₹${product.Price}. Sending proof now.`);
    window.open(`https://wa.me/${waNum}?text=${msg}`, '_blank');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn md:items-center"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[var(--surface)] rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-0 animate-slideUp">
        {/* Left: Image Viewer */}
        <div className="p-4 md:p-6 flex flex-col gap-3">
          <div
            className="aspect-square rounded-xl overflow-hidden bg-[var(--accent2)] relative"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={images[currentIdx]}
              alt={product.Name}
              className="w-full h-full object-cover transition-opacity duration-300"
              onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0.2'; }}
            />
            
            {images.length > 1 && (
              <>
                <button
                  onClick={() => shiftImage(-1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/85 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                >
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="m15 18-6-6 6-6"/>
                  </svg>
                </button>
                <button
                  onClick={() => shiftImage(1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/85 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                >
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="m9 18 6-6-6-6"/>
                  </svg>
                </button>
              </>
            )}
          </div>
          
          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIdx(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                    i === currentIdx ? 'border-[var(--accent)]' : 'border-transparent'
                  }`}
                >
                  <img src={url} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          
          {/* Dots */}
          {images.length > 1 && (
            <div className="flex gap-1.5 justify-center">
              {images.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i === currentIdx ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
        
        {/* Right: Info */}
        <div className="p-4 md:p-6 flex flex-col border-t md:border-t-0 md:border-l border-[var(--border)]">
          <button
            onClick={onClose}
            className="self-end w-8 h-8 bg-[#f0ebe5] rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[#e0d5c8] transition-colors mb-3"
          >
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
          
          <div className="text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] mb-1">
            {product.Category || 'Collection'}
          </div>
          <h2 className="font-['Cormorant_Garamond',serif] text-2xl font-semibold text-[var(--ink)] leading-tight">
            {product.Name}
          </h2>
          <div className="text-2xl font-bold text-[var(--accent)] my-3">
            ₹{product.Price}
          </div>
          <p className="text-sm text-[var(--muted)] leading-relaxed flex-1">
            {product.Description || 'Beautiful handcrafted artwork.'}
          </p>
          <div className="text-[11px] text-[var(--muted)] mt-3">
            Product ID: {product.ID}
          </div>
          
          {/* QR Code */}
          <div className="bg-[var(--bg)] border-2 border-dashed border-[var(--border)] rounded-xl p-4 text-center my-4">
            <img src={qrUrl} alt="QR Code" className="w-32 h-32 mx-auto rounded-lg" />
            <p className="text-[10px] font-bold tracking-wider uppercase text-[var(--muted)] mt-2">
              Scan with any UPI app
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-col gap-3 mt-auto">
            <button
              onClick={handleUpiPay}
              className="w-full py-4 bg-[#0070f3] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#005ad4] transition-colors active:scale-[0.98]"
            >
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="m13 2-3 6H5l4 4-1.5 6L13 15l5.5 3-1.5-6 4-4h-5z"/>
              </svg>
              Pay via UPI App
            </button>
            <button
              onClick={handleWhatsApp}
              className="w-full py-4 bg-[#25d366] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#1db954] transition-colors active:scale-[0.98]"
            >
              <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
              </svg>
              Send Payment Proof
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
