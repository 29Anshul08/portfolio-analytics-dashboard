import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';

const COLORS = ['#06b6d4','#7c3aed','#06d6a0','#f97316','#ef4444','#f59e0b'];

export default function Charts({holdings}){
  const bySector = {};
  holdings.forEach(h=>{
    bySector[h.sector] = (bySector[h.sector] || 0) + h.value;
  });
  const pieData = Object.entries(bySector).map(([k,v])=>({name:k, value: v}));

  const barData = holdings.map(h=>({name: h.symbol, gain: h.gainLoss}));

  return (
    <div className="space-y-4">
      <div style={{width:'100%', height:220}}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40} label>
              {pieData.map((entry, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div style={{width:'100%', height:220}}>
        <ResponsiveContainer>
          <BarChart data={barData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="gain" >
              {barData.map((entry, idx)=>(<Cell key={idx} fill={COLORS[idx % COLORS.length]} />))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}