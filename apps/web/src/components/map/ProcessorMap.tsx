import { useMemo, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import type { Processor } from '@agricycle/data/knowledge';

L.Icon.Default.mergeOptions({ iconRetinaUrl: markerRetina, iconUrl: markerIcon, shadowUrl: markerShadow });

const center: [number, number] = [24.2, 78.1];
const roughDistance = (processor: Processor) => Math.hypot((processor.lat - center[0]) * 111, (processor.lng - center[1]) * 102);

export default function ProcessorMap({ processors, onConnect }: { processors: Processor[]; onConnect: (processor: Processor) => void }) {
  const [radius, setRadius] = useState(500);
  const [type, setType] = useState('all');
  const [tilesUnavailable, setTilesUnavailable] = useState(false);
  const types = useMemo(() => [...new Set(processors.map(item => item.type))], [processors]);
  const shown = processors.filter(processor => roughDistance(processor) <= radius && (type === 'all' || processor.type === type));
  return (
    <div className="processor-map-wrap">
      <div className="map-controls">
        <label className="form-field"><span>Search radius <b>{radius} km</b></span><input type="range" min="50" max="500" step="25" value={radius} onChange={event => setRadius(Number(event.target.value))} /></label>
        <label className="form-field"><span>Processor type</span><select value={type} onChange={event => setType(event.target.value)}><option value="all">All types</option>{types.map(value => <option key={value}>{value}</option>)}</select></label>
        <span className="tag">{shown.length} demo sites</span>
      </div>
      {tilesUnavailable && <p className="map-notice" role="status">Map tiles are unavailable. Processor locations remain listed on the map.</p>}
      <MapContainer center={center} zoom={5} scrollWheelZoom={false} aria-label="Demo agricultural processor network map">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" eventHandlers={{ tileerror: () => setTilesUnavailable(true), tileload: () => setTilesUnavailable(false) }} />
        {shown.map(processor => <Marker key={processor.id} position={[processor.lat, processor.lng]}>
          <Popup><strong>{processor.name}</strong><br />{processor.type}<br />{processor.capacity_t_per_month} t/month · demo data<br /><button type="button" onClick={() => onConnect(processor)}>Connect me</button></Popup>
        </Marker>)}
      </MapContainer>
    </div>
  );
}