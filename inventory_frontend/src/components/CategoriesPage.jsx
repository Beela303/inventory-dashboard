import { useState, useEffect } from 'react';
import API from '/src/api';

export default function CategoriesPage({ navigateTo, selectedId, userRole }) {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState(selectedId ? 'detail' : 'list'); // list, detail, add
  const [detailData, setDetailData] = useState(null);
  
  // state models
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [newCategoryImg, setNewCategoryImg] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedId) {
      fetchDetail(selectedId);
    } else {
      setViewMode('list');
      fetchCategories();
    }
  }, [selectedId, search]);

  const fetchCategories = async () => {
    try {
      const res = await API.get(`/inventory/categories/?search=${search}`);

      console.log("Categories response:", res.data);

      setCategories(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDetail = async (id) => {
    try {
      const res = await API.get(`/inventory/categories/${id}/`);
      setDetailData(res.data);
      setViewMode('detail');
    } catch (e) { console.error(e); }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    
    if (userRole !== 'admin' && userRole !== 'manager') {
      setError('Permission Denied.');
      return;
    }

    try {
      const formData = new FormData();

      formData.append('name', newCategoryName);
      formData.append('description', newCategoryDesc);

      if (newCategoryImg) {
        formData.append('image', newCategoryImg);
      }

      await API.post(
        '/inventory/categories/',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setNewCategoryName('');
      setNewCategoryDesc('');
      setNewCategoryImg(null);

      navigateTo('categories');
      //fetchCategories();
      //setViewMode('list');

    } catch (e) {
      console.error(e.response?.data);
      setError(JSON.stringify(e.response?.data));
    }
};

  // Filter local fields fallback tfor searches matching ID or strings
  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || String(c.id) === search
  );

  if (viewMode === 'add') {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <h3 className="text-lg font-bold text-slate-100 border-b border-slate-800 pb-3 mb-4">Add Category</h3>
        {error && <div className="bg-sky-950/40 border border-sky-800 p-3 rounded-lg text-sm text-sky-400 mb-4">{error}</div>}
        <form onSubmit={handleAddCategory} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">Name</label>
            <input type="text" required className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm outline-none text-slate-200" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">Description</label>
            <textarea className="mt-1 w-full h-24 rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm outline-none text-slate-200 resize-none" value={newCategoryDesc} onChange={e => setNewCategoryDesc(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-sky-500">Image</label>
            <input type="file" accept="image/*" className="mt-1 w-full h-10 rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-sm outline-none text-slate-200 resize-none" name="image" onChange={(e) => setNewCategoryImg(e.target.files[0])} />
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
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
          <button onClick={() => navigateTo('categories')} className="text-xs text-sky-500 hover:underline mb-4 block">← Back to Category List</button>
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="w-24 h-24 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center text-slate-600 overflow-hidden shrink-0">
              {detailData.image ? <img src={detailData.image} alt="" className="object-cover w-full h-full" /> : 'No Image'}
            </div>
            <div>
              <span className="text-xs font-mono text-slate-500">ID Reference: #{detailData.id}</span>
              <h2 className="text-2xl font-bold text-slate-100 mt-1">{detailData.name}</h2>
              <p className="text-sm text-slate-400 mt-2">{detailData.description || 'No summary text available.'}</p>
            </div>
          </div>
        </div>
        
        {/* Dynamic linked list configuration matrix */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
          <h3 className="font-bold text-slate-200 mb-4 border-b border-slate-800 pb-2">PRODUCTS IN THIS CATEGORY</h3>
          {detailData.products && detailData.products.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {detailData.products.map(p => (
                <div key={p.id} onClick={() => {navigateTo('products', p.id);}} className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-slate-700 transition cursor-pointer flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-300">{p.name}</span>
                  <span className="text-xs font-mono text-sky-400">${p.selling_price}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-xs text-slate-500 py-2">NO PRODUCTS FOUND UNDER THIS CATEGORY.</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
        <h2 className="text-lg font-bold text-slate-100">CATEGORIES</h2>
        <button onClick={() => setViewMode('add')} className="bg-sky-600 hover:bg-sky-500 text-xs font-semibold px-3 py-1.5 rounded-lg text-white transition flex items-center gap-1.5">
          <span>+</span> ADD CATEGORY
        </button>
      </div>

      <input type="text" placeholder="Filter categories using Name or ID" className="w-full rounded-lg bg-slate-950 border border-slate-800 px-4 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500 mb-6" value={search} onChange={e => setSearch(e.target.value)} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredCategories.map(cat => (
          <div key={cat.id} onClick={() => fetchDetail(cat.id)} className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-md group hover:border-slate-700 transition cursor-pointer flex flex-col justify-between">
            <div className="h-28 bg-slate-900 border-b border-slate-800/50 flex items-center justify-center text-xs text-slate-600 overflow-hidden">
              {cat.image ? <img src={cat.image} alt="" className="w-full h-full object-cover" /> : 'No Cover Picture'}
            </div>
            <div className="p-3 bg-slate-950">
              <p className="text-xs font-mono text-slate-600">ID: #{cat.id}</p>
              <h4 className="font-semibold text-sm text-slate-200 mt-0.5 group-hover:text-sky-400 transition truncate">{cat.name}</h4>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
