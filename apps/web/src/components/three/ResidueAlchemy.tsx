import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function MorphingProduct({ pathwayId }: { pathwayId: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  const shape = useMemo(() => pathwayId === 'biochar' ? 'octahedron' : pathwayId === 'biogas' ? 'sphere' : pathwayId === 'pellets' ? 'cylinder' : 'dodecahedron', [pathwayId]);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const pulse = .92 + Math.sin(clock.getElapsedTime() * 1.8) * .08;
    mesh.current.scale.setScalar(pulse);
    mesh.current.rotation.y += .005;
  });
  return <mesh ref={mesh}>
    {shape === 'octahedron' ? <octahedronGeometry args={[.75, 1]} /> : shape === 'sphere' ? <sphereGeometry args={[.68, 24, 18]} /> : shape === 'cylinder' ? <cylinderGeometry args={[.34, .34, 1.2, 16]} /> : <dodecahedronGeometry args={[.68, 1]} />}
    <meshStandardMaterial color={pathwayId === 'biochar' ? '#202720' : pathwayId === 'compost' ? '#8c6b33' : '#3ddc84'} roughness={.65} metalness={.18} />
  </mesh>;
}

export default function ResidueAlchemy({ pathwayId }: { pathwayId: string }) {
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const webgl = (() => { try { const canvas = document.createElement('canvas'); return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl')); } catch { return false; } })();
  if (reducedMotion || !webgl) return <div className="alchemy-static" role="img" aria-label={`Static ${pathwayId} product preview`}><span>{pathwayId}</span></div>;
  return (
    <div className="alchemy-scene" role="img" aria-label={`Procedural product form for ${pathwayId}`}>
      <Canvas camera={{ position: [0, 0, 3.1], fov: 42 }} dpr={[1, 1.5]} frameloop="always">
        <ambientLight intensity={1.7} /><pointLight position={[2, 2, 3]} color="#f4b942" intensity={28} /><pointLight position={[-2, -1, 2]} color="#3ddc84" intensity={18} />
        <MorphingProduct pathwayId={pathwayId} />
      </Canvas>
    </div>
  );
}