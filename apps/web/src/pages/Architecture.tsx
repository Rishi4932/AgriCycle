import { useState } from 'react';
import PageIntro from '../components/ui/PageIntro';

type Node = { id: string; name: string; kind: string; x: number; y: number; input: string; output: string; tech: string };
const nodes: Node[] = [
  { id:'interface',name:'Web / mobile interface',kind:'Core component',x:80,y:100,input:'Crop, residue, quantity, location and optional image',output:'Farmer-ready form and plan card',tech:'React, TypeScript, PWA shell' },
  { id:'classifier',name:'Waste classification',kind:'Core component',x:310,y:100,input:'Selected residue and optional local photo preview',output:'Residue profile with confidence labels',tech:'Knowledge rules; manual confirmation in this demo' },
  { id:'engine',name:'Recommendation engine',kind:'Core component',x:540,y:100,input:'Residue profile, constraints and user priorities',output:'Filtered, explainable TOPSIS rankings',tech:'TypeScript Web Worker + Python parity engine' },
  { id:'knowledge',name:'Agricultural knowledge base',kind:'Core component',x:770,y:100,input:'Indicative crop, residue, pathway and processor records',output:'Suitability rules, assumptions and sources',tech:'Typed JSON and Zod validation' },
  { id:'impact',name:'Impact calculator',kind:'Core component',x:1000,y:100,input:'Quantity, burn factor and selected pathway',output:'Indicative value and avoided emissions',tech:'Shared deterministic calculation' },
  { id:'farmer',name:'Farmer',kind:'Data flow',x:90,y:290,input:'Crop, residue, quantity, location',output:'Structured request',tech:'Browser form' },
  { id:'analysis',name:'Analysis',kind:'Data flow',x:320,y:290,input:'Structured request',output:'Residue properties and confidence',tech:'Rules + optional photo hint' },
  { id:'data',name:'Knowledge',kind:'Data flow',x:550,y:290,input:'Residue profile',output:'Suitable and filtered pathways',tech:'Validated JSON' },
  { id:'ranking',name:'AI engine',kind:'Data flow',x:780,y:290,input:'Candidate pathways',output:'TOPSIS score and explanations',tech:'Seven weighted criteria' },
  { id:'decision',name:'Decision',kind:'Data flow',x:1010,y:290,input:'Ranked options and impact',output:'Next step and action plan',tech:'Accessible web interface' },
];
const edges = [[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[8,9]];

export default function Architecture() {
  const [selected, setSelected] = useState(nodes[2]!);
  const [packet, setPacket] = useState(true);
  const activate = (node: Node) => { setSelected(node); setPacket(false); window.setTimeout(() => setPacket(true), 30); };
  return <div className="page"><PageIntro eyebrow="Design smart solutions" title="A clear path from farmer input to a next step." lede="Explore the five core components and the five-stage data flow. Select a node to inspect its inputs, outputs and technology." />
    <section className="section architecture-section"><div className="diagram-legend"><span><i className="legend-core" /> Core components</span><span><i className="legend-flow" /> Data flow</span></div>
      <div className="architecture-diagram"><svg viewBox="0 0 1120 410" role="group" aria-label="Interactive AgriCycle architecture diagram">
        {edges.map(([from,to]) => { const source = nodes[from]!; const target = nodes[to]!; return <line key={`${from}-${to}`} x1={source.x + 24} y1={source.y + 28} x2={target.x + 24} y2={target.y + 28} className="diagram-edge" />; })}
        {nodes.slice(0,5).map(node => <g key={node.id} className={`diagram-node core ${selected.id === node.id ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`${node.name}, ${node.kind}`} onClick={() => activate(node)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') activate(node); }}><rect x={node.x} y={node.y} width="178" height="58" rx="6" /><text x={node.x + 12} y={node.y + 25}>{node.name}</text><text className="node-kind" x={node.x + 12} y={node.y + 43}>{node.kind}</text></g>)}
        {nodes.slice(5).map(node => <g key={node.id} className={`diagram-node flow ${selected.id === node.id ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`${node.name}, ${node.kind}`} onClick={() => activate(node)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') activate(node); }}><rect x={node.x} y={node.y} width="155" height="58" rx="28" /><text x={node.x + 14} y={node.y + 25}>{node.name}</text><text className="node-kind" x={node.x + 14} y={node.y + 43}>{node.kind}</text></g>)}
        {packet && <circle cx="110" cy="318" r="6" fill="#f4b942"><animateMotion dur="5s" repeatCount="indefinite" path="M 0 0 H 920" /></circle>}
      </svg></div>
      <aside className="surface architecture-detail"><p className="eyebrow">{selected.kind} / SELECTED NODE</p><h2>{selected.name}</h2><div className="grid-3"><p><b>Inputs</b><br />{selected.input}</p><p><b>Outputs</b><br />{selected.output}</p><p><b>Technology</b><br />{selected.tech}</p></div></aside>
      <div className="data-flow-labels"><span>FARMER</span><span>ANALYSIS</span><span>KNOWLEDGE</span><span>AI ENGINE</span><span>DECISION</span></div>
    </section>
  </div>;
}