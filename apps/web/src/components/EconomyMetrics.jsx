import React from 'react';
const labels={gdp_index:'GDP index',growth_pct:'Growth',inflation_pct:'Inflation',unemployment_pct:'Unemployment',policy_rate_pct:'Policy rate',debt_gdp_pct:'Debt / GDP',currency_index:'Currency index',confidence_index:'Confidence',credit_index:'Credit',productivity_index:'Productivity'}
export default function EconomyMetrics({state}){if(!state)return null;return <div className="economy-grid">{Object.entries(labels).map(([k,label])=><div className="economy-metric" key={k}><span>{label}</span><strong>{state[k]??'—'}{k.endsWith('_pct')?'%':''}</strong></div>)}</div>}
