import { useState, useEffect, useRef } from "react";

// ---------- Design tokens: "iron & brass" ----------
const C = {
  bg: "#0D0E11",
  surface: "#16181D",
  surface2: "#1D2026",
  line: "#2A2E36",
  text: "#EDEAE2",
  muted: "#8A8F99",
  brass: "#E8B84B",
  brassDim: "#9C7B2E",
  green: "#7FB069",
  red: "#D9655B",
};

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Barlow:wght@400;500;600;700&display=swap');
.bp-display { font-family: 'Anton', sans-serif; letter-spacing: 0.02em; }
.bp-body { font-family: 'Barlow', sans-serif; }
.bp-num { font-variant-numeric: tabular-nums; }
input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
input[type=number] { -moz-appearance: textfield; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
`;

// ---------- Default program (Daniel's plan) ----------
const DEFAULT_PROGRAM = {
  days: [
    {
      id: "u1", name: "Upper 1",
      exercises: [
        { id: "u1a", name: "Barbell Bench Press", sets: 5, reps: 8, weight: "175" },
        { id: "u1b", name: "Incline Dumbbell Press", sets: 3, reps: 10, weight: "55" },
        { id: "u1c", name: "Bodyweight Dips", sets: 3, reps: 10, weight: "BW" },
        { id: "u1c2", name: "Dip Machine", sets: 3, reps: 10, weight: "205" },
        { id: "u1d", name: "Chest Supported Row", sets: 3, reps: 10, weight: "130" },
        { id: "u1e", name: "Seated Cable Row (Neutral)", sets: 3, reps: 10, weight: "120" },
        { id: "u1f", name: "Overhead Rope Tricep Ext", sets: 3, reps: 10, weight: "38" },
        { id: "u1g", name: "Alternating DB Curl", sets: 3, reps: 10, weight: "25" },
      ],
    },
    {
      id: "l1", name: "Lower 1",
      exercises: [
        { id: "l1a", name: "DB Sumo Deadlift", sets: 4, reps: 8, weight: "50" },
        { id: "l1b", name: "Hack Squat (Narrow)", sets: 3, reps: 10, weight: "90" },
        { id: "l1c", name: "Romanian Deadlift", sets: 3, reps: 10, weight: "70" },
        { id: "l1d", name: "Quad Extensions", sets: 3, reps: 12, weight: "150" },
        { id: "l1e", name: "Lying Hamstring Curl", sets: 3, reps: 12, weight: "40" },
        { id: "l1f", name: "Standing Calf Raises", sets: 4, reps: 15, weight: "35" },
      ],
    },
    {
      id: "sa", name: "Shoulders / Arms",
      exercises: [
        { id: "saa", name: "Seated OHP (Machine/DB)", sets: 4, reps: 8, weight: "160" },
        { id: "sab", name: "DB Lateral Raises", sets: 4, reps: 12, weight: "20" },
        { id: "sac", name: "Reverse Pec Deck", sets: 3, reps: 15, weight: "70" },
        { id: "sad", name: "Close Grip Bench", sets: 3, reps: 10, weight: "135" },
        { id: "sae", name: "Cable Rope Hammer Curls", sets: 3, reps: 12, weight: "44" },
        { id: "saf", name: "Incline DB / Machine Curls", sets: 3, reps: 10, weight: "20" },
        { id: "sag", name: "Preacher Curl Machine", sets: 3, reps: 12, weight: "70" },
      ],
    },
    {
      id: "u2", name: "Upper 2",
      exercises: [
        { id: "u2a", name: "45° Grip Pull Ups", sets: 5, reps: 10, weight: "-60" },
        { id: "u2b", name: "Bent Over DB Row", sets: 4, reps: 10, weight: "55" },
        { id: "u2c", name: "Incline DB Press", sets: 3, reps: 10, weight: "55" },
        { id: "u2d", name: "Machine Chest Press", sets: 3, reps: 10, weight: "120" },
        { id: "u2e", name: "Cable High-to-Low Fly", sets: 3, reps: 12, weight: "27" },
        { id: "u2f", name: "Tricep Cable Kickbacks", sets: 3, reps: 12, weight: "16" },
        { id: "u2g", name: "Cable Drag Curl", sets: 3, reps: 10, weight: "23" },
      ],
    },
    {
      id: "l2", name: "Lower 2",
      exercises: [
        { id: "l2a", name: "Hex Bar Deadlift", sets: 4, reps: 8, weight: "160" },
        { id: "l2b", name: "Leg Press (Low Foot)", sets: 3, reps: 10, weight: "280" },
        { id: "l2c", name: "Bulgarian Split Squats", sets: 3, reps: 10, weight: "15" },
        { id: "l2d", name: "Adductor Machine", sets: 3, reps: 12, weight: "120" },
        { id: "l2d2", name: "Abduction Machine", sets: 3, reps: 12, weight: "110" },
        { id: "l2e", name: "Seated Calf Raises", sets: 4, reps: 15, weight: "35" },
        { id: "l2f", name: "Walking Lunge Burnout", sets: 3, reps: 0, weight: "BW" },
      ],
    },
  ],
};

const DEFAULT_BODY = {
  start: 190, goal: 220, height: `5'11"`,
  cals: 2700, protein: 150, carbs: 400,
  phase: "bulk", bf: null,
  weights: [],
};

// ---------- Substitutes (biomechanically matched) ----------
const SUBS = {
  u1a: ["Dumbbell Bench Press", "Smith Machine Bench", "Machine Chest Press"],
  u1b: ["Incline Barbell Press", "Incline Smith Press", "Incline Machine Press"],
  u1c: ["Assisted Dips", "Decline DB Press"],
  u1c2: ["Assisted Dips", "Seated Dip Machine Alt", "Close Grip Smith Press"],
  u1d: ["T-Bar Row", "Machine Row", "Incline Bench DB Row"],
  u1e: ["Machine Row", "Single Arm Cable Row", "Wide Grip Cable Row"],
  u1f: ["Cable Pushdown", "EZ Bar Skullcrushers", "Single Arm OH Extension"],
  u1g: ["EZ Bar Curl", "Cable Curl", "Machine Curl"],
  l1a: ["Kettlebell Sumo DL", "Barbell Sumo DL", "Goblet Squat"],
  l1b: ["Leg Press (Low Feet)", "Smith Machine Squat", "Goblet Squat"],
  l1c: ["Dumbbell RDL", "45° Back Extension", "Good Morning"],
  l1d: ["Single Leg Extension", "Sissy Squat", "Leg Press (Quad Bias)"],
  l1e: ["Seated Hamstring Curl", "Single Leg Curl", "Nordic Curl"],
  l1f: ["Smith Calf Raise", "Leg Press Calf Press", "Single Leg Calf Raise"],
  saa: ["Standing Barbell OHP", "Arnold Press", "Smith Machine OHP"],
  sab: ["Cable Lateral Raise", "Machine Lateral Raise", "Lean-Away DB Lateral"],
  sac: ["Bent Over Rear Delt Fly", "Face Pulls", "Cable Rear Delt Fly"],
  sad: ["Weighted Dips", "JM Press", "Smith Close Grip Bench"],
  sae: ["DB Hammer Curl", "Cross-Body Hammer Curl", "Rope Cable Curl"],
  saf: ["Bayesian Cable Curl", "Spider Curl", "Seated DB Curl"],
  sag: ["EZ Bar Preacher Curl", "Concentration Curl", "Spider Curl"],
  u2a: ["Lat Pulldown (Neutral)", "Assisted Pull Up Machine", "Wide Grip Pulldown"],
  u2b: ["Barbell Row", "Chest Supported Row", "Seated Cable Row"],
  u2c: ["Incline Barbell Press", "Incline Smith Press", "Incline Machine Press"],
  u2d: ["Dumbbell Bench Press", "Smith Machine Bench", "Barbell Bench Press"],
  u2e: ["Pec Deck", "Flat DB Fly", "Cable Crossover (Mid)"],
  u2f: ["Cable Pushdown", "Overhead Rope Extension", "DB Kickbacks"],
  u2g: ["Cable Curl", "Barbell Drag Curl", "Bayesian Cable Curl"],
  l2a: ["Barbell Deadlift", "Rack Pull", "DB Deadlift"],
  l2b: ["Hack Squat", "Smith Machine Squat", "Goblet Squat"],
  l2c: ["Reverse Lunge", "Step Ups", "Smith Split Squat"],
  l2d: ["Cable Hip Adduction", "Sumo Goblet Squat", "Copenhagen Plank"],
  l2d2: ["Cable Hip Abduction", "Banded Lateral Walks", "Side-Lying Leg Raise"],
  l2e: ["Standing Calf Raise", "Leg Press Calf Press", "Smith Calf Raise"],
  l2f: ["Step Up Burnout", "Sled Push", "Reverse Lunge Burnout"],
};
const isBigLift = (name) => /bench|deadlift|squat|ohp|chest press|row|pull/i.test(name);
const restSecs = (name) => (isBigLift(name) ? 150 : 90);

const todayStr = () => new Date().toISOString().slice(0, 10);
const addWeeks = (dateStr, w) => {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + w * 7);
  return d.toISOString().slice(0, 10);
};
// 12-month roadmap: cut → lean gain → mini-cut (Garthe 2011 cut rate, ~0.5 lb/wk gain lane)
function makePlan(start, fromWeight) {
  const w0 = fromWeight || 190;
  const p1End = addWeeks(start, 12);
  const p2End = addWeeks(p1End, 32);
  const p3End = addWeeks(p2End, 6);
  return [
    { id: "p1", label: "Cut — reveal the base", phase: "cut", start, end: p1End, from: w0, to: w0 - 14 },
    { id: "p2", label: "Lean gain — build", phase: "bulk", start: p1End, end: p2End, from: w0 - 14, to: w0 + 1 },
    { id: "p3", label: "Mini-cut — peak", phase: "cut", start: p2End, end: p3End, from: w0 + 1, to: w0 - 5 },
  ];
}
function activePlanPhase(plan) {
  const t = todayStr();
  return plan.find((p) => t >= p.start && t < p.end) || (t < plan[0].start ? plan[0] : plan[plan.length - 1]);
}
function planTarget(p) {
  const t = new Date(todayStr() + "T12:00:00").getTime();
  const a = new Date(p.start + "T12:00:00").getTime();
  const b = new Date(p.end + "T12:00:00").getTime();
  const prog = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p.from + (p.to - p.from) * prog;
}
const fmtDate = (d) => {
  const dt = new Date(d + "T12:00:00");
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// ---------- Storage helpers (localStorage-backed, persists on device) ----------
async function loadKey(key, fallback) {
  try {
    const v = localStorage.getItem("bp:" + key);
    return v != null ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
async function saveKey(key, val) {
  try { localStorage.setItem("bp:" + key, JSON.stringify(val)); } catch (e) { console.error("save failed", e); }
}

// ---------- Progression engine ----------
function lastLogFor(logs, exId, sub) {
  for (let i = logs.length - 1; i >= 0; i--) {
    const e = logs[i].entries?.[exId];
    if (e && (e.sub || null) === (sub || null) && e.sets?.some((s) => s.done)) return { log: logs[i], entry: e };
  }
  return null;
}
function suggestion(logs, ex, sub) {
  const last = lastLogFor(logs, ex.id, sub);
  if (!last) return null;
  const done = last.entry.sets.filter((s) => s.done);
  if (done.length < ex.sets) return null;
  const allHit = done.every((s) => Number(s.r) >= ex.reps);
  if (allHit) {
    return { type: "up", amt: isBigLift(sub || ex.name) ? 5 : 2.5 };
  }
  const totalReps = done.reduce((a, s) => a + Number(s.r || 0), 0);
  if (totalReps < ex.sets * ex.reps * 0.7) return { type: "hold" };
  return null;
}

// ---------- Bodyweight trend ----------
function trend(weights) {
  if (weights.length < 2) return null;
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const now = new Date(sorted[sorted.length - 1].date + "T12:00:00").getTime();
  const wk = 7 * 86400000;
  const recent = sorted.filter((w) => now - new Date(w.date + "T12:00:00").getTime() < wk);
  const prior = sorted.filter((w) => {
    const t = now - new Date(w.date + "T12:00:00").getTime();
    return t >= wk && t < 2 * wk;
  });
  if (!recent.length || !prior.length) return null;
  const avg = (arr) => arr.reduce((a, w) => a + w.lbs, 0) / arr.length;
  return { rate: avg(recent) - avg(prior), recentAvg: avg(recent) };
}
function calAdvice(t, cals, phase) {
  if (!t) return { msg: "Log weight ~3x/week. After 2 weeks I'll auto-calibrate your calories.", color: C.muted };
  const r = t.rate;
  if (phase === "cut") {
    if (r > -0.4) return { msg: `Losing ${Math.abs(r).toFixed(1)} lb/wk — too slow for a mini-cut. Drop to ${cals - 200} cal/day.`, color: C.brass };
    if (r < -1.2) return { msg: `Losing ${Math.abs(r).toFixed(1)} lb/wk — too fast, you'll bleed muscle. Add back to ${cals + 150} cal/day.`, color: C.red };
    return { msg: `Losing ${Math.abs(r).toFixed(1)} lb/wk — perfect cut pace. Hold ${cals} cal/day.`, color: C.green };
  }
  if (r < 0.25) return { msg: `Gaining ${r.toFixed(1)} lb/wk — too slow. Eat ${cals + 200} cal/day this week.`, color: C.brass };
  if (r > 1.0) return { msg: `Gaining ${r.toFixed(1)} lb/wk — too fast, that's fat. Pull back to ${cals - 150} cal/day.`, color: C.red };
  return { msg: `Gaining ${r.toFixed(1)} lb/wk — perfect lane. Hold ${cals} cal/day.`, color: C.green };
}

// ---------- AI coach ----------
function buildContext(body, logs, program) {
  const t = trend(body.weights);
  const latest = body.weights.length ? body.weights[body.weights.length - 1].lbs : body.start;
  const roadmap = body.plan
    ? body.plan.map((p) => `${p.label} (${p.phase}): ${p.start} to ${p.end}, ${p.from}→${p.to} lb`).join("; ")
    : "none";
  const activeP = body.plan ? activePlanPhase(body.plan) : null;
  const recent = logs.slice(-3).map((l) => {
    const day = program.days.find((d) => d.id === l.dayId);
    const lines = Object.entries(l.entries || {}).map(([exId, e]) => {
      const ex = day?.exercises.find((x) => x.id === exId);
      const sets = e.sets.filter((s) => s.done).map((s) => `${s.w}x${s.r}${s.rp ? "RP" : ""}`).join(", ");
      const nm = e.sub ? `${e.sub} (subbed for ${ex?.name})` : ex?.name || exId;
      return sets ? `${nm}: ${sets}` : null;
    }).filter(Boolean);
    return `${l.date} ${day?.name}: ${lines.join(" | ")}`;
  }).join("\n");
  return `You are an evidence-based hypertrophy coach for Daniel. Be direct, concise, no fluff, no emoji. Push back when he's wrong. Ground advice in training science (volume landmarks, progressive overload, 0.8-1g/lb protein, 0.5-0.75 lb/wk gain rate for lean bulking).

CLIENT: Male, ${body.height}, currently ${latest} lb, long-term goal ${body.goal} lb (started ${body.start}). CURRENT PHASE: ${(body.phase || "bulk").toUpperCase()}${body.bf != null ? `, est. body fat ${body.bf}%` : ""}. Strategy notes: evidence (Trexler/Nuckols p-ratio review) shows body fat % doesn't meaningfully blunt hypertrophy in lifters, so continuous lean bulking at ~0.5 lb/wk is valid; mini-cuts are for appearance/health/motivation, capped at 6-8 weeks with hard stop rules (8-10 lb down, or lifts dropping 2+ weeks). He was skinny-fat at 150 lb before — never advise cutting below ~180 in this phase of his career; muscle retention is priority #1 on cuts. Nutrition targets: ${body.cals} cal, ${body.protein}g protein, ${body.carbs}g carbs.
WEIGHT TREND: ${t ? `${t.rate >= 0 ? "+" : ""}${t.rate.toFixed(2)} lb/week, 7-day avg ${t.recentAvg.toFixed(1)} lb` : "insufficient data"}.
12-MONTH ROADMAP: ${roadmap}.${activeP ? ` Active roadmap phase: ${activeP.label}, today's target weight ${planTarget(activeP).toFixed(1)} lb. Cut pace per Garthe 2011: ~0.7% BW/week preserves (even gains) lean mass; gain pace 0.5 lb/week.` : ""}
PROGRAM: 5-day split (Upper 1, Lower 1, Shoulders/Arms, Upper 2, Lower 2), mostly 3x10, experimenting with rest-pause.
RECENT SESSIONS:
${recent || "none logged yet"}

Answer his question as his coach. Keep responses under 250 words unless he asks for a program.`;
}

async function askCoach(context, history, userMsg) {
  const transcript = history.slice(-10).map((m) => `${m.role === "user" ? "Daniel" : "Coach"}: ${m.text}`).join("\n\n");
  const res = await fetch("/.netlify/functions/coach", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: `${context}\n\nRECENT CONVERSATION:\n${transcript || "(first message)"}\n\nDaniel's new message: ${userMsg}`,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error || `HTTP ${res.status}`);
  }
  const data = await res.json();
  if (!data.text) throw new Error("Empty response");
  return data.text;
}

// ---------- Mesocycle wave (4-week block) ----------
const PHASES = { 1: "Base", 2: "Build", 3: "Peak", 4: "Deload" };
function mesoWeek(body) {
  const start = body.mesoStart || todayStr();
  const days = Math.max(0, Math.floor((new Date(todayStr() + "T12:00:00") - new Date(start + "T12:00:00")) / 86400000));
  return (Math.floor(days / 7) % 4) + 1;
}
function directive(week, ex) {
  const big = /bench|deadlift|squat|ohp|chest press|row|pull/i.test(ex.name);
  if (week === 4) return { tag: "DELOAD", text: "Half sets, stop 4 reps shy of failure. Recovery is where growth lands — don't skip or 'push through' this week." };
  if (big) {
    if (week === 1) return { tag: "RIR 2-3", text: "Stop 2-3 reps short of failure. Crisp form, full range, own every rep." };
    if (week === 2) return { tag: "RIR 1-2", text: "Push closer — leave only 1-2 reps in the tank on every set." };
    return { tag: "RIR 0-1 · AMRAP", text: "Final set: as many clean reps as you've got. Log the true number — it sets next block's weights." };
  }
  if (week === 1) return { tag: "RIR 1-2", text: "Slow 2-3 second negatives. Feel the target muscle, not momentum." };
  if (week === 2) return { tag: "REST-PAUSE", text: "Final set only: go to failure, rest 15-20s, squeeze out 4-6 more. Tap RP on that set." };
  return { tag: "REST-PAUSE ×2", text: "Final set: failure → 15-20s rest → reps → 15-20s rest → reps again. Tap RP." };
}

// ---------- Components ----------
function PlateBar({ current, start, goal }) {
  const total = goal - start;
  const gained = Math.max(0, Math.min(total, current - start));
  const slots = 6; // 30 lb in 5-lb plates
  const filled = Math.floor((gained / total) * slots);
  return (
    <div className="flex items-center gap-1 mt-3" aria-label={`${gained.toFixed(0)} of ${total} lb gained`}>
      <div style={{ width: 28, height: 4, background: C.muted, borderRadius: 2 }} />
      {Array.from({ length: slots }).map((_, i) => (
        <div key={i} style={{
          width: 10, borderRadius: 3, transition: "all .3s",
          height: 26 + i * 3,
          background: i < filled ? C.brass : C.surface2,
          border: `1px solid ${i < filled ? C.brassDim : C.line}`,
        }} />
      ))}
      <div style={{ width: 16, height: 4, background: C.muted, borderRadius: 2 }} />
      <span className="bp-display bp-num ml-2" style={{ color: C.brass, fontSize: 14 }}>
        {(start + gained).toFixed(0)} / {goal}
      </span>
    </div>
  );
}

function WeightChart({ weights, goal }) {
  if (weights.length < 2) return (
    <div className="text-sm py-6 text-center" style={{ color: C.muted }}>
      Log at least two weigh-ins to see your trend line.
    </div>
  );
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
  const W = 320, H = 120, P = 8;
  const lbs = sorted.map((w) => w.lbs);
  const min = Math.min(...lbs) - 1, max = Math.max(...lbs, goal * 0 + Math.max(...lbs)) + 1;
  const x = (i) => P + (i / (sorted.length - 1)) * (W - 2 * P);
  const y = (v) => H - P - ((v - min) / (max - min)) * (H - 2 * P);
  const path = sorted.map((w, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(w.lbs).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 140 }}>
      <path d={path} fill="none" stroke={C.brass} strokeWidth="2" />
      {sorted.map((w, i) => (
        <circle key={i} cx={x(i)} cy={y(w.lbs)} r="2.5" fill={C.bg} stroke={C.brass} strokeWidth="1.5" />
      ))}
      <text x={x(sorted.length - 1) - 4} y={y(lbs[lbs.length - 1]) - 6} fill={C.text} fontSize="10" textAnchor="end" className="bp-num">
        {lbs[lbs.length - 1].toFixed(1)}
      </text>
    </svg>
  );
}

// ---------- Main app ----------
export default function App() {
  const [tab, setTab] = useState("train");
  const [program, setProgram] = useState(null);
  const [logs, setLogs] = useState(null);
  const [body, setBody] = useState(null);
  const [chat, setChat] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // active session
  const [dayId, setDayId] = useState(null);
  const [session, setSession] = useState(null);
  const [brief, setBrief] = useState(null);
  const [briefBusy, setBriefBusy] = useState(false);
  const [swapOpen, setSwapOpen] = useState(null);
  const [rest, setRest] = useState(null); // { until, total, label }
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!rest) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [rest]);

  const swapExercise = (exId, subName) => {
    setSession((s) => {
      const cur = s.entries[exId];
      const ex = program.days.find((d) => d.id === s.dayId).exercises.find((x) => x.id === exId);
      const last = lastLogFor(logs, exId, subName);
      const w = last ? last.entry.sets[0]?.w : subName ? "" : ex.weight;
      const sets = cur.sets.map((st) => ({ ...st, w, done: false }));
      const entry = { sets };
      if (subName) entry.sub = subName;
      return { ...s, entries: { ...s.entries, [exId]: entry } };
    });
    setSwapOpen(null);
  };

  useEffect(() => {
    (async () => {
      const [p, l, b, c] = await Promise.all([
        loadKey("bp-program", DEFAULT_PROGRAM),
        loadKey("bp-logs", []),
        loadKey("bp-body", DEFAULT_BODY),
        loadKey("bp-chat", []),
      ]);
      if (!b.mesoStart) b.mesoStart = todayStr();
      if (!b.plan) b.plan = makePlan(todayStr(), b.weights.length ? b.weights[b.weights.length - 1].lbs : b.start);
      setProgram(p); setLogs(l); setBody(b); setChat(c); setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) saveKey("bp-logs", logs); }, [logs, loaded]);
  useEffect(() => { if (loaded) saveKey("bp-body", body); }, [body, loaded]);
  useEffect(() => { if (loaded) saveKey("bp-chat", chat.slice(-30)); }, [chat, loaded]);

  if (!loaded) return (
    <div className="bp-body min-h-screen flex items-center justify-center" style={{ background: C.bg, color: C.muted }}>
      <style>{FONT_CSS}</style>
      Loading your training data…
    </div>
  );

  const latestWeight = body.weights.length ? body.weights[body.weights.length - 1].lbs : body.start;
  const t = trend(body.weights);
  const phase = body.phase || "bulk";
  const advice = calAdvice(t, body.cals, phase);

  // ----- session handlers -----
  const startSession = (id) => {
    const day = program.days.find((d) => d.id === id);
    const wk = mesoWeek(body);
    const entries = {};
    day.exercises.forEach((ex) => {
      const last = lastLogFor(logs, ex.id);
      const w = last ? last.entry.sets[0]?.w : ex.weight;
      const n = wk === 4 ? Math.max(1, Math.ceil(ex.sets / 2)) : ex.sets;
      entries[ex.id] = { sets: Array.from({ length: n }).map(() => ({ w, r: ex.reps || "", rp: false, done: false })) };
    });
    setBrief(null);
    setDayId(id);
    setSession({ id: Date.now().toString(), date: todayStr(), dayId: id, week: wk, entries });
  };
  const updateSet = (exId, i, field, val) => {
    setSession((s) => {
      const cur = s.entries[exId];
      const sets = cur.sets.map((st, j) => (j === i ? { ...st, [field]: val } : st));
      return { ...s, entries: { ...s.entries, [exId]: { ...cur, sets } } };
    });
  };
  const finishSession = () => {
    setLogs((l) => [...l, session]);
    setSession(null); setDayId(null);
  };

  const day = dayId ? program.days.find((d) => d.id === dayId) : null;

  return (
    <div className="bp-body min-h-screen pb-24" style={{ background: C.bg, color: C.text }}>
      <style>{FONT_CSS}</style>

      {/* Header */}
      <header className="px-5 pt-6 pb-4" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div className="flex items-baseline justify-between">
          <h1 className="bp-display" style={{ fontSize: 26, color: C.text }}>
            BULL <span style={{ color: C.brass }}>PROTOCOL</span>
          </h1>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded-full bp-display" style={{ color: phase === "cut" ? C.red : C.green, border: `1px solid ${phase === "cut" ? C.red : C.green}` }}>
              {phase === "cut" ? "CUT" : "BULK"}
            </span>
            <span className="bp-num text-sm" style={{ color: C.muted }}>{latestWeight.toFixed(1)} lb</span>
          </div>
        </div>
        <PlateBar current={latestWeight} start={body.start} goal={body.goal} />
      </header>

      {/* ---- TRAIN ---- */}
      {tab === "train" && !session && (
        <div className="px-5 py-5 space-y-3">
          <p className="text-sm" style={{ color: C.muted }}>Pick today's session. Weights prefill from your last log; gold arrows mean you earned a load increase.</p>
          {program.days.map((d) => {
            const ups = d.exercises.filter((ex) => suggestion(logs, ex)?.type === "up").length;
            return (
              <button key={d.id} onClick={() => startSession(d.id)}
                className="w-full text-left px-4 py-4 rounded-xl flex items-center justify-between"
                style={{ background: C.surface, border: `1px solid ${C.line}` }}>
                <div>
                  <div className="bp-display" style={{ fontSize: 17 }}>{d.name}</div>
                  <div className="text-xs mt-1" style={{ color: C.muted }}>{d.exercises.length} exercises</div>
                </div>
                {ups > 0 && <span className="text-xs px-2 py-1 rounded-full bp-num" style={{ color: C.bg, background: C.brass, fontWeight: 700 }}>↑ {ups} ready</span>}
              </button>
            );
          })}
        </div>
      )}

      {tab === "train" && session && day && (
        <div className="px-4 py-4 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="bp-display" style={{ fontSize: 20 }}>{day.name}</h2>
            <button onClick={() => { setSession(null); setDayId(null); }} className="text-xs" style={{ color: C.muted }}>Discard</button>
          </div>

          <div className="rounded-xl p-3 flex items-center justify-between" style={{ background: C.surface, border: `1px solid ${session.week === 4 ? C.green : C.brassDim}` }}>
            <div>
              <div className="bp-display" style={{ fontSize: 14, color: session.week === 4 ? C.green : C.brass }}>
                WEEK {session.week} / 4 — {PHASES[session.week].toUpperCase()}
              </div>
              <div className="text-xs mt-0.5" style={{ color: C.muted }}>
                {session.week === 4 ? "Recovery week. Sets are already halved." : session.week === 1 ? "Build momentum. Leave reps in reserve." : session.week === 2 ? "Intensity rises. Rest-pause unlocks on isolations." : "Peak week. Compounds end in AMRAP."}
              </div>
            </div>
            <button onClick={async () => {
              if (briefBusy) return;
              setBriefBusy(true);
              try {
                const ctx = buildContext(body, logs, program);
                const q = `Give me a pre-session briefing for ${day.name}, week ${session.week} (${PHASES[session.week]}). Max 3 short lines: my #1 progression target today, one technique focus, one warning from my recent logs. Under 70 words, no preamble.`;
                const text = await askCoach(ctx, [], q);
                setBrief(text);
              } catch (e) {
                setBrief(`Coach unreachable (${e.message}). Train the plan — the directives below still apply.`);
              } finally { setBriefBusy(false); }
            }}
              className="text-xs px-3 py-2 rounded-lg bp-display"
              style={{ background: C.surface2, color: C.brass, border: `1px solid ${C.brassDim}` }}>
              {briefBusy ? "…" : "BRIEF ME"}
            </button>
          </div>
          {brief && (
            <div className="rounded-xl p-3 text-sm whitespace-pre-wrap" style={{ background: "rgba(232,184,75,0.07)", border: `1px solid ${C.brassDim}` }}>
              {brief}
            </div>
          )}

          {day.exercises.map((ex) => {
            const entry = session.entries[ex.id];
            if (!entry) return null;
            const activeName = entry.sub || ex.name;
            const sug = suggestion(logs, ex, entry.sub);
            const dir = directive(session.week, { ...ex, name: activeName });
            const subs = SUBS[ex.id] || [];
            return (
              <div key={ex.id} className="rounded-xl p-3" style={{ background: C.surface, border: `1px solid ${entry.sub ? C.brassDim : C.line}` }}>
                <div className="flex items-center justify-between mb-1 gap-2">
                  <div className="font-semibold text-sm">
                    {activeName}
                    {entry.sub && <span className="text-xs font-normal ml-1.5" style={{ color: C.brass }}>sub</span>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs bp-num" style={{ color: C.muted }}>{entry.sets.length}×{ex.reps || "max"}</span>
                    {subs.length > 0 && (
                      <button onClick={() => setSwapOpen(swapOpen === ex.id ? null : ex.id)}
                        className="text-xs px-2 py-1 rounded"
                        style={{ background: swapOpen === ex.id ? "rgba(232,184,75,0.15)" : C.surface2, color: swapOpen === ex.id ? C.brass : C.muted, border: `1px solid ${C.line}` }}
                        aria-label="swap exercise">
                        ⇄ Swap
                      </button>
                    )}
                  </div>
                </div>
                {swapOpen === ex.id && (
                  <div className="flex flex-wrap gap-1.5 mb-2 p-2 rounded-lg" style={{ background: C.surface2, border: `1px solid ${C.line}` }}>
                    <div className="w-full text-xs mb-0.5" style={{ color: C.muted }}>Machine taken? Same muscle, same stimulus:</div>
                    {entry.sub && (
                      <button onClick={() => swapExercise(ex.id, null)} className="text-xs px-2 py-1.5 rounded-lg"
                        style={{ background: C.bg, color: C.text, border: `1px solid ${C.brassDim}` }}>
                        ← Back to {ex.name}
                      </button>
                    )}
                    {subs.filter((s) => s !== entry.sub).map((s) => {
                      const hist = lastLogFor(logs, ex.id, s);
                      return (
                        <button key={s} onClick={() => swapExercise(ex.id, s)} className="text-xs px-2 py-1.5 rounded-lg"
                          style={{ background: C.bg, color: C.text, border: `1px solid ${C.line}` }}>
                          {s}{hist ? ` · last ${hist.entry.sets[0]?.w}` : ""}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="flex items-start gap-2 mb-2">
                  <span className="text-xs px-1.5 py-0.5 rounded shrink-0 bp-num" style={{ background: C.surface2, color: session.week === 4 ? C.green : C.brass, border: `1px solid ${C.line}`, fontWeight: 700 }}>{dir.tag}</span>
                  <span className="text-xs" style={{ color: C.muted }}>{dir.text}</span>
                </div>
                {sug?.type === "up" && (
                  <div className="text-xs mb-2 px-2 py-1 rounded inline-block bp-num" style={{ background: "rgba(232,184,75,0.12)", color: C.brass }}>
                    ↑ All sets hit last time — add {sug.amt} lb
                  </div>
                )}
                {sug?.type === "hold" && (
                  <div className="text-xs mb-2 px-2 py-1 rounded inline-block" style={{ background: "rgba(217,101,91,0.12)", color: C.red }}>
                    Missed reps badly last time — hold or drop 5%
                  </div>
                )}
                <div className="space-y-1.5">
                  {entry.sets.map((st, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-xs w-4 bp-num" style={{ color: C.muted }}>{i + 1}</span>
                      <input inputMode="decimal" value={st.w ?? ""} onChange={(e) => updateSet(ex.id, i, "w", e.target.value)}
                        className="w-16 px-2 py-1.5 rounded text-sm bp-num text-center"
                        style={{ background: C.surface2, border: `1px solid ${C.line}`, color: C.text }} aria-label="weight" />
                      <span className="text-xs" style={{ color: C.muted }}>×</span>
                      <input inputMode="numeric" value={st.r ?? ""} onChange={(e) => updateSet(ex.id, i, "r", e.target.value)}
                        className="w-12 px-2 py-1.5 rounded text-sm bp-num text-center"
                        style={{ background: C.surface2, border: `1px solid ${C.line}`, color: C.text }} aria-label="reps" />
                      <button onClick={() => updateSet(ex.id, i, "rp", !st.rp)}
                        className="text-xs px-1.5 py-1 rounded"
                        style={{ background: st.rp ? "rgba(232,184,75,0.15)" : "transparent", color: st.rp ? C.brass : C.muted, border: `1px solid ${st.rp ? C.brassDim : C.line}` }}>
                        RP
                      </button>
                      <button onClick={() => {
                        const marking = !st.done;
                        updateSet(ex.id, i, "done", marking);
                        if (marking) {
                          const secs = restSecs(activeName);
                          setRest({ until: Date.now() + secs * 1000, total: secs, label: activeName });
                        }
                      }}
                        className="ml-auto w-8 h-8 rounded-full text-sm"
                        style={{ background: st.done ? C.brass : C.surface2, color: st.done ? C.bg : C.muted, border: `1px solid ${st.done ? C.brassDim : C.line}`, fontWeight: 700 }}
                        aria-label="mark set done">
                        ✓
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          <button onClick={finishSession} className="w-full py-3.5 rounded-xl bp-display"
            style={{ background: C.brass, color: C.bg, fontSize: 16 }}>
            FINISH SESSION
          </button>
        </div>
      )}

      {/* Rest timer */}
      {session && rest && (() => {
        const remaining = Math.ceil((rest.until - Date.now()) / 1000);
        const done = remaining <= 0;
        const mm = Math.max(0, Math.floor(remaining / 60));
        const ss = Math.max(0, remaining % 60);
        return (
          <button onClick={() => setRest(null)}
            className="fixed left-4 right-4 rounded-xl py-2.5 px-4 flex items-center justify-between"
            style={{ bottom: 64, background: done ? C.green : C.surface, color: done ? C.bg : C.text, border: `1px solid ${done ? C.green : C.brassDim}`, zIndex: 50 }}>
            <span className="text-xs font-semibold">{done ? "GO — next set" : `Resting · ${rest.label}`}</span>
            <span className="bp-display bp-num" style={{ fontSize: 18 }}>{done ? "0:00" : `${mm}:${ss.toString().padStart(2, "0")}`}</span>
          </button>
        );
      })()}

      {/* ---- BODY ---- */}
      {tab === "body" && <BodyTab body={body} setBody={setBody} advice={advice} t={t} />}

      {/* ---- HISTORY ---- */}
      {tab === "history" && <HistoryTab logs={logs} program={program} />}

      {/* ---- COACH ---- */}
      {tab === "coach" && <CoachTab chat={chat} setChat={setChat} body={body} logs={logs} program={program} />}

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 flex" style={{ background: C.surface, borderTop: `1px solid ${C.line}` }}>
        {[["train", "Train"], ["body", "Body"], ["history", "History"], ["coach", "Coach"]].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className="flex-1 py-3.5 text-xs font-semibold"
            style={{ color: tab === id ? C.brass : C.muted, borderTop: `2px solid ${tab === id ? C.brass : "transparent"}` }}>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

// ---------- Body tab ----------
function BodyTab({ body, setBody, advice, t }) {
  const [w, setW] = useState("");
  const addWeight = () => {
    const lbs = parseFloat(w);
    if (!lbs || lbs < 100 || lbs > 400) return;
    setBody((b) => ({
      ...b,
      weights: [...b.weights.filter((x) => x.date !== todayStr()), { date: todayStr(), lbs }].sort((a, c) => a.date.localeCompare(c.date)),
    }));
    setW("");
  };
  const setNum = (field) => (e) => {
    const v = parseInt(e.target.value || "0", 10);
    setBody((b) => ({ ...b, [field]: v }));
  };
  return (
    <div className="px-5 py-5 space-y-4">
      {body.plan && (() => {
        const active = activePlanPhase(body.plan);
        const target = planTarget(active);
        const latest = body.weights.length ? body.weights[body.weights.length - 1].lbs : body.start;
        const diff = latest - target;
        const onTrack = Math.abs(diff) <= 2;
        const mismatch = (body.phase || "bulk") !== active.phase;
        return (
          <div className="rounded-xl p-4" style={{ background: C.surface, border: `1px solid ${C.brassDim}` }}>
            <div className="text-xs font-semibold mb-2" style={{ color: C.muted }}>12-MONTH ROADMAP</div>
            <div className="space-y-2">
              {body.plan.map((p) => {
                const isActive = p.id === active.id;
                const past = todayStr() >= p.end;
                return (
                  <div key={p.id} className="flex items-center justify-between rounded-lg px-3 py-2"
                    style={{ background: isActive ? "rgba(232,184,75,0.08)" : "transparent", border: `1px solid ${isActive ? C.brassDim : C.line}`, opacity: past ? 0.45 : 1 }}>
                    <div>
                      <div className="text-sm font-semibold" style={{ color: isActive ? C.brass : C.text }}>{p.label}</div>
                      <div className="text-xs bp-num" style={{ color: C.muted }}>{fmtDate(p.start)} → {fmtDate(p.end)}</div>
                    </div>
                    <div className="text-sm bp-num text-right" style={{ color: p.phase === "cut" ? C.red : C.green }}>
                      {p.from} → {p.to}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="text-xs mt-3 px-2 py-1.5 rounded bp-num" style={{ background: C.surface2, color: onTrack ? C.green : C.brass }}>
              Today's target: {target.toFixed(1)} lb · You: {latest.toFixed(1)} ({diff >= 0 ? "+" : ""}{diff.toFixed(1)}) — {onTrack ? "on track" : diff > 0 ? "above the line; the calorie verdict will pull you back" : "below the line; don't outrun the plan"}
            </div>
            {mismatch && (
              <button onClick={() => setBody((b) => ({ ...b, phase: active.phase }))}
                className="w-full mt-2 py-2.5 rounded-lg bp-display"
                style={{ background: active.phase === "cut" ? C.red : C.green, color: C.bg, fontSize: 13 }}>
                ROADMAP SAYS: FLIP TO {active.phase.toUpperCase()}
              </button>
            )}
          </div>
        );
      })()}

      <div className="rounded-xl p-4" style={{ background: C.surface, border: `1px solid ${C.line}` }}>
        <div className="text-xs font-semibold mb-2" style={{ color: C.muted }}>PHASE</div>
        <div className="flex gap-2">
          {[["bulk", "BULK", C.green], ["cut", "CUT", C.red]].map(([id, label, col]) => (
            <button key={id} onClick={() => setBody((b) => ({ ...b, phase: id }))}
              className="flex-1 py-2.5 rounded-lg bp-display"
              style={{
                background: (body.phase || "bulk") === id ? "rgba(232,184,75,0.10)" : C.surface2,
                color: (body.phase || "bulk") === id ? col : C.muted,
                border: `1px solid ${(body.phase || "bulk") === id ? col : C.line}`,
                fontSize: 14,
              }}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-sm">Body fat estimate (%)</span>
          <input inputMode="decimal" value={body.bf ?? ""} placeholder="?"
            onChange={(e) => setBody((b) => ({ ...b, bf: e.target.value ? parseFloat(e.target.value) : null }))}
            className="w-20 px-3 py-2 rounded-lg bp-num text-right"
            style={{ background: C.surface2, border: `1px solid ${C.line}`, color: C.text }} />
        </div>
        {body.bf != null && (
          <div className="text-xs mt-2 px-2 py-1.5 rounded" style={{ background: C.surface2, color: C.muted }}>
            {body.phase === "cut"
              ? "Mini-cut stop rules — whichever hits first: (1) 6-8 weeks elapsed, (2) ~8-10 lb down, (3) main lifts drop 2+ weeks straight, (4) pouch visibly reduced. Then back to BULK. Abs are the final cut, not this one."
              : "No physiological requirement to cut — research shows body fat % doesn't meaningfully blunt muscle gain in lifters. Cut when the mirror, health markers, or motivation say so, in short 6-8 week blocks."}
          </div>
        )}
      </div>

      <div className="rounded-xl p-4" style={{ background: C.surface, border: `1px solid ${C.line}` }}>
        <div className="text-xs font-semibold mb-2" style={{ color: C.muted }}>WEIGH-IN (same time, same conditions)</div>
        <div className="flex gap-2">
          <input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} placeholder="lbs"
            className="flex-1 px-3 py-2.5 rounded-lg bp-num"
            style={{ background: C.surface2, border: `1px solid ${C.line}`, color: C.text }} />
          <button onClick={addWeight} className="px-5 rounded-lg bp-display" style={{ background: C.brass, color: C.bg }}>LOG</button>
        </div>
        <WeightChart weights={body.weights} goal={body.goal} />
      </div>

      <div className="rounded-xl p-4" style={{ background: C.surface, border: `1px solid ${advice.color === C.muted ? C.line : advice.color}` }}>
        <div className="text-xs font-semibold mb-1" style={{ color: C.muted }}>CALORIE VERDICT</div>
        <div className="text-sm" style={{ color: advice.color === C.muted ? C.text : advice.color }}>{advice.msg}</div>
        {t && <div className="text-xs mt-2 bp-num" style={{ color: C.muted }}>Target lane: +0.25 to +1.0 lb/week. You: {t.rate >= 0 ? "+" : ""}{t.rate.toFixed(2)}.</div>}
      </div>

      <div className="rounded-xl p-4 space-y-3" style={{ background: C.surface, border: `1px solid ${C.line}` }}>
        <div className="text-xs font-semibold" style={{ color: C.muted }}>NUTRITION TARGETS</div>
        {[["cals", "Calories"], ["protein", "Protein (g)"], ["carbs", "Carbs (g)"]].map(([f, label]) => (
          <div key={f} className="flex items-center justify-between">
            <span className="text-sm">{label}</span>
            <input inputMode="numeric" value={body[f]} onChange={setNum(f)}
              className="w-24 px-3 py-2 rounded-lg bp-num text-right"
              style={{ background: C.surface2, border: `1px solid ${C.line}`, color: C.text }} />
          </div>
        ))}
        {(body.phase === "cut" ? body.protein < 190 : body.protein < 170) && (
          <div className="text-xs px-2 py-1.5 rounded" style={{ background: "rgba(217,101,91,0.12)", color: C.red }}>
            {body.phase === "cut"
              ? "On a cut, protein is your muscle insurance — raise to 190-210g."
              : "Raise protein to 170-180g — cheap insurance while gaining."}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- History tab ----------
function HistoryTab({ logs, program }) {
  if (!logs.length) return (
    <div className="px-5 py-10 text-center text-sm" style={{ color: C.muted }}>
      No sessions yet. Finish your first workout and it shows up here.
    </div>
  );
  return (
    <div className="px-5 py-5 space-y-3">
      {[...logs].reverse().slice(0, 20).map((l) => {
        const day = program.days.find((d) => d.id === l.dayId);
        const setCount = Object.values(l.entries || {}).reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
        const vol = Object.values(l.entries || {}).reduce((a, e) =>
          a + e.sets.filter((s) => s.done).reduce((b, s) => b + (parseFloat(s.w) || 0) * (parseFloat(s.r) || 0), 0), 0);
        return (
          <div key={l.id} className="rounded-xl p-4 flex items-center justify-between" style={{ background: C.surface, border: `1px solid ${C.line}` }}>
            <div>
              <div className="font-semibold text-sm">{day?.name || l.dayId}</div>
              <div className="text-xs mt-0.5" style={{ color: C.muted }}>{fmtDate(l.date)}</div>
            </div>
            <div className="text-right bp-num">
              <div className="text-sm" style={{ color: C.brass }}>{setCount} sets</div>
              <div className="text-xs" style={{ color: C.muted }}>{(vol / 1000).toFixed(1)}k lb volume</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Coach tab ----------
function CoachTab({ chat, setChat, body, logs, program }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat, busy]);

  const send = async () => {
    const text = msg.trim();
    if (!text || busy) return;
    setMsg("");
    const next = [...chat, { role: "user", text }];
    setChat(next);
    setBusy(true);
    try {
      const ctx = buildContext(body, logs, program);
      const reply = await askCoach(ctx, chat.slice(-10), text);
      setChat([...next, { role: "assistant", text: reply }]);
    } catch (e) {
      setChat([...next, { role: "assistant", text: `Couldn't reach the coach: ${e.message}. Send it again — if it keeps failing, tell Claude in the main chat.` }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="px-4 py-4 flex flex-col" style={{ minHeight: "calc(100vh - 220px)" }}>
      <div className="flex-1 space-y-3 overflow-y-auto pb-3">
        {!chat.length && (
          <div className="text-sm rounded-xl p-4" style={{ background: C.surface, border: `1px solid ${C.line}`, color: C.muted }}>
            Your coach sees your live training logs, weight trend, and macros. Ask anything: "should I rest-pause my bench," "I stalled on hex bar pulls," "build my next mesocycle."
          </div>
        )}
        {chat.map((m, i) => (
          <div key={i} className="rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-wrap"
            style={{
              background: m.role === "user" ? "rgba(232,184,75,0.10)" : C.surface,
              border: `1px solid ${m.role === "user" ? C.brassDim : C.line}`,
              marginLeft: m.role === "user" ? 32 : 0,
              marginRight: m.role === "user" ? 0 : 32,
            }}>
            {m.text}
          </div>
        ))}
        {busy && <div className="text-xs px-1" style={{ color: C.muted }}>Coach is thinking…</div>}
        <div ref={endRef} />
      </div>
      <div className="flex gap-2 pt-2">
        <input value={msg} onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask your coach"
          className="flex-1 px-3.5 py-3 rounded-xl text-sm"
          style={{ background: C.surface2, border: `1px solid ${C.line}`, color: C.text }} />
        <button onClick={send} disabled={busy} className="px-5 rounded-xl bp-display"
          style={{ background: busy ? C.surface2 : C.brass, color: busy ? C.muted : C.bg }}>
          SEND
        </button>
      </div>
    </div>
  );
}
