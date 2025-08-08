import React, {useState, useMemo} from 'react';

export default function PortfolioTable({holdings, loading}){
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState({col:'value', dir:'desc'});

  const filtered = useMemo(()=> {
    return holdings.filter(h => (h.symbol + ' ' + h.name).toLowerCase().includes(query.toLowerCase()));
  }, [holdings, query]);

  const sorted = useMemo(()=> {
    const arr = [...filtered];
    arr.sort((a,b) => {
      const A = a[sortBy.col] ?? 0;
      const B = b[sortBy.col] ?? 0;
      if(typeof A === 'string') return sortBy.dir === 'asc' ? A.localeCompare(B) : B.localeCompare(A);
      return sortBy.dir === 'asc' ? A - B : B - A;
    });
    return arr;
  }, [filtered, sortBy]);

  function toggleSort(col){
    setSortBy(s => s.col === col ? {col, dir: s.dir === 'asc' ? 'desc' : 'asc'} : {col, dir:'desc'});
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <input className="w-full p-2 bg-slate-900 border border-slate-700 rounded" placeholder="Search symbol or name" value={query} onChange={e=>setQuery(e.target.value)} />
        <button className="px-3 py-2 bg-emerald-500 rounded" onClick={()=>setQuery('')}>Clear</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="text-slate-300 text-sm sticky top-0">
            <tr>
              <th className="text-left p-2 cursor-pointer" onClick={()=>toggleSort('symbol')}>Symbol</th>
              <th className="text-left p-2" onClick={()=>toggleSort('name')}>Name</th>
              <th className="text-right p-2" onClick={()=>toggleSort('quantity')}>Qty</th>
              <th className="text-right p-2" onClick={()=>toggleSort('currentPrice')}>Current</th>
              <th className="text-right p-2" onClick={()=>toggleSort('value')}>Value</th>
              <th className="text-right p-2" onClick={()=>toggleSort('gainLoss')}>Gain/Loss</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="p-4">Loading...</td></tr>
            ) : sorted.length === 0 ? (
              <tr><td colSpan="6" className="p-4">No holdings found</td></tr>
            ) : sorted.map((h,idx)=>(
              <tr key={idx} className={idx%2===0?'bg-slate-900/20':''}>
                <td className="p-2">{h.symbol}</td>
                <td className="p-2">{h.name}</td>
                <td className="p-2 text-right">{h.quantity}</td>
                <td className="p-2 text-right">₹{h.currentPrice}</td>
                <td className="p-2 text-right">₹{h.value}</td>
                <td className={"p-2 text-right "+(h.gainLoss>=0?'text-emerald-400':'text-rose-400')}>₹{h.gainLoss} ({h.gainLossPercent}%)</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}