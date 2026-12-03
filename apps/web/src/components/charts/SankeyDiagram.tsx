import { sankey, sankeyLinkHorizontal } from 'd3-sankey';
import { useMemo } from 'react';

type Node = { name: string; category: string };
type Link = { source: number; target: number; value: number };
const nodes: Node[] = [
  { name: 'Rice', category: 'crop' }, { name: 'Wheat', category: 'crop' }, { name: 'Straw', category: 'residue' },
  { name: 'Husk', category: 'residue' }, { name: 'Biochar', category: 'pathway' }, { name: 'Compost', category: 'pathway' },
  { name: 'Soil amendment', category: 'product' }, { name: 'Local fuel', category: 'product' },
];
const links: Link[] = [{ source: 0, target: 2, value: 7 }, { source: 0, target: 3, value: 3 }, { source: 1, target: 2, value: 6 }, { source: 2, target: 4, value: 8 }, { source: 2, target: 5, value: 5 }, { source: 3, target: 4, value: 3 }, { source: 4, target: 6, value: 7 }, { source: 4, target: 7, value: 4 }, { source: 5, target: 6, value: 5 }];
const colors: Record<string, string> = { crop: '#f4b942', residue: '#ff8b55', pathway: '#3ddc84', product: '#5cc8ff' };

export default function SankeyDiagram() {
  const layout = useMemo(() => sankey<Node, Link>().nodeId(node => nodes.findIndex(item => item.name === node.name)).nodeWidth(18).nodePadding(18).extent([[12, 12], [850, 340]])({ nodes: nodes.map(item => ({ ...item })), links: links.map(item => ({ ...item })) }), []);
  return <figure className="sankey-figure"><svg viewBox="0 0 870 360" role="img" aria-label="Sankey flow from crops to residues, pathways and products">
    {layout.links.map((link, index) => { const original = links[index]!; const source = nodes[original.source]!.name; const target = nodes[original.target]!.name; return <path key={index} d={sankeyLinkHorizontal()(link) ?? ''} fill="none" stroke="#76ad86" strokeOpacity=".28" strokeWidth={Math.max(1, link.width ?? 1)}><title>{`${source} to ${target}: indicative flow`}</title></path>; })}
    {layout.nodes.map((node, index) => <g key={`${node.name}-${index}`} tabIndex={0}><rect x={node.x0} y={node.y0} width={(node.x1 ?? 0) - (node.x0 ?? 0)} height={(node.y1 ?? 0) - (node.y0 ?? 0)} fill={colors[node.category]} rx="2" /><text x={(node.x0 ?? 0) + 25} y={((node.y0 ?? 0) + (node.y1 ?? 0)) / 2} dominantBaseline="middle" fill="var(--ink)" fontSize="11">{node.name}</text><title>{node.name}: synthetic pathway illustration</title></g>)}
  </svg><figcaption>Illustrative flow from the seeded residue/pathway knowledge base. Not measured material volumes.</figcaption></figure>;
}