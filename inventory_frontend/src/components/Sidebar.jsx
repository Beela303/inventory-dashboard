export default function Sidebar({ currentView, navigateTo }) {
  const menuItems = [
    { id: 'categories', label: 'Categories' },
    { id: 'products', label: 'Products' },
    { id: 'stocks', label: 'Stocks' },
    { id: 'movements', label: 'Stock Movements' },
    { id: 'sales', label: 'Sales' },
    { id: 'low', label: 'Low Stocks' },
  ];

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl flex flex-col justify-between">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-3 mb-4 text-center">
          ADMIN PANEL
        </h3>
        <div className="space-y-1">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
              className={`w-full text-left px-3 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                currentView === item.id || (item.id === 'stock' && currentView === 'stock')
                  ? 'bg-sky-950 border border-sky-800 text-sky-400' 
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
