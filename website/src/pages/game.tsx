import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Dices, Eraser, RotateCcw } from "lucide-react";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label, Progress, Slider, Switch } from "@/components/ui/controls";
import { GaltonScene, hasWebGL, type DropRequest, type LiveStatsPayload } from "@/game/galton-board";

const QUIZ = [
  {
    q: "After 500 balls through 11 rows with fair pegs, which bin fills most?",
    options: ["Bin 0 (far left)", "Bin 5 (centre)", "Bin 11 (far right)", "All equal"],
    answer: 1,
    why: "The modal bin of Binomial(11, ½) is 11/2 = 5.5 → bins 5 and 6 tie for tallest; the board builds the bell around its centre.",
  },
  {
    q: "Each peg is a Bernoulli(½). The bin counts follow…",
    options: ["A Poisson(11)", "A Uniform(0, 11)", "A Binomial(11, ½)", "An Exponential"],
    answer: 2,
    why: "A bin count is the number of 'right' kicks in 11 independent trials — exactly Binomial(11, ½), the sum of Bernoulli variables.",
  },
  {
    q: "You set the bias to p = 0.9. The histogram will…",
    options: ["Shift right and peak near bin 10", "Stay centred", "Shift left", "Flatten completely"],
    answer: 0,
    why: "The mean is rows × p = 11 × 0.9 = 9.9, so the bell centres near bin 10; variance 11 × 0.9 × 0.1 = 0.99 keeps it narrow.",
  },
  {
    q: "As you drop more balls, the empirical bin proportions…",
    options: [
      "Converge to the Binomial PMF",
      "Drift toward uniform",
      "Depend on drop order forever",
      "Oscillate without settling",
    ],
    answer: 0,
    why: "The Law of Large Numbers: empirical frequencies converge to true probabilities — the same convergence the book verifies at n = 1,000,000.",
  },
  {
    q: "Doubling rows 11 → 22 keeps p = ½. The theory variance goes from 2.75 to…",
    options: ["5.5", "11", "1.375", "22"],
    answer: 0,
    why: "Var = rows × p(1−p): 22 × 0.25 = 5.5. Doubling the rows doubles the spread of the landing distribution.",
  },
];

export function GamePage() {
  const [rows, setRows] = useState(11);
  const [bias, setBias] = useState(0.5);
  const [auto, setAuto] = useState(false);
  const [rate, setRate] = useState(12);
  const [overlay, setOverlay] = useState(true);
  const [dropRequest, setDropRequest] = useState<DropRequest>({ id: 0, count: 0 });
  const [resetKey, setResetKey] = useState(0);
  const [stats, setStats] = useState<LiveStatsPayload>({ dropped: 0, mean: 0, variance: 0 });

  const [quizIndex, setQuizIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const webgl = hasWebGL();
  const theoryMean = rows * bias;
  const theoryVar = rows * bias * (1 - bias);

  const handleCounts = useCallback((s: LiveStatsPayload) => setStats(s), []);

  const answer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === QUIZ[quizIndex].answer) setScore((s) => s + 1);
  };

  const nextQuestion = () => {
    setPicked(null);
    setQuizIndex((i) => (i + 1) % QUIZ.length);
  };

  return (
    <div className="container py-10">
      <header className="mb-6 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">The Galton Board Lab</h1>
        <p className="mt-2 text-muted-foreground">
          Every peg is a Bernoulli(<em>p</em>) trial: kick right with probability <em>p</em>, left with
          probability 1 − <em>p</em>. The bins build <strong>Binomial(rows, p)</strong> ball by ball — the
          same law the books derive and verify. Drag to orbit, scroll to zoom.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* 3D canvas */}
        <Card className="overflow-hidden">
          <div className="relative h-[420px] md:h-[560px]">
            {webgl ? (
              <GaltonScene
                rows={rows}
                bias={bias}
                auto={auto}
                rate={rate}
                dropRequest={dropRequest}
                resetKey={resetKey}
                overlay={overlay}
                onCounts={handleCounts}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#0b1c2c] p-6 text-center text-slate-200">
                <p className="text-sm">
                  WebGL is not available in this browser, so the 3-D board cannot render.
                </p>
                <Link to="/books/main/part-01" className="text-sm font-medium text-cyan-300 underline underline-offset-4">
                  See the static Galton board figure in the book instead →
                </Link>
              </div>
            )}
            <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1 rounded-lg bg-black/45 p-2.5 font-mono text-[11px] leading-relaxed text-cyan-100">
              <span>dropped: {stats.dropped}</span>
              <span>sample mean: {stats.dropped ? stats.mean.toFixed(2) : "—"} (theory {theoryMean.toFixed(2)})</span>
              <span>sample var: {stats.dropped ? stats.variance.toFixed(2) : "—"} (theory {theoryVar.toFixed(2)})</span>
            </div>
          </div>
        </Card>

        {/* controls */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Dices className="h-4 w-4 text-primary" aria-hidden /> Experiment controls
              </CardTitle>
              <CardDescription>Each change resets the board (fresh experiment, fresh counts).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="rows">Rows (trials n): {rows}</Label>
                </div>
                <Slider id="rows" min={5} max={14} step={1} value={rows} onValueChange={(v) => { setRows(v); setResetKey((k) => k + 1); }} />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="bias">Bias p (kick right): {bias.toFixed(2)}</Label>
                </div>
                <Slider id="bias" min={0.15} max={0.85} step={0.05} value={bias} onValueChange={(v) => { setBias(v); setResetKey((k) => k + 1); }} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="auto">Drop continuously</Label>
                <Switch id="auto" checked={auto} onCheckedChange={setAuto} />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="rate">Drop rate: {rate}/s</Label>
                </div>
                <Slider id="rate" min={2} max={40} step={1} value={rate} onValueChange={setRate} disabled={!auto} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="overlay">Show expected Binomial PMF</Label>
                <Switch id="overlay" checked={overlay} onCheckedChange={setOverlay} />
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {[1, 50, 200].map((n) => (
                  <Button key={n} variant="outline" size="sm" onClick={() => setDropRequest({ id: Date.now(), count: n })}>
                    Drop {n}
                  </Button>
                ))}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setResetKey((k) => k + 1);
                    setStats({ dropped: 0, mean: 0, variance: 0 });
                  }}
                >
                  <Eraser className="h-4 w-4" aria-hidden /> Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="h-4 w-4 text-accent" aria-hidden /> Concept quiz
              </CardTitle>
              <CardDescription>Five questions straight from the curriculum.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Question {quizIndex + 1}/{QUIZ.length}
                </span>
                <Badge variant="secondary">
                  Score {score}/{QUIZ.length}
                </Badge>
              </div>
              <Progress value={((quizIndex + (picked !== null ? 1 : 0)) / QUIZ.length) * 100} className="mb-3" />
              <p className="text-sm font-medium leading-snug">{QUIZ[quizIndex].q}</p>
              <div className="mt-3 space-y-1.5">
                {QUIZ[quizIndex].options.map((opt, i) => {
                  const isAnswer = i === QUIZ[quizIndex].answer;
                  const chosen = picked === i;
                  return (
                    <button
                      key={opt}
                      onClick={() => answer(i)}
                      disabled={picked !== null}
                      className={`w-full rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                        picked === null
                          ? "border-input hover:bg-secondary"
                          : isAnswer
                            ? "border-primary bg-secondary font-medium text-primary"
                            : chosen
                              ? "border-destructive/60 text-destructive"
                              : "border-input text-muted-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {picked !== null && (
                <div className="mt-3 rounded-md bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
                  {QUIZ[quizIndex].why}
                </div>
              )}
              <div className="mt-3 flex justify-end">
                <Button variant="ghost" size="sm" onClick={nextQuestion}>
                  <RotateCcw className="h-4 w-4" aria-hidden /> Next question
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
