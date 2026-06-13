import { useState, useEffect } from 'react';
import API from '/src/api';

export default function SalesPage() {
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formMsg, setFormMsg] = useState('');

  // state models
  const [products, setProducts] = useState([]);
  const [newPaymentMethod, setNewPaymentMethod] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [saleItems, setSaleItems] = useState([
    {
      product: '',
      quantity: 1
    }
  ]);  
  const [formData, setFormData] = useState({
    total_amount: '',
    payment_method: 'Cash',
    notes: ''
  });

  useEffect(() => {
    fetchSalesHistory();
  }, [search]);

  const fetchSalesHistory = async () => {
    try {
      const res = await API.get(`/sales/?search=${search}`);
      setSales(res.data);
    } catch (err) {
      console.error("Failed to query sales billing receipts data", err);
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

  const addProductRow = () => {
    setSaleItems([
      ...saleItems,
      {
        product: '',
        quantity: 1
      }
    ]);
  };

  const updateSaleItem = (index, field, value) => {
    const updated = [...saleItems];

    updated[index][field] = value;

    setSaleItems(updated);
  };

  const removeSaleItem = (index) => {
    const updated = saleItems.filter((_, i) => i !== index);

    setSaleItems(updated);
  };

  const handleAddSale = async (e) => {
    e.preventDefault();

    setFormMsg('');

    try {
      const payload = {
        payment_method: formData.payment_method.toLowerCase(),
        notes: formData.notes,
        items: saleItems.map(item => ({
          product: Number(item.product),
          quantity: Number(item.quantity)
        }))
      };

      console.log("SENDING:", payload);

      const response = await API.post('/sales/', payload);
      
      console.log("SUCCESS:", response.data);

      setShowModal(false);

      setSaleItems([
        {
          product: '',
          quantity: 1
        }
      ]);

      setFormData({
        payment_method: 'cash',
        notes: ''
      });

      fetchSalesHistory();

    } catch (err) {
      //console.log("ERROR:", err.response);
      //console.log("ERROR DATA:", err.response?.data);

      setFormMsg(
        JSON.stringify(err.response?.data || err.message)
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-5">
        <h2 className="text-xl font-black tracking-wider text-slate-100">SALES</h2>
        <button 
        onClick={openAddModal}
          className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-sky-500 transition"
        >
          + ADD SALE
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <input 
          type="text" 
          placeholder="Filter invoice log sheets by Invoice ID or cashiers..." 
          className="w-full rounded-lg bg-slate-950 border border-slate-800 px-4 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <p className="text-center py-12 text-sm text-slate-500">Compiling transaction receipts...</p>
        ) : sales.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-xs font-bold uppercase tracking-wider text-sky-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3">Order Invoice ID</th>
                  <th className="px-6 py-3">Cashier Operator</th>
                  <th className="px-6 py-3 text-center">Payment Method</th>
                  <th className="px-6 py-3 text-right">Total Transacted</th>
                  <th className="px-6 py-3 text-right">Issued Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 text-slate-300">
                {sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-900/40">
                    <td className="px-6 py-4 font-mono font-bold text-slate-200">#INV-00{sale.id}</td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-400">{sale.user || 'System'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="rounded bg-slate-900 border border-slate-800 text-slate-300 text-[11px] px-2 py-0.5 font-mono uppercase">
                        {sale.payment_method}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-emerald-400">${sale.total_amount}</td>
                    <td className="px-6 py-4 text-right text-xs text-slate-500">
                      {new Date(sale.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center py-12 text-sm text-slate-500">No transacted receipts found on record.</p>
        )}
      </div>

      {/* Pop-up Transaction Addition Dialog Frame */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100">Log New Sale</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-300 text-lg">×</button>
            </div>
            {formMsg && <div className="rounded bg-rose-950/40 border border-rose-800 p-2 text-xs text-rose-400">{formMsg}</div>}
            
            <form onSubmit={handleAddSale} className="space-y-4 text-sm">
              <div className="space-y-3">
                {saleItems.map((item, index) => (
                  <div
                    key={index}
                    className="border border-slate-800 rounded-lg p-3 space-y-2"
                  >
                    <select
                      required
                      value={item.product}
                      onChange={(e) =>
                        updateSaleItem(
                          index,
                          'product',
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-slate-300"
                    >
                      <option value="">
                        Select Product
                      </option>

                      {products.map((p) => (
                        <option
                          key={p.id}
                          value={p.id}
                        >
                          {p.name} ({p.sku})
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="1"
                      required
                      value={item.quantity}
                      onChange={(e) =>
                        updateSaleItem(
                          index,
                          'quantity',
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-slate-300"
                      placeholder="Quantity"
                    />

                    {saleItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSaleItem(index)}
                        className="text-red-400 text-xs"
                      >
                        Remove Item
                      </button>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addProductRow}
                  className="w-full rounded-lg bg-slate-800 py-2 text-sm hover:bg-slate-700"
                >
                  + Add Another Product
                </button>
              </div>
              
              <select
              value={formData.payment_method}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  payment_method: e.target.value
                })
              }
              className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-slate-300"
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="transfer">Transfer</option>
              </select>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Notes</label>
                <input 
                  type="text" 
                  placeholder="Additional Information..."
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-slate-300 outline-none"
                  value={formData.notes}
                  onChange={(e)=>
                    setFormData({
                      ...formData,
                      notes:e.target.value
                    })
                  }
                />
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
                  Save Sale
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
