import { useState, useEffect } from 'react';
import API from '/src/api';

export default function StockPage() {
  const [stocks, setStocks] = useState([]);
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form Field States
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ product: '', movement_type: 'IN', quantity: '', reason: '', warehouse: 'Main' });
  const [formMsg, setFormMsg] = useState('');

  useEffect(() => {
    fetchStockMetrics();
  }, [search, warehouseFilter]);

  const fetchStockMetrics = async () => {
    try {
      let url = `/inventory/stock/?search=${search}`;
      if (warehouseFilter !== 'ALL') {
        url += `&warehouse=${warehouseFilter}`;
      }
      const res = await API.get(url);
      setStocks(res.data);
    } catch (err) {
      console.error("Failed to load active stock sheets", err);
    } finally {
      setLoading(false);
    }
  };
  
  const openAddModal = async () => {
    setShowModal(true);
    try {
      const res = await API.get('/inventory/products/');
      setProducts(res.data);
    } catch (err) {
      console.error("Failed to fetch products", err);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormMsg('');
    try {
      await API.post('/inventory/stock/', {
        product: parseInt(formData.product),
        warehouse: formData.warehouse,
        quantity: parseInt(formData.quantity),
      });
      setShowModal(false);
      setFormData({ product: '', warehouse: 'Main', quantity: '' });
      fetchMovements(); // Refresh table
    } catch(err){
        console.error(err.response?.data);

        setFormMsg(
          JSON.stringify(
              err.response?.data
          )
        );
        }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-5">
        <h2 className="text-xl font-black tracking-wider text-slate-100">STOCKS</h2>
        <button 
          onClick={openAddModal}
          className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-sky-500 transition"
        >
          + ADD STOCK
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Main Content Area */}
        <div className="lg:col-span-9 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <input 
            type="text" 
            placeholder="Search allocations by product name or SKU string..." 
            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-4 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p className="text-center py-12 text-sm text-slate-500">Syncing active floor stock metrics...</p>
          ) : stocks.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900 text-xs font-bold uppercase tracking-wider text-sky-400 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-3">ID</th>
                    <th className="px-6 py-3">SKU & Product Name</th>
                    <th className="px-6 py-3">Warehouse Zone</th>
                    <th className="px-6 py-3 text-right">Available Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-slate-300">
                  {stocks.map((stock) => (
                    <tr key={stock.id} className="hover:bg-slate-900/40">
                      <td className="px-6 py-4 font-mono text-slate-500">#{stock.id}</td>
                      <td className="px-6 py-4 font-medium text-slate-200">
                        <span className="block text-xs font-mono text-slate-500">{stock.product_sku}</span>
                        {stock.product_name}
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-400">{stock.warehouse}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-sky-400">{stock.quantity} Units</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center py-12 text-sm text-slate-500">No active stock entries mapped.</p>
          )}
        </div>

        {/* Sidebar Filters */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase border-b border-slate-800 pb-2">
            Location Filtering
          </h4>
          <div className="space-y-1">
            {['ALL', 'Main'].map((loc) => (
              <button
                key={loc}
                onClick={() => setWarehouseFilter(loc)}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition ${
                  warehouseFilter === loc ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:bg-slate-950 hover:text-slate-200'
                }`}
              >
                {loc === 'ALL' ? 'All Warehouses' : `Zone: ${loc}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Stock Pop-up */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100">Log New Stock</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-300 text-lg">×</button>
            </div>
            {formMsg && <div className="rounded bg-rose-950/40 border border-rose-800 p-2 text-xs text-rose-400">{formMsg}</div>}
            
            <form onSubmit={handleFormSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Product</label>
                <select 
                  required 
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-slate-300 outline-none"
                  value={formData.product}
                  onChange={(e) => setFormData({...formData, product: e.target.value})}
                >
                  <option value="">-- Choose Product Option --</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.sku} - {p.name}</option>)}
                </select>
              </div>              
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Warehouse
                </label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-slate-300 outline-none focus:border-sky-500"
                  value={formData.warehouse}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      warehouse: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Quantity</label>
                  <input 
                    type="number" 
                    required 
                    min="1"
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-slate-300 outline-none"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-500"
                >
                  Save Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
