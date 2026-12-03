import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { crops } from '@agricycle/data/knowledge';
import { dataset, type FarmRecord } from '@agricycle/data/dataset';
import { useTranslation } from 'react-i18next';
import PageIntro from '../components/ui/PageIntro';
import { formatRupees, formatTonnes } from '../lib/format';

type SortKey = keyof FarmRecord;
const pageSize = 50;
const csvCell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;

export default function Explore() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [crop, setCrop] = useState('all');
  const [state, setState] = useState('all');
  const [moisture, setMoisture] = useState('all');
  const [sort, setSort] = useState<{ key: SortKey; direction: 1 | -1 }>({ key: 'quantity_t', direction: -1 });
  const [page, setPage] = useState(0);
  const filtered = useMemo(() => dataset.filter(row => {
    const textMatch = `${row.crop} ${row.state} ${row.district} ${row.residue}`.toLowerCase().includes(query.toLowerCase());
    return textMatch && (crop === 'all' || row.crop === crop) && (state === 'all' || row.state === state) && (moisture === 'all' || row.moisture_class === moisture);
  }).sort((left, right) => {
    const a = left[sort.key]; const b = right[sort.key];
    const result = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));
    return result * sort.direction;
  }), [query, crop, state, moisture, sort]);
  const totalTonnes = filtered.reduce((sum, item) => sum + item.quantity_t, 0);
  const burned = filtered.length ? Math.round(filtered.filter(item => item.current_practice === 'burn').length / filtered.length * 100) : 0;
  const averageIncome = filtered.length ? filtered.reduce((sum, item) => sum + item.income_inr, 0) / filtered.length : 0;
  const insights = useMemo(() => {
    const byState = Object.entries(filtered.reduce<Record<string, number>>((acc, row) => ({ ...acc, [row.state]: (acc[row.state] ?? 0) + row.quantity_t }), {})).sort((a, b) => b[1] - a[1]);
    const byPathway = Object.entries(filtered.reduce<Record<string, number>>((acc, row) => ({ ...acc, [row.chosen_pathway]: (acc[row.chosen_pathway] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
    const averageDistance = filtered.length ? filtered.reduce((sum, row) => sum + row.distance_to_processor_km, 0) / filtered.length : 0;
    const dryShare = filtered.length ? Math.round(filtered.filter(row => row.moisture_class === 'dry').length / filtered.length * 100) : 0;
    const totalIncome = filtered.reduce((sum, row) => sum + row.income_inr, 0);
    return [
      `${filtered.length} synthetic farm records match the current filters.`,
      `${byState[0]?.[0] ?? 'No region'} has the largest represented residue quantity (${formatTonnes(byState[0]?.[1] ?? 0)}).`,
      `${byPathway[0]?.[0] ?? 'No pathway'} is the most frequently selected route in this subset.`,
      `Average distance to processor is ${averageDistance.toFixed(1)} km; ${dryShare}% of records are dry.`,
      `Indicative income totals ${formatRupees(totalIncome)} across this subset; mean per record is ${formatRupees(averageIncome)}.`,
    ];
  }, [filtered, averageIncome]);
  const pathwayDistribution = Object.entries(filtered.reduce<Record<string, number>>((acc, row) => ({ ...acc, [row.chosen_pathway]: (acc[row.chosen_pathway] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([name, count]) => ({ name, count }));
  const moistureRows = ['dry', 'semi-dry', 'wet'].map(level => {
    const rows = filtered.filter(row => row.moisture_class === level);
    const route = Object.entries(rows.reduce<Record<string, number>>((acc, row) => ({ ...acc, [row.chosen_pathway]: (acc[row.chosen_pathway] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])[0];
    return { moisture: level, records: rows.length, route: route?.[0] ?? 'No records' };
  });
  const changeSort = (key: SortKey) => { setPage(0); setSort(current => ({ key, direction: current.key === key ? current.direction === 1 ? -1 : 1 : 1 })); };
  const exportCsv = () => {
    const keys = Object.keys(dataset[0] ?? {}) as (keyof FarmRecord)[];
    const contents = [keys.map(csvCell).join(','), ...filtered.map(row => keys.map(key => csvCell(row[key])).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([contents], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'agricycle-filtered-synthetic-data.csv'; anchor.click(); URL.revokeObjectURL(url);
  };
  return <div className="page"><PageIntro eyebrow="Explore data" title={t('explore.title')} lede={t('explore.lede')} />
    <section className="section">
      <div className="filter-bar"><label className="search-wrap"><Search size={16} /><input className="search-input" value={query} onChange={event => { setPage(0); setQuery(event.target.value); }} placeholder={t('explore.search')} /></label><select aria-label={t('explore.crop')} value={crop} onChange={event => { setPage(0); setCrop(event.target.value); }}><option value="all">{t('explore.crop')}</option>{crops.map(item => <option key={item.id} value={item.name_en}>{item.name_en}</option>)}</select><select aria-label={t('explore.state')} value={state} onChange={event => { setPage(0); setState(event.target.value); }}><option value="all">{t('explore.state')}</option>{[...new Set(dataset.map(item => item.state))].map(item => <option key={item}>{item}</option>)}</select><select aria-label={t('explore.season')} value={moisture} onChange={event => { setPage(0); setMoisture(event.target.value); }}><option value="all">{t('explore.season')}</option>{['dry','semi-dry','wet'].map(item => <option key={item}>{item}</option>)}</select><button className="button secondary" type="button" onClick={exportCsv}><Download size={15} /> {t('explore.export')}</button></div>
      <div className="grid-3 data-summary"><div className="surface"><span className="metric-value">{filtered.length}</span><span className="metric-label">Synthetic records in view</span></div><div className="surface"><span className="metric-value">{formatTonnes(totalTonnes)}</span><span className="metric-label">Represented residue quantity</span></div><div className="surface"><span className="metric-value">{burned}%</span><span className="metric-label">Current practice marked as burn</span></div></div>
      <div className="section-heading compact-heading"><div><p className="eyebrow">Computed from active filters</p><h2>{t('explore.insights')}</h2></div></div>
      <div className="insight-strip">{insights.map((insight, index) => <p key={insight}><b>{String(index + 1).padStart(2, '0')}</b>{insight}</p>)}</div>
      <div className="grid-2 explore-charts"><div className="surface"><h3>Most selected pathways</h3><div role="img" aria-label="Bar chart of most selected pathways in the filtered synthetic dataset"><ResponsiveContainer width="100%" height={250}><BarChart data={pathwayDistribution} layout="vertical"><CartesianGrid stroke="var(--line)" horizontal={false} /><XAxis type="number" tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis dataKey="name" type="category" width={110} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><Tooltip /><Bar dataKey="count" fill="#3ddc84" radius={[0, 3, 3, 0]} /></BarChart></ResponsiveContainer></div></div><div className="surface"><h3>Moisture and selected route</h3><p className="field-help">Most frequent recorded pathway in each moisture group; descriptive, not a suitability claim.</p><div className="moisture-heat">{moistureRows.map(row => <div key={row.moisture}><span>{row.moisture}</span><b>{row.route}</b><i style={{ opacity: row.records ? .45 + Math.min(.55, row.records / Math.max(1, filtered.length)) : .2 }}>{row.records} records</i></div>)}</div></div></div>
      <div className="table-title"><h2>Farm-level synthetic records</h2><span>{filtered.length ? page * pageSize + 1 : 0}-{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}</span></div>
      <div className="table-wrap"><table><thead><tr>{(['farm_id','state','crop','residue','quantity_t','moisture_class','distance_to_processor_km','current_practice','chosen_pathway','income_inr'] as SortKey[]).map(key => <th key={key}><button type="button" onClick={() => changeSort(key)}>{key.replaceAll('_',' ')} {sort.key === key ? sort.direction === 1 ? '↑' : '↓' : ''}</button></th>)}</tr></thead><tbody>{filtered.slice(page * pageSize, (page + 1) * pageSize).map(row => <tr key={row.farm_id}><td>{row.farm_id}</td><td>{row.state}</td><td>{row.crop}</td><td>{row.residue}</td><td>{row.quantity_t}</td><td>{row.moisture_class}</td><td>{row.distance_to_processor_km} km</td><td>{row.current_practice}</td><td>{row.chosen_pathway}</td><td>{formatRupees(row.income_inr)}</td></tr>)}</tbody></table>{filtered.length === 0 && <p className="empty-state">No synthetic records match these filters.</p>}</div>
      <div className="button-row pagination"><button className="button secondary" disabled={page === 0} onClick={() => setPage(value => value - 1)}>Previous</button><button className="button secondary" disabled={(page + 1) * pageSize >= filtered.length} onClick={() => setPage(value => value + 1)}>Next</button></div>
    </section>
  </div>;
}