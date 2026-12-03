import { ArrowLeft, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return <section className="not-found page"><Sprout size={42} /><p className="eyebrow">PATH NOT FOUND</p><h1>That route did not grow here.</h1><p>Return to the farm loop and choose another path.</p><Link className="button" to="/"><ArrowLeft size={15} /> Back to AgriCycle</Link></section>;
}