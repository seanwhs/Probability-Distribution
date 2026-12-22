/**
 * The 3-D Galton board laboratory (React Three Fiber).
 * Balls drop through a triangle of pegs; the bins build Binomial(rows, p)
 * while a translucent overlay shows the expected PMF.
 */

import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  binomialPmf,
  liveStats,
  makeCounts,
  makeGeometry,
  spawnBall,
  stepBall,
  type Ball,
  type BoardCounts,
  type BoardGeometry,
} from "./physics";

const BALL_COLOR = "#ff862f";
const PEG_COLOR = "#1b6b7a";
const WALL_COLOR = "#90a4ae";
const OVERLAY_COLOR = "#1b6b7a";
const MAX_BALLS = 450;

export interface DropRequest {
  id: number;
  count: number;
}

export interface LiveStatsPayload {
  dropped: number;
  mean: number;
  variance: number;
}

interface Simulation {
  g: BoardGeometry;
  counts: BoardCounts;
  balls: Ball[];
}

function useSimulation(rows: number, resetKey: number): Simulation {
  return useMemo(
    () => ({ g: makeGeometry(rows), counts: makeCounts(rows), balls: [] }),
    [rows, resetKey],
  );
}

function Pegs({ g }: { g: BoardGeometry }) {
  const positions = useMemo(() => {
    const list: [number, number, number][] = [];
    for (let row = 0; row < g.rows; row++) {
      const y = g.topY - row * g.dy;
      for (let j = 0; j <= row; j++) {
        list.push([(j - row / 2) * g.dx, y, 0]);
      }
    }
    return list;
  }, [g]);

  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    positions.forEach((p, i) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions, dummy]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, positions.length]} key={positions.length}>
      <sphereGeometry args={[g.pegRadius, 16, 16]} />
      <meshStandardMaterial color={PEG_COLOR} roughness={0.4} metalness={0.1} />
    </instancedMesh>
  );
}

function BinWalls({ g }: { g: BoardGeometry }) {
  const wallH = g.rows * 0.72;
  const walls: { x: number; h: number; y: number }[] = [];
  for (let b = 0; b <= g.rows + 1; b++) {
    walls.push({ x: (b - g.rows / 2 - 0.5) * g.dx, h: wallH, y: g.binBaseY + wallH / 2 });
  }
  return (
    <group>
      {walls.map((w, i) => (
        <mesh key={i} position={[w.x, w.y, 0]}>
          <boxGeometry args={[0.07, w.h, 0.9]} />
          <meshStandardMaterial color={WALL_COLOR} transparent opacity={0.55} />
        </mesh>
      ))}
      <mesh position={[0, g.binBaseY - 0.08, 0]}>
        <boxGeometry args={[g.halfWidth * 2 + 0.3, 0.16, 1.0]} />
        <meshStandardMaterial color="#37474f" />
      </mesh>
    </group>
  );
}

function ExpectedOverlay({ g, p, maxCount }: { g: BoardGeometry; p: number; maxCount: number }) {
  const pmf = useMemo(() => binomialPmf(g.rows, p), [g.rows, p]);
  const scale = maxCount * 0.92;
  return (
    <group>
      {pmf.map((prob, bin) => {
        const h = prob * scale;
        if (h < 0.01) return null;
        return (
          <mesh key={bin} position={[(bin - g.rows / 2) * g.dx, g.binBaseY + h / 2, -0.42]}>
            <boxGeometry args={[g.dx * 0.86, h, 0.16]} />
            <meshStandardMaterial color={OVERLAY_COLOR} transparent opacity={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

function Balls({
  sim,
  bias,
  dropRequest,
  auto,
  rate,
}: {
  sim: Simulation;
  bias: number;
  dropRequest: DropRequest;
  auto: boolean;
  rate: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const spawnClock = useRef(0);
  const lastRequestId = useRef(-1);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const { g, counts, balls } = sim;
    const rand = Math.random;

    // one-shot batch drop (token-based so a prop value is consumed once)
    if (dropRequest.id !== lastRequestId.current) {
      lastRequestId.current = dropRequest.id;
      for (let i = 0; i < dropRequest.count; i++) {
        if (balls.length < MAX_BALLS) balls.push(spawnBall(g, bias, rand));
      }
    }

    // continuous rain
    if (auto) {
      spawnClock.current += dt;
      const interval = 1 / Math.max(rate, 0.5);
      while (spawnClock.current > interval) {
        spawnClock.current -= interval;
        if (balls.length < MAX_BALLS) balls.push(spawnBall(g, bias, rand));
      }
    }

    for (const ball of balls) {
      stepBall(ball, g, bias, counts, rand, dt);
    }
    if (balls.length > MAX_BALLS) {
      // cull oldest settled balls; bin counts stay intact
      balls.splice(0, balls.length - MAX_BALLS);
    }

    const mesh = meshRef.current;
    if (mesh) {
      for (let i = 0; i < MAX_BALLS; i++) {
        const ball = balls[i];
        if (ball) dummy.position.set(ball.pos.x, ball.pos.y, 0);
        else dummy.position.set(0, -1000, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_BALLS]}>
      <sphereGeometry args={[sim.g.ballRadius, 18, 18]} />
      <meshStandardMaterial color={BALL_COLOR} roughness={0.25} metalness={0.15} />
    </instancedMesh>
  );
}

function StatsReporter({ sim, onCounts }: { sim: Simulation; onCounts?: (s: LiveStatsPayload) => void }) {
  const clock = useRef(0);
  useFrame(() => {
    clock.current += 1;
    if (clock.current >= 20 && onCounts) {
      clock.current = 0;
      const { mean, variance } = liveStats(sim.counts);
      onCounts({ dropped: sim.counts.dropped, mean, variance });
    }
  });
  return null;
}

export function GaltonScene({
  rows,
  bias,
  auto,
  rate,
  dropRequest,
  resetKey,
  overlay,
  onCounts,
}: {
  rows: number;
  bias: number;
  auto: boolean;
  rate: number;
  dropRequest: DropRequest;
  resetKey: number;
  overlay: boolean;
  onCounts?: (s: LiveStatsPayload) => void;
}) {
  const sim = useSimulation(rows, resetKey);
  const maxStack = Math.max(8, Math.max(...sim.counts.bins) * 1.05);

  return (
    <Canvas camera={{ position: [0, 0, Math.max(10, rows * 1.35)], fov: 45 }} dpr={[1, 2]}>
      <color attach="background" args={["#0b1c2c"]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 8]} intensity={1.15} />
      <directionalLight position={[-6, -4, 6]} intensity={0.4} />
      <group position={[0, rows * 0.42, 0]}>
        <Pegs g={sim.g} />
        <BinWalls g={sim.g} />
        {overlay && <ExpectedOverlay g={sim.g} p={bias} maxCount={maxStack} />}
        <Balls sim={sim} bias={bias} dropRequest={dropRequest} auto={auto} rate={rate} />
        <StatsReporter sim={sim} onCounts={onCounts} />
      </group>
      <OrbitControls enablePan={false} minDistance={5} maxDistance={30} />
    </Canvas>
  );
}

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
