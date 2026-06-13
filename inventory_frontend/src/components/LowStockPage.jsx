import { useState, useEffect } from 'react';
import API from '/src/api';

export default function LowStockPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLowStock();
  }, []);

 const fetchLowStock = async () => {
    try {
      const res = await API.get("/inventory/products/");

      const lowStock = res.data.filter(
        p => (p.total_stock || 0) <= p.reorder_level
      );

      setProducts(lowStock);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="items-center border-b border-slate-800 pb-5">
        <h2 className="text-xl font-black tracking-wider text-slate-100">LOW STOCKS</h2>
      </div>

        {loading ? (
        <p className="text-center py-12 text-sm text-slate-500">Looking for low stocks...</p>
        ) : products.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-xs font-bold uppercase tracking-wider text-sky-400 border-b border-slate-800">
                <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">SKU & Product Name</th>
                <th className="px-6 py-3">Current Stock</th>
                <th className="px-6 py-3 text-right">Reorder Level</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-900 text-slate-300">
                {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-900/40">
                    <td className="px-6 py-4 font-mono text-slate-500">#{product.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-200">
                    <span className="block text-xs font-mono text-slate-500">{product.sku}</span>
                    {product.name}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-400">{product.total_stock || 0}</td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-sky-400">{product.reorder_level}</td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        ) : (
        <p className="text-center py-12 text-sm text-slate-500">No product require restocking.</p>
        )}
      
    </div>
  );
}
