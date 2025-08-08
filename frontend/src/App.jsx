import React, {useEffect, useState} from 'react';
import PortfolioTable from './components/PortfolioTable';
import Charts from './components/Charts';

export default function App(){
  const [holdings, setHoldings] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    async function load(){
      try{
        const [hRes, sRes] = await Promise.all([
          fetch('http://localhost:4000/api/portfolio/holdings'),
          fetch('http://localhost:4000/api/portfolio/summary')
        ]);
        const h = await hRes.json();
        const s = await sRes.json();
        setHoldings(h);
        setSummary(s);
      }catch(err){
        console.error('Failed to load API', err);
      }finally{
        setLoading(false);
      }
    }
    load();
  },[]);

  return (
    <div className="container">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-semibold">WealthManager.online — Portfolio Dashboard</h1>
        <div className="text-sm text-slate-300">Demo • Stylish Tailwind UI</div>
      </header>

      <section className="grid md:grid-cols-3 gap-6 mb-6">
        <div className="card md:col-span-2">
          <h2 className="text-xl font-medium mb-2">Portfolio Overview</h2>
          {loading ? <div>Loading...</div> : summary ? (
            <div className="flex gap-4 flex-wrap">
              <div className="p-4 bg-slate-700 rounded-lg">
                <div className="text-sm">Total Value</div>
                <div className="text-2xl font-bold">₹{summary.totalValue}</div>
              </div>
              <div className="p-4 bg-slate-700 rounded-lg">
                <div className="text-sm">Total Gain/Loss</div>
                <div className={"text-2xl font-bold "+(summary.totalGainLoss>=0?'text-emerald-400':'text-rose-400')}>₹{summary.totalGainLoss}</div>
              </div>
              <div className="p-4 bg-slate-700 rounded-lg">
                <div className="text-sm">Diversification Score</div>
                <div className="text-2xl font-bold">{summary.diversificationScore}</div>
              </div>
            </div>
          ) : <div className="text-rose-400">Failed to load summary</div>}
        </div>
        <div className="card">
          <h3 className="text-lg font-medium mb-2">Top / Worst</h3>
          {summary ? (
            <div>
              <div><strong>Top:</strong> {summary.topPerformer?.symbol} ({summary.topPerformer?.gainPercent}%)</div>
              <div><strong>Worst:</strong> {summary.worstPerformer?.symbol} ({summary.worstPerformer?.gainPercent}%)</div>
              <div className="mt-3 text-sm text-slate-300">Risk: {summary.riskLevel}</div>
            </div>
          ) : <div>—</div>}
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        <div className="card md:col-span-2">
          <h2 className="text-xl mb-3">Holdings</h2>
          <PortfolioTable holdings={holdings} loading={loading} />
        </div>
        <div className="card">
          <h2 className="text-xl mb-3">Charts</h2>
          <Charts holdings={holdings} />
        </div>
      </section>

      <footer className="mt-8 text-sm text-slate-400">Built with ❤️ • Demo data</footer>
    </div>
  );
}