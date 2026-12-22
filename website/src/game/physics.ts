/**
 * Galton board physics: a tiny, deterministic-stepped ball simulator.
 *
 * Each ball falls under gravity, bounces off the peg it meets in the row
 * below, and finally stacks in the bin under its landing column — building
 * the Binomial(rows, p) histogram ball by ball, exactly as the books describe.
 */

export interface Vec2 {
  x: number;
  y: number;
}

export interface Ball {
  id: number;
  pos: Vec2;
  vel: Vec2;
  /** Row the ball is currently falling towards (rows settled above it). */
  nextRow: number;
  settled: boolean;
  bin: number;
}

export interface BoardGeometry {
  rows: number;
  /** Horizontal peg spacing. */
  dx: number;
  /** Vertical row spacing. */
  dy: number;
  pegRadius: number;
  ballRadius: number;
  topY: number;
  binBaseY: number;
  halfWidth: number;
}

export function makeGeometry(rows: number): BoardGeometry {
  const dx = 1.0;
  const dy = 1.15;
  return {
    rows,
    dx,
    dy,
    pegRadius: 0.11,
    ballRadius: 0.16,
    topY: 0,
    binBaseY: -(rows - 1) * dy - 1.4,
    halfWidth: ((rows + 1) * dx) / 2,
  };
}

export interface BoardCounts {
  bins: number[];
  /** Sum and sum-of-squares of landing bins, for live mean/variance. */
  sum: number;
  sumSq: number;
  dropped: number;
}

export function makeCounts(rows: number): BoardCounts {
  return { bins: new Array(rows + 1).fill(0), sum: 0, sumSq: 0, dropped: 0 };
}

let nextBallId = 0;

export function spawnBall(g: BoardGeometry, bias: number, rand: () => number = Math.random): Ball {
  // tiny horizontal jitter so balls do not stack identically at the spout
  return {
    id: nextBallId++,
    pos: { x: (rand() - 0.5) * 0.12, y: g.topY + 0.3 },
    vel: { x: (rand() - 0.5) * 0.15, y: -0.2 },
    nextRow: 0,
    settled: false,
    bin: -1,
    _bias: bias,
  } as Ball & { _bias: number };
}

/**
 * Advance one ball by a fixed dt. Deterministic given the same inputs.
 * Returns true when the ball settled into a bin during this step.
 */
export function stepBall(
  ball: Ball,
  g: BoardGeometry,
  bias: number,
  counts: BoardCounts,
  rand: () => number = Math.random,
  dt = 1 / 60,
): boolean {
  if (ball.settled) return false;

  const gravity = -9.0;
  ball.vel.y += gravity * dt;
  ball.pos.x += ball.vel.x * dt;
  ball.pos.y += ball.vel.y * dt;

  // walls
  const wall = g.halfWidth - g.ballRadius;
  if (ball.pos.x < -wall) {
    ball.pos.x = -wall;
    ball.vel.x = Math.abs(ball.vel.x) * 0.4;
  } else if (ball.pos.x > wall) {
    ball.pos.x = wall;
    ball.vel.x = -Math.abs(ball.vel.x) * 0.4;
  }

  // peg collision against the nearest peg in the current target row
  if (ball.nextRow < g.rows) {
    const rowY = g.topY - ball.nextRow * g.dy;
    if (ball.pos.y - g.ballRadius <= rowY && ball.vel.y < 0) {
      const pegCount = ball.nextRow + 1;
      let nearestJ = 0;
      let nearestDist = Infinity;
      for (let j = 0; j < pegCount; j++) {
        const px = (j - (pegCount - 1) / 2) * g.dx;
        const d = Math.hypot(ball.pos.x - px, ball.pos.y - rowY);
        if (d < nearestDist) {
          nearestDist = d;
          nearestJ = j;
        }
      }
      const px = (nearestJ - (pegCount - 1) / 2) * g.dx;
      const minDist = g.pegRadius + g.ballRadius;
      if (nearestDist < minDist) {
        // bounce: reflect on the peg normal, then a p-biased sideways kick
        const nx = (ball.pos.x - px) / (nearestDist || 1e-6);
        const ny = (ball.pos.y - rowY) / (nearestDist || 1e-6);
        const dot = ball.vel.x * nx + ball.vel.y * ny;
        ball.vel.x -= 2 * dot * nx;
        ball.vel.y -= 2 * dot * ny;
        ball.vel.x *= 0.35;
        ball.vel.y = Math.max(Math.abs(ball.vel.y) * 0.3, 0.6);
        const goRight = rand() < bias ? 1 : -1;
        ball.vel.x += goRight * (0.55 + rand() * 0.35);
        ball.pos.x = px + nx * (minDist + 0.01);
        ball.pos.y = rowY + ny * (minDist + 0.01);
        ball.nextRow += 1;
      }
    }
  } else if (ball.pos.y - g.ballRadius <= g.binBaseY) {
    // land: stack in the nearest bin column
    const bin = Math.max(0, Math.min(g.rows, Math.round(ball.pos.x / g.dx + g.rows / 2)));
    ball.settled = true;
    ball.bin = bin;
    const stackY = g.binBaseY + g.ballRadius + counts.bins[bin] * (g.ballRadius * 2 * 0.95);
    ball.pos.x = (bin - g.rows / 2) * g.dx;
    ball.pos.y = stackY;
    ball.vel.x = 0;
    ball.vel.y = 0;
    counts.bins[bin] += 1;
    counts.dropped += 1;
    counts.sum += bin;
    counts.sumSq += bin * bin;
    return true;
  }
  return false;
}

export function liveStats(counts: BoardCounts): { mean: number; variance: number } {
  if (counts.dropped === 0) return { mean: 0, variance: 0 };
  const mean = counts.sum / counts.dropped;
  const variance = counts.sumSq / counts.dropped - mean * mean;
  return { mean, variance: Math.max(0, variance) };
}

/** Theoretical Binomial(rows, p) PMF for the overlay. */
export function binomialPmf(rows: number, p: number): number[] {
  const pmf: number[] = [];
  let coef = 1;
  for (let k = 0; k <= rows; k++) {
    pmf.push(coef * Math.pow(p, k) * Math.pow(1 - p, rows - k));
    coef = (coef * (rows - k)) / (k + 1);
  }
  return pmf;
}
