import { useState } from 'react';
import API from '/src/api.js'; // Fixed path prefix wrapper reference

export default function CheckoutPOS({ cart = [], onUpdateQty, onClearCart }) {
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  // FIXED 1: Safely handles empty cart evaluation and wraps calculations in a number validation block
  const grossTotal = Array.isArray(cart) 
    ? cart.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.price || 0)), 0) 
    : 0;

  const handleCheckout = async () => {
    setLoading(true);
    setStatus({ type: '', text: '' });
    try {
      const payload = {
        payment_method: paymentMethod,
        notes,
        items: cart.map(i => ({ product: i.product, quantity: i.quantity }))
      };
      const res = await API.post('/sales/sales/', payload);
      setStatus({ type: 'success', text: `Invoice Generated! Order #${res.data.id} saved.` });
      onClearCart();
      setNotes('');
    } catch (err) {
      setStatus({ type: 'error', text: 'Transaction rejected. Verify database allocation stock quantities.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl flex flex-col justify-between h-full">
      <div>
        <h3 className="text-lg font-bold text-slate-100 border-b border-slate-800 pb-3">Active Sales Basket</h3>
        {status.text && <div className={`mt-3 rounded-lg p-3 text-xs font-medium ${status.type === 'success' ? 'bg-emerald-950/40 border border-emerald-800 text-emerald-400' : 'bg-rose-950/40 border border-rose-800 text-rose-400'}`}>{status.text}</div>}
        
        <div className="mt-4 space-y-3 divide-y divide-slate-900 overflow-y-auto max-h-[300px] pr-1">
          {/* FIXED 2: Ensured mapping variables loop safely only when arrays possess valid rows */}
          {Array.isArray(cart) && cart.length > 0 ? (
            cart.map(item => {
              const itemPrice = Number(item.price || 0);
              const itemQuantity = Number(item.quantity || 0);
              return (
                <div key={item.product} className="flex justify-between items-center pt-3">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{item.name}</p>
                    <p className="text-xs text-slate-500">${itemPrice.toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-lg bg-slate-950 border border-slate-800 p-1">
                      <button onClick={() => onUpdateQty(item.product, -1)} className="px-2 text-slate-400 font-bold text-sm">-</button>
                      <span className="px-1 text-xs font-bold text-slate-200">{itemQuantity}</span>
                      <button onClick={() => onUpdateQty(item.product, 1)} className="px-2 text-slate-400 font-bold text-sm">+</button>
                    </div>
                    <span className="text-sm font-semibold text-slate-300 w-16 text-right">
                      ${(itemQuantity * itemPrice).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-center text-slate-500 py-6 text-sm">Basket drawer is currently empty.</p>
          )}
        </div>
      </div>

      <div className="mt-6 border-t border-slate-800 pt-4 space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500">Settlement Code</label>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-sm text-slate-300 outline-none focus:border-sky-500">
            <option value="cash">Cash Register</option>
            <option value="card">POS Merchant Terminal</option>
            <option value="transfer">Direct Bank Wire</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500">Internal Memo</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full h-16 rounded-lg bg-slate-950 border border-slate-800 p-2 text-sm text-slate-300 outline-none resize-none focus:border-sky-500" placeholder="Receipt notes..." />
        </div>
        <div className="flex justify-between border-t border-slate-800 pt-3 text-base font-bold">
          <span className="text-slate-400">Payable Total</span>
          <span className="text-sky-400">${Number(grossTotal).toFixed(2)}</span>
        </div>
        <button onClick={handleCheckout} disabled={loading || !cart || cart.length === 0} className="w-full rounded-lg bg-sky-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-sky-500 transition disabled:opacity-40">
          {loading ? 'Processing Transaction...' : 'Process Order Ledger'}
        </button>
      </div>
    </div>
  );
}
