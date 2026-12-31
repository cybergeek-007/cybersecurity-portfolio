import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function Particles({ count = 80 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() =>
    Array.from({ length: count }, () => ({
      position: [
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 8,
      ] as [number, number, number],
      speed: Math.random() * 0.001 + 0.0005,
      offset: Math.random() * Math.PI * 2,
      scale: Math.random() * 0.4 + 0.2,
    })), [count]);

  useFrame(({ clock, pointer }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    mouse.current.x += (pointer.x * viewport.width * 0.12 - mouse.current.x) * 0.015;
    mouse.current.y += (pointer.y * viewport.height * 0.12 - mouse.current.y) * 0.015;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      dummy.position.set(
        p.position[0] + Math.sin(t * p.speed * 40 + p.offset) * 0.2 + mouse.current.x,
        p.position[1] + Math.cos(t * p.speed * 25 + p.offset) * 0.3 + mouse.current.y,
        p.position[2] + Math.sin(t * p.speed * 15 + p.offset * 2) * 0.15,
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.012, 4, 4]} />
      <meshBasicMaterial color="#dc2626" transparent opacity={0.5} />
    </instancedMesh>
  );
}

function WireframeShape() {
  const ref = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const targetRotY = useRef(0);
  const targetRotX = useRef(0);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();

    targetRotY.current += (pointer.x * 0.3 - targetRotY.current) * 0.02;
    targetRotX.current += (pointer.y * 0.2 - targetRotX.current) * 0.02;

    ref.current.rotation.y = t * 0.06 + targetRotY.current;
    ref.current.rotation.x = Math.sin(t * 0.04) * 0.08 + targetRotX.current;
    ref.current.rotation.z = Math.cos(t * 0.03) * 0.04;

    const s = 1 + Math.sin(t * 0.5) * 0.03;
    ref.current.scale.setScalar(s);
  });

  return (
    <group ref={ref}>
      <mesh>
        <icosahedronGeometry args={[2.5, 1]} />
        <meshBasicMaterial color="#dc2626" wireframe transparent opacity={0.06} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[2.0, 2]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.03} />
      </mesh>
      <mesh>
        <octahedronGeometry args={[1.2, 0]} />
        <meshBasicMaterial color="#dc2626" wireframe transparent opacity={0.08} />
      </mesh>
      <mesh>
        <torusGeometry args={[3.2, 0.003, 16, 120]} />
        <meshBasicMaterial color="#dc2626" transparent opacity={0.06} />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.8, 0.002, 16, 100]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.03} />
      </mesh>
    </group>
  );
}

function ConnectionLines({ count = 60 }: { count?: number }) {
  const ref = useRef<THREE.LineSegments>(null);

  const positions = useMemo(() => {
    const lines: number[] = [];
    const pts = Array.from({ length: count }, () => [
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 8,
    ]);
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i][0] - pts[j][0];
        const dy = pts[i][1] - pts[j][1];
        const dz = pts[i][2] - pts[j][2];
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 2.8 && lines.length < 450) {
          lines.push(...pts[i], ...pts[j]);
        }
      }
    }
    return new Float32Array(lines);
  }, [count]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.getElapsedTime() * 0.01;
  });

  return (
    <lineSegments ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#dc2626" transparent opacity={0.03} />
    </lineSegments>
  );
}

export default function ParticleField() {
  return (
    <div className="absolute inset-0" style={{ opacity: 0.8 }}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 55 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Particles />
        <WireframeShape />
        <ConnectionLines />
      </Canvas>
    </div>
  );
}
