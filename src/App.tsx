import { useState } from 'react';
import { Gallery } from './pages/Gallery';
import { Admin } from './pages/Admin';

// Google Apps Script URL - Replace with your actual script URL
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzV6AFO9LjDzrWnZ4Fw_Tdz32Ieif2h9MXFjavyrweUw5VM8DVQEYJhJuAx12xdJqePZw/exec";

function App() {
  const [currentPage, setCurrentPage] = useState<'gallery' | 'admin'>('gallery');

  const handleNavigate = (page: 'gallery' | 'admin') => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <>
      {currentPage === 'gallery' ? (
        <Gallery onNavigate={handleNavigate} scriptUrl={SCRIPT_URL} />
      ) : (
        <Admin onNavigate={handleNavigate} scriptUrl={SCRIPT_URL} />
      )}
    </>
  );
}

export default App;
