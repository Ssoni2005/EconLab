import React from 'react';
export default function MetricCard({label,value}){return <div className="metric-card"><span>{label.replaceAll('_',' ')}</span><strong>{typeof value==='number'?value.toLocaleString(undefined,{maximumFractionDigits:3}):value}</strong></div>}
