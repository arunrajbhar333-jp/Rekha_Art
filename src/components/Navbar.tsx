interface NavbarProps {
  isAdmin?: boolean;
  onNavigate: (page: 'gallery' | 'admin') => void;
}

export function Navbar({ isAdmin, onNavigate }: NavbarProps) {
  return (
    <nav className={`sticky top-0 z-50 backdrop-blur-xl border-b border-[var(--border)] px-4 py-3 flex items-center justify-between ${
      isAdmin ? 'bg-[var(--bg)]/90' : 'bg-[var(--bg)]/90'
    }`}>
      <button
        onClick={() => onNavigate('gallery')}
        className="font-['Cormorant_Garamond',serif] text-2xl font-light text-[var(--ink)] hover:opacity-80 transition-opacity"
      >
        REKHA<span className="text-[var(--accent)] italic">Art.</span>
      </button>
      
      {isAdmin ? (
        <button
          onClick={() => onNavigate('gallery')}
          className="text-[11px] font-semibold tracking-wider text-[var(--muted)] px-4 py-2 border border-[var(--border)] rounded-full hover:text-[var(--ink)] hover:border-[var(--muted)] transition-all"
        >
          ← View Store
        </button>
      ) : (
        <button
          onClick={() => onNavigate('admin')}
          className="text-[11px] font-semibold tracking-wider uppercase text-white bg-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--accent)] transition-colors"
        >
          Admin
        </button>
      )}
    </nav>
  );
}
