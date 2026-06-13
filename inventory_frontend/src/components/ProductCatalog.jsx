import { useState, useEffect } from 'react';
import API from '/src/api.js'; // Fixed path layout configuration string

export default function ProductCatalog({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const fetchProducts = async () => {
    try {
      setErrorMessage('');
      const res = await API.get(`/inventory/products/?search=${search}`);
      
      // Ensure the returned payload data matches an array layout structure
      if (Array.isArray(res.data)) {
        setProducts(res.data);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error("Failed to sync catalog inventory metrics", err);
      setErrorMessage('Database synchronization failed (Server Error 500). Check query fields.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      {/* Search Header Group */}
      <div className="sm:flex sm:items-center sm:justify-between border-b border-slate-800 pb-5">
        <h3 className="text-lg font-bold text-slate-100">Live Item Catalog</h3>
        <input 
          type="text" 
          placeholder="Search by description or SKU..." 
          className="mt-2 sm:mt-0 rounded-lg bg-slate-950 border border-slate-800 px-4 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500 w-full sm:w-64" 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
        />
      </div>

      {/* Error Message Layout Protection */}
      {errorMessage && (
        <div className="mt-4 rounded-lg bg-rose-950/40 border border-rose-800 p-3 text-sm text-rose-400">
          {errorMessage}
        </div>
      )}

      {/* Main Dynamic View Controller */}
      {loading ? (
        <p className="text-slate-500 text-center py-12 text-sm">Streaming active catalog sheets...</p>
      ) : products && products.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((prod) => {
            // Safety default calculation block fallback strings
            const currentStock = Number(prod.total_stock || 0);
            const reorderPoint = Number(prod.reorder_level || 0);
            const isLow = currentStock <= reorderPoint;

            return (
              <div key={prod.id} className="rounded-xl border border-slate-800/80 bg-slate-950 p-5 flex flex-col justify-between hover:border-slate-700 transition">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-mono text-slate-500">{prod.sku}</span>
                    {isLow && (
                      <span className="rounded bg-amber-950/40 border border-amber-800 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        Low Stock Alert
                      </span>
                    )}
                  </div>
                  <h4 className="mt-2 font-semibold text-slate-200">{prod.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">Group: {prod.category_name || 'Unassigned'}</p>
                </div>
                <div className="mt-5 flex items-center justify-between pt-3 border-t border-slate-900">
                  <span className="text-lg font-bold text-sky-400">${Number(prod.selling_price || 0).toFixed(2)}</span>
                  <button 
                    onClick={() => onAddToCart(prod)} 
                    className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
                  >
                    Add to Register
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-slate-500 text-center py-12 text-sm">No products found in system catalog.</p>
      )}
    </div>
  );
}
