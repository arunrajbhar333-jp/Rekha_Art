import { useCallback, useRef } from 'react';
import type { ImageUpload } from '../types';

interface ImageUploaderProps {
  index: number;
  label: string;
  required?: boolean;
  image: ImageUpload;
  onImageChange: (index: number, image: ImageUpload) => void;
}

export function ImageUploader({ index, label, required, image, onImageChange }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size should be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onImageChange(index, {
        file,
        preview: URL.createObjectURL(file),
        base64
      });
    };
    reader.readAsDataURL(file);
  }, [index, onImageChange]);

  const handleRemove = useCallback(() => {
    if (image.preview) {
      URL.revokeObjectURL(image.preview);
    }
    onImageChange(index, { file: null, preview: '', base64: '' });
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, [index, image.preview, onImageChange]);

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[10px] font-semibold tracking-wider uppercase text-[var(--muted)] text-center">
        {label} {required && '*'}
      </span>
      
      <div
        onClick={handleClick}
        className={`aspect-square rounded-xl overflow-hidden cursor-pointer transition-all duration-200 flex items-center justify-center relative group ${
          image.preview
            ? 'border-2 border-solid border-[var(--accent)]'
            : 'border-2 border-dashed border-[var(--border)] hover:border-[var(--muted)] bg-[var(--surface2)]'
        }`}
      >
        {image.preview ? (
          <>
            <img
              src={image.preview}
              alt={`Upload ${index + 1}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="bg-white/90 text-[var(--accent)] p-2 rounded-full hover:bg-white transition-colors"
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M18 6 6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1 p-2 text-center">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="text-[var(--muted)]">
              <path d="M12 5v14m-7-7h14"/>
            </svg>
            <span className="text-[10px] text-[var(--muted)] leading-tight">
              {required ? 'Click to upload' : 'Optional'}
            </span>
          </div>
        )}
      </div>
      
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
