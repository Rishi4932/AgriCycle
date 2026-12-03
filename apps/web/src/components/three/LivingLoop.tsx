import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="living-loop-static" role="img" aria-label="A circular farm reuse loop"><span>Farm</span><b>AI</b><span>Processing</span><b>Useful product</b></div> : this.props.children; }
}

function LoopObject() {
  const ring = useRef<THREE.Mesh>(null);
  const innerRing = useRef<THREE.Mesh>(null);
  const stalk = useRef<THREE.Group>(null);
  const points = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particleGeometry = useMemo(() => new THREE.SphereGeometry(1, 6, 6), []);
  const particleMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f4b942', emissive: '#805b16', emissiveIntensity: .5 }), []);
  const positions = useMemo(() => Array.from({ length: 88 }, (_, i) => {
    const angle = i / 88 * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * (2.35 + (i % 5) * .035), Math.sin(angle) * (2.35 + (i % 5) * .035), Math.sin(i * 5) * .18);
  }), []);
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (ring.current) ring.current.rotation.z = time * .08;
    if (innerRing.current) innerRing.current.rotation.z = -time * .13;
    if (stalk.current) stalk.current.rotation.y = Math.sin(time * .7) * .16;
    if (points.current) {
      positions.forEach((position, index) => {
        dummy.position.set(position.x, position.y, position.z + Math.sin(time * 2 + index) * .08);
        dummy.scale.setScalar(index % 7 === 0 ? .065 : .035);
        dummy.updateMatrix();
        points.current!.setMatrixAt(index, dummy.matrix);
      });
      points.current.instanceMatrix.needsUpdate = true;
    }
  });
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.1, 0]}>
        <circleGeometry args={[4.5, 80]} /><meshStandardMaterial color="#163b28" roughness={.9} />
      </mesh>
      <mesh ref={ring}><torusGeometry args={[2.3, .065, 12, 160]} /><meshStandardMaterial color="#3ddc84" emissive="#16854d" emissiveIntensity={1.25} metalness={.7} roughness={.28} /></mesh>
      <mesh ref={innerRing} rotation={[0, .55, 0]}><torusGeometry args={[1.94, .018, 8, 128]} /><meshStandardMaterial color="#f4b942" emissive="#a56a10" emissiveIntensity={1.2} /></mesh>
      <group ref={stalk} position={[-2.85, -.35, .1]}>
        <mesh position={[0, .68, 0]} rotation={[0, 0, -.12]}><cylinderGeometry args={[.025, .045, 1.4, 8]} /><meshStandardMaterial color="#c8a34d" emissive="#6a4b12" /></mesh>
        {[.4, .78, 1.12].map((height, index) => <mesh key={height} position={[index % 2 ? .22 : -.2, height, 0]} rotation={[0, 0, index % 2 ? -.56 : .56]}><capsuleGeometry args={[.065, .28, 4, 8]} /><meshStandardMaterial color={index === 1 ? '#3ddc84' : '#f4b942'} emissive="#87621d" emissiveIntensity={.5} /></mesh>)}
      </group>
      <mesh position={[2.72, -.6, .2]}><sphereGeometry args={[.16, 16, 12]} /><meshStandardMaterial color="#3ddc84" emissive="#31cf78" emissiveIntensity={1.4} /></mesh>
      <instancedMesh ref={points} args={[particleGeometry, particleMaterial, positions.length]} />
    </group>
  );
}

export default function LivingLoop() {
  const [quality, setQuality] = useState<[number, number]>([1, 1.5]);
  const [visible, setVisible] = useState(true);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window) || !container.current) return;
    const observer = new IntersectionObserver(entries => setVisible(entries[0]?.isIntersecting ?? true), { rootMargin: '80px' });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const webgl = (() => { try { const canvas = document.createElement('canvas'); return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl')); } catch { return false; } })();
  if (reducedMotion || !webgl) return <div className="living-loop-static" role="img" aria-label="Farm residue travelling through an agriculture reuse loop"><span>Farm</span><b>AI</b><span>Processing</span><b>Useful product</b></div>;
  return (
    <div className="living-loop" ref={container} role="img" aria-label="A crop stalk feeds a glowing circular reuse pathway and returns as a green sprout">
      <SceneBoundary>
        <Canvas camera={{ position: [0, 0, 7.2], fov: 42 }} dpr={quality} frameloop={visible ? 'always' : 'never'}>
          <Suspense fallback={null}>
            <color attach="background" args={['#07130e']} />
            <ambientLight intensity={1.1} />
            <pointLight position={[0, 3, 4]} color="#3ddc84" intensity={90} />
            <pointLight position={[-3, 1, 2]} color="#f4b942" intensity={40} />
            <PerformanceMonitor onDecline={() => setQuality([1, 1])}><LoopObject /></PerformanceMonitor>
            <EffectComposer><Bloom intensity={.48} luminanceThreshold={.24} luminanceSmoothing={.35} /></EffectComposer>
          </Suspense>
        </Canvas>
      </SceneBoundary>
      <button className="scene-quality" type="button" aria-label="Reduce 3D quality" onClick={() => setQuality([1, 1])}>Low graphics</button>
    </div>
  );
}