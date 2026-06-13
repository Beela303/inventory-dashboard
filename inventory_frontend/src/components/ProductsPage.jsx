import { useState, useEffect } from 'react';
import API from '/src/api';

export default function ProductsPage({ navigateTo, selectedId, userRole }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState(selectedId ? 'detail' : 'list');
  const [detailData, setDetailData] = useState(null);

  // state models
  const [newSku, setNewSku] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newCostPrice, setNewCostPrice] = useState('');
  const [newSellingPrice, setNewSellingPrice] = useState('');
  const [newReorderLevel, setNewReorderLevel] = useState('');
  const [newImg, setNewImg] = useState(null);
  //const [formData, setFormData] = useState({sku: '', name: '', category: '', cost_price: '', selling_price: '', reorder_level: '', img: ''});
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedId) {
      fetchDetail(selectedId);
    } else {
      setViewMode('list');
      fetchProducts();
    }
  }, [selectedId, search]);

  const fetchProducts = async () => {
    try {
      const res = await API.get(`/inventory/products/?search=${search}`);
      setProducts(res.data);
    } catch (e) { console.error(e); }
  };

  const fetchDetail = async (id) => {
    try {
      const res = await API.get(`/inventory/products/${id}/`);
      setDetailData(res.data);
      setViewMode('detail');
    } catch (e) { console.error(e); }
  };

  /*const categoriesOptions = async () => {
    try {
      const res = await API.get('/inventory/categories/');
      setcategory(res.data);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };*/

  const fetchCategories = async () => {
    const res = await API.get('/inventory/categories/');
    setCategories(res.data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddProducts = async (e) => {
    e.preventDefault();

    if (userRole !== 'admin' && userRole !== 'manager') {
      setError('Permission Denied.');
      return;
    }

    try {
      const fd = new FormData();

      fd.append("sku", newSku);
      fd.append("name", newName);
      fd.append("category", newCategory);
      fd.append("cost_price", newCostPrice);
      fd.append("selling_price", newSellingPrice);
      fd.append("reorder_level", newReorderLevel);

      if (newImg) {
        fd.append("image", newImg);
      }

      await API.post(
        "/inventory/products/",
        fd,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // reset form
      setNewSku('');
      setNewName('');
      setNewCategory('');
      setNewCostPrice('');
      setNewSellingPrice('');
      setNewReorderLevel('');
      setNewImg('');
      setViewMode('list');

      fetchProducts();

    } catch (e) {
      console.error(e);
      console.error(e.response?.data);

      setError(
        JSON.stringify(
          e.response?.data || "Failed to add product."
        )
      );
    }
  };

    if (viewMode === 'add') {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <h3 className="text-lg font-bold text-slate-100 border-b border-slate-800 pb-3 mb-4">Add Products</h3>
        {error && <div className="bg-rose-950/40 border border-rose-800 p-3 rounded-lg text-sm text-rose-400 mb-4">{error}</div>}
        <form onSubmit={handleAddProducts} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">Name</label>
            <input type="text" required className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm outline-none text-slate-200" value={newName} onChange={e => setNewName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">
              SKU
            </label>
            <input
              type="text"
              required
              value={newSku}
              onChange={(e) => setNewSku(e.target.value)}
              className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm text-slate-200"
            />
        </div>
          <div>
                <label className="block text-xs font-semibold text-sky-500 mb-1 uppercase">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="block text-xs font-semibold bg-sky-900 text-white mb-1 uppercase"
                >
                  <option value="">Choose Category</option>

                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">Cost Price</label>
            <input type="number"  className="mt-1 w-full h-10 rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm outline-none text-slate-200 resize-none" value={newCostPrice} onChange={e => setNewCostPrice(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">Selling Price</label>
            <input type="number"  className="mt-1 w-full h-10 rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm outline-none text-slate-200 resize-none" value={newSellingPrice} onChange={e => setNewSellingPrice(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">Reorder Level</label>
            <input type="number" className="mt-1 w-full h-10 rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm outline-none text-slate-200 resize-none" value={newReorderLevel} onChange={e => setNewReorderLevel(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">Image</label>
            <input type="file" accept="image/*" className="mt-1 w-full h-10 rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm outline-none text-slate-200 resize-none" name="image" onChange={(e) => setNewImg(e.target.files[0])}/>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="bg-sky-600 hover:bg-sky-500 text-sm font-semibold px-4 py-2 rounded-lg text-white transition">Save Category</button>
            <button type="button" onClick={() => setViewMode('list')} className="bg-slate-800 hover:bg-slate-700 text-sm px-4 py-2 rounded-lg text-slate-300">Cancel</button>
          </div>
        </form>
      </div>
    );
  }

  if (viewMode === 'detail' && detailData) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <button onClick={() => {setViewMode('list'); setDetailData(null);}} className="text-xs text-sky-500 hover:underline mb-4 block">← Back to Products List</button>
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="w-32 h-32 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-slate-600 overflow-hidden shrink-0">
            {detailData.image ? <img src={detailData.image} alt="" className="w-full h-full object-cover" /> : 'No Thumbnail'}
          </div>
          <div className="space-y-2 w-full">
            <span className="text-xs font-mono text-slate-500">SKU Field: {detailData.sku} | ID: #{detailData.id}</span>
            <h2 className="text-2xl font-bold text-slate-100">{detailData.name}</h2>
            
            <div className="grid gap-3 sm:grid-cols-2 pt-3">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Category</span>
                <button onClick={() => navigateTo('categories', detailData.category)} className="text-sm font-semibold text-sky-400 hover:underline mt-0.5 block text-left">
                  {detailData.category_name || `Category ID #${detailData.category}`}
                </button>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Selling Price</span>
                <span className="text-sm font-semibold text-emerald-400 mt-0.5 block">${detailData.selling_price}</span>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Cost</span>
                <span className="text-sm font-semibold text-emerald-400 mt-0.5 block">${detailData.cost_price}</span>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Stock Left</span>
                <span className="text-sm font-semibold text-slate-300 mt-0.5 block">{detailData.total_stock || 0} units</span>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Minimum Reorder Limit</span>
                <span className="text-sm font-semibold text-amber-500 mt-0.5 block">{detailData.reorder_level} units</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
        <h2 className="text-lg font-bold text-slate-100">PRODUCTS</h2>
        <button onClick={() => setViewMode('add')} className="bg-sky-600 hover:bg-sky-500 text-xs font-semibold px-3 py-1.5 rounded-lg text-white transition flex items-center gap-1.5">
          <span>+</span> ADD PRODUCT
        </button>
      </div>

      <input type="text" placeholder="Filter items by description, SKU ID" className="w-full rounded-lg bg-slate-950 border border-slate-800 px-4 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500 mb-6" value={search} onChange={e => setSearch(e.target.value)} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map(prod => (
          <div key={prod.id} onClick={() => fetchDetail(prod.id)} className="rounded-xl border border-slate-800 bg-slate-950 p-4 hover:border-slate-700 transition cursor-pointer flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center text-xs font-mono text-slate-500">
                <span>{prod.sku}</span>
                <span>ID: #{prod.id}</span>
              </div>
              <h4 className="font-semibold text-slate-200 mt-2 truncate">{prod.name}</h4>
              <p className="text-xs text-slate-500 mt-1">Category: {prod.category_name}</p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-900">
              <span className="text-base font-bold text-sky-400">${prod.selling_price}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                Stock: {prod.total_stock || 0}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
