export default function AccountPage({ username, userRole }) {
  
  // Calculate specific mock granular descriptions mapping back to permission view rules
  const getPermissionsList = (userRole) => {
    switch(userRole?.toLowerCase()) {
      case 'admin':
        return ['Complete Master Database Write/Overwrite Access', 'Full Category Modification Capabilities', 'Product Asset Destruction Management Authority', 'Stock Management Reconciliation Clearance'];
      case 'manager':
        return ['Full Product Registry Access', 'Stock Level Allocation Oversight', 'Stock Movement Logging', 'Sales Receipt Generation'];
      default:
        return ['Standard Sales POS Terminal Access', 'Product Sheet Catalog Read-Only Verification View', 'Self Profile Management Audit'];
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-black tracking-wider text-slate-100">ACCOUNT OVERVIEW</h2>
        <p className="text-xs text-slate-500 font-mono mt-1">Your Details</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-950 border border-slate-800/60 p-4">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-500">Account Username</span>
          <span className="text-base font-semibold text-slate-200 mt-1 block font-mono">{username || 'N/A'}</span>
        </div>
        <div className="rounded-xl bg-slate-950 border border-slate-800/60 p-4">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-500">Assigned Profile Role</span>
          <span className="inline-flex items-center rounded-md bg-sky-950/40 border border-sky-800 px-2 py-0.5 text-xs font-bold text-sky-400 uppercase mt-2">
            {userRole || 'cashier'}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase">Effective System Permissions</h4>
        <div className="rounded-xl bg-slate-950 border border-slate-800/60 p-5 space-y-2.5">
          {getPermissionsList(userRole).map((perm, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
              <span className="text-sky-500 text-xs mt-0.5">✔</span>
              <p>{perm}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ⚠️ Access Limitations System Warning Block */}
      <div className="rounded-xl bg-amber-950/20 border border-amber-800/60 p-4 flex gap-3">
        <span className="text-amber-400 font-bold text-lg leading-none">⚠️</span>
        <div className="text-xs text-amber-400/90 leading-relaxed">
          <p className="font-bold uppercase tracking-wider text-amber-400">Database Profile Lock Notice</p>
          <p className="mt-1">
            You do not possess the necessary clearance permissions to modify account usernames, employee email addresses, or system access passwords from this terminal sheet interface.
          </p>
          <p className="mt-1 font-semibold text-slate-400">
            Please file a request with the <span className="text-sky-400 font-mono underline">Super Admin</span> team if your workspace requirements or password keys need modification.
          </p>
        </div>
      </div>
    </div>
  );
}
