const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_PATH = path.join(__dirname, 'data', 'stocks.json');

// Helper: safe read JSON
function readStocks(){
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    const arr = JSON.parse(raw);
    return arr;
  } catch(err){
    console.error('Failed to read stocks.json', err);
    return [];
  }
}

function toFixedNumber(x, d=2){ return Math.round((x + Number.EPSILON) * Math.pow(10,d)) / Math.pow(10,d); }

function computeHoldingMetrics(h){
  const quantity = Number(h.quantity) || 0;
  const avgPrice = Number(h.avgPrice) || 0;
  const currentPrice = Number(h.currentPrice) || 0;
  const value = toFixedNumber(quantity * currentPrice, 2);
  const invested = toFixedNumber(quantity * avgPrice, 2);
  const gainLoss = toFixedNumber((currentPrice - avgPrice) * quantity, 2);
  const gainLossPercent = invested === 0 ? 0 : toFixedNumber((gainLoss / invested) * 100, 2);
  return { 
    symbol: h.symbol || h.stockName || '',
    name: h.name || h.stockName || '',
    sector: h.sector || 'Other',
    marketCap: h.marketCap || h.marketCapClass || 'Large',
    quantity, avgPrice, currentPrice, value, gainLoss, gainLossPercent
  };
}

// Root health
app.get('/', (req,res) => {
  res.send('✅ Portfolio API running. Endpoints: /api/portfolio/holdings, /api/portfolio/allocation, /api/portfolio/performance, /api/portfolio/summary');
});

// 1. holdings
app.get('/api/portfolio/holdings', (req, res) => {
  const raw = readStocks();
  const computed = raw.map(computeHoldingMetrics);
  res.json(computed);
});

// 2. allocation
app.get('/api/portfolio/allocation', (req, res) => {
  const computed = readStocks().map(computeHoldingMetrics);
  const total = computed.reduce((s,h)=>s+h.value,0) || 1;
  const bySector = {};
  const byMarketCap = {};
  computed.forEach(h=>{
    bySector[h.sector] = (bySector[h.sector] || 0) + h.value;
    byMarketCap[h.marketCap] = (byMarketCap[h.marketCap] || 0) + h.value;
  });
  const fmt = obj => Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,{value: toFixedNumber(v,2), percentage: toFixedNumber((v/total)*100,2)}]));
  res.json({ bySector: fmt(bySector), byMarketCap: fmt(byMarketCap) });
});

// 3. performance (simple timeline and derived returns)
app.get('/api/portfolio/performance', (req,res) => {
  // static timeline example; ideally this would be computed or come from DB
  const timeline = [
    { date: "2024-01-01", portfolio: 650000, nifty50: 21000, gold: 62000 },
    { date: "2024-03-01", portfolio: 680000, nifty50: 22100, gold: 64500 },
    { date: "2024-06-01", portfolio: 700000, nifty50: 23500, gold: 68000 },
    { date: "2024-09-01", portfolio: 720000, nifty50: 24300, gold: 69500 }
  ];
  const returns = {
    portfolio: { "1month": 2.3, "3months": 8.1, "1year": 15.7 },
    nifty50: { "1month": 1.8, "3months": 6.2, "1year": 12.4 },
    gold: { "1month": -0.5, "3months": 4.1, "1year": 8.9 }
  };
  res.json({ timeline, returns });
});

// 4. summary
app.get('/api/portfolio/summary', (req,res) => {
  const computed = readStocks().map(computeHoldingMetrics);
  const totalValue = computed.reduce((s,h)=>s + h.value, 0);
  const totalInvested = computed.reduce((s,h)=>s + (h.avgPrice * h.quantity), 0);
  const totalGainLoss = toFixedNumber(totalValue - totalInvested,2);
  const totalGainLossPercent = totalInvested === 0 ? 0 : toFixedNumber((totalGainLoss/totalInvested)*100,2);
  const top = computed.reduce((best,h)=> h.gainLossPercent > (best?.gainLossPercent ?? -Infinity) ? h : best, null);
  const worst = computed.reduce((worst_,h)=> h.gainLossPercent < (worst_?.gainLossPercent ?? Infinity) ? h : worst_, null);
  const distinctSectors = new Set(computed.map(h=>h.sector)).size;
  const diversificationScore = toFixedNumber(Math.min(10, distinctSectors * 2), 1);
  const riskLevel = (diversificationScore >= 7 && totalGainLossPercent >= 0) ? 'Moderate' : 'Higher';
  res.json({
    totalValue: toFixedNumber(totalValue,2),
    totalInvested: toFixedNumber(totalInvested,2),
    totalGainLoss,
    totalGainLossPercent,
    topPerformer: top ? { symbol: top.symbol, name: top.name, gainPercent: top.gainLossPercent } : null,
    worstPerformer: worst ? { symbol: worst.symbol, name: worst.name, gainPercent: worst.gainLossPercent } : null,
    diversificationScore,
    riskLevel
  });
});

// Serve frontend static if requested (optional) - not enabled by default
// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('API listening on', PORT));