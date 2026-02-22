import { useState, useEffect, useMemo, useCallback, useRef } from "react";

// ═══════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════

const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["To Do", "In Progress", "Completed"];

const CHARACTERS = [
  { id: "yoda",     name: "Yoda",            emoji: "🌿", role: "Jedi Grand Master",  side: "light",   quote: "Do or do not. There is no try.",                     color: "#4CAF50" },
  { id: "vader",    name: "Darth Vader",      emoji: "🦹‍♂️", role: "Sith Lord",        side: "dark",    quote: "I find your lack of faith disturbing.",               color: "#ef5350" },
  { id: "luke",     name: "Luke Skywalker",   emoji: "⚡", role: "Jedi Knight",        side: "light",   quote: "The Force will be with you, always.",                 color: "#42a5f5" },
  { id: "leia",     name: "Princess Leia",    emoji: "👸", role: "Rebel Leader",       side: "light",   quote: "Help me, Obi-Wan. You're my only hope.",              color: "#ab47bc" },
  { id: "han",      name: "Han Solo",         emoji: "🤠", role: "Smuggler",           side: "neutral", quote: "Never tell me the odds!",                             color: "#ff8f00" },
  { id: "rey",      name: "Rey",              emoji: "🌟", role: "Jedi",              side: "light",   quote: "I know all about waiting.",                           color: "#ffd54f" },
  { id: "obi",      name: "Obi-Wan Kenobi",   emoji: "🧙", role: "Jedi Master",        side: "light",   quote: "These aren't the droids you're looking for.",         color: "#26c6da" },
  { id: "grogu",    name: "Grogu",            emoji: "👶", role: "Force-Sensitive",    side: "light",   quote: "...(uses the Force adorably)",                        color: "#66bb6a" },
  { id: "kylo",     name: "Kylo Ren",         emoji: "😤", role: "Supreme Leader",     side: "dark",    quote: "Forget the past. Kill it if you have to.",            color: "#e53935" },
  { id: "mando",    name: "The Mandalorian",  emoji: "🪖", role: "Bounty Hunter",      side: "neutral", quote: "This is the way.",                                    color: "#78909c" },
  { id: "r2d2",     name: "R2-D2",           emoji: "🤖", role: "Astromech Droid",    side: "light",   quote: "*beep boop whistles proudly*",                        color: "#1565c0" },
  { id: "palpa",    name: "Emperor Palpatine",emoji: "⚡", role: "Galactic Emperor",   side: "dark",    quote: "Do it. Execute Order 66.",                            color: "#7b1fa2" },
];

const STATUS_META = {
  "To Do":       { color: "#42a5f5", bg: "rgba(66,165,245,0.12)",  icon: "○", label: "To Do"       },
  "In Progress": { color: "#ffa726", bg: "rgba(255,167,38,0.12)",  icon: "◑", label: "In Progress" },
  "Completed":   { color: "#66bb6a", bg: "rgba(102,187,106,0.12)", icon: "●", label: "Completed"   },
};

const PRIORITY_META = {
  Low:      { color: "#78909c", bg: "rgba(120,144,156,0.12)", icon: "▽" },
  Medium:   { color: "#42a5f5", bg: "rgba(66,165,245,0.12)",  icon: "◇" },
  High:     { color: "#ffa726", bg: "rgba(255,167,38,0.12)",  icon: "◆" },
  Critical: { color: "#ef5350", bg: "rgba(239,83,80,0.12)",   icon: "⬡" },
};

const FACTIONS = ["Rebel Alliance", "Galactic Empire", "Jedi Order", "Sith", "Mandalorian Clan", "Galactic Republic", "First Order", "Resistance"];

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const SEED_TASKS = [
  { id: genId(), title: "Plan the attack on the Death Star",      description: "Coordinate with Rebel pilots and study the thermal exhaust port blueprints carefully.",     priority: "Critical", status: "Completed",   dueDate: "2024-05-04", faction: "Rebel Alliance",   character: "leia",  createdAt: Date.now() - 864e5 * 6 },
  { id: genId(), title: "Complete Jedi training on Dagobah",      description: "Learn advanced Force techniques, lightsaber combat, and how to connect with the living Force.", priority: "High",     status: "In Progress", dueDate: "2024-12-31", faction: "Jedi Order",       character: "yoda",  createdAt: Date.now() - 864e5 * 3 },
  { id: genId(), title: "Repair the Millennium Falcon hyperdrive", description: "The hyperdrive motivator broke again. Fix it before the next jump to hyperspace.",            priority: "High",     status: "To Do",       dueDate: "2025-01-20", faction: "Rebel Alliance",   character: "han",   createdAt: Date.now() - 864e5 * 2 },
  { id: genId(), title: "Deliver supplies to Resistance base",    description: "Transport medical supplies and food rations through Imperial blockade to the hidden base.",    priority: "Medium",   status: "To Do",       dueDate: "2025-02-10", faction: "Resistance",       character: "rey",   createdAt: Date.now() - 864e5     },
  { id: genId(), title: "Negotiate with Jabba the Hutt",          description: "Settle the debt and secure a safe passage through Tatooine for the crew.",                    priority: "Low",      status: "In Progress", dueDate: "2025-03-15", faction: "Mandalorian Clan",  character: "han",   createdAt: Date.now() - 43200000  },
  { id: genId(), title: "Recruit pilots for the Rebellion",       description: "Travel to Outer Rim systems and convince skilled pilots to join the Rebel cause.",             priority: "Medium",   status: "Completed",   dueDate: "2024-11-01", faction: "Rebel Alliance",   character: "luke",  createdAt: Date.now() - 864e5 * 4 },
];

// ═══════════════════════════════════════════════════════════════
// THEME SYSTEM
// ═══════════════════════════════════════════════════════════════

const DARK = {
  bg:          "#04040e",
  bgSurface:   "#080818",
  bgCard:      "rgba(12,12,30,0.95)",
  bgInput:     "rgba(255,255,255,0.04)",
  bgPanel:     "rgba(8,8,22,0.92)",
  bgHover:     "rgba(255,215,0,0.06)",
  border:      "rgba(255,255,255,0.07)",
  borderGold:  "rgba(255,215,0,0.2)",
  text:        "#e4e4f4",
  textSub:     "#8888aa",
  textMuted:   "#44445a",
  gold:        "#ffd700",
  goldDim:     "#cc9900",
  goldGlow:    "rgba(255,215,0,0.45)",
  headerBg:    "rgba(2,2,12,0.96)",
  starOp:      0.8,
  nebula:      ["rgba(60,0,120,0.18)", "rgba(0,30,100,0.14)"],
  shadow:      "0 8px 40px rgba(0,0,0,0.7)",
  cardShadow:  "0 4px 24px rgba(0,0,0,0.6)",
};

const LIGHT = {
  bg:          "#eef1ff",
  bgSurface:   "#e4e8ff",
  bgCard:      "rgba(255,255,255,0.96)",
  bgInput:     "rgba(0,0,60,0.04)",
  bgPanel:     "rgba(230,233,255,0.95)",
  bgHover:     "rgba(180,140,0,0.06)",
  border:      "rgba(0,0,80,0.1)",
  borderGold:  "rgba(160,120,0,0.3)",
  text:        "#1a1a3a",
  textSub:     "#5555aa",
  textMuted:   "#aaaacc",
  gold:        "#b8860b",
  goldDim:     "#996600",
  goldGlow:    "rgba(184,134,11,0.35)",
  headerBg:    "rgba(240,243,255,0.97)",
  starOp:      0.25,
  nebula:      ["rgba(100,80,255,0.07)", "rgba(80,120,255,0.06)"],
  shadow:      "0 8px 40px rgba(0,0,80,0.12)",
  cardShadow:  "0 4px 24px rgba(0,0,80,0.08)",
};

// ═══════════════════════════════════════════════════════════════
// STAR FIELD
// ═══════════════════════════════════════════════════════════════

const STARS = Array.from({ length: 160 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 2.2 + 0.4,
  delay: Math.random() * 6,
  dur: 2.5 + Math.random() * 3,
}));

// ═══════════════════════════════════════════════════════════════
// UTILITY HOOKS
// ═══════════════════════════════════════════════════════════════

function useLocalStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}

// ═══════════════════════════════════════════════════════════════
// GLOBAL CSS
// ═══════════════════════════════════════════════════════════════

function GlobalCSS({ dark }) {
  const T = dark ? DARK : LIGHT;
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,300;0,400;0,500;0,600;0,700;0,900;1,400&family=Share+Tech+Mono&display=swap');
      *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
      html { scroll-behavior:smooth; }
      body { background:${T.bg}; overflow-x:hidden; }
      ::-webkit-scrollbar { width:5px; background:transparent; }
      ::-webkit-scrollbar-thumb { background:${T.gold}30; border-radius:4px; }
      ::-webkit-scrollbar-thumb:hover { background:${T.gold}50; }

      @keyframes twinkle   { 0%,100%{opacity:.9} 50%{opacity:.05} }
      @keyframes float     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-9px)} }
      @keyframes floatChar { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-6px) scale(1.04)} }
      @keyframes spin      { to{transform:rotate(360deg)} }
      @keyframes pulse     { 0%,100%{opacity:1} 50%{opacity:.55} }
      @keyframes glow      { 0%,100%{box-shadow:0 0 8px ${T.gold}30,0 0 20px ${T.gold}10} 50%{box-shadow:0 0 20px ${T.gold}70,0 0 50px ${T.gold}30} }
      @keyframes slideUp   { from{transform:translateY(28px);opacity:0} to{transform:translateY(0);opacity:1} }
      @keyframes slideDown { from{transform:translateY(-20px);opacity:0} to{transform:translateY(0);opacity:1} }
      @keyframes slideLeft { from{transform:translateX(30px);opacity:0} to{transform:translateX(0);opacity:1} }
      @keyframes fadeIn    { from{opacity:0} to{opacity:1} }
      @keyframes scaleIn   { from{transform:scale(.92);opacity:0} to{transform:scale(1);opacity:1} }
      @keyframes shake     { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-4px)} 75%{transform:translateX(4px)} }
      @keyframes notifIn   { from{transform:translateX(60px);opacity:0} to{transform:translateX(0);opacity:1} }
      @keyframes saber     { 0%,100%{opacity:.8} 50%{opacity:1;filter:brightness(1.3)} }
      @keyframes nebula    { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(2%,1.5%) scale(1.04)} }
      @keyframes cardIn    { from{transform:translateY(16px) scale(.97);opacity:0} to{transform:translateY(0) scale(1);opacity:1} }
      @keyframes progressFill { from{width:0%} to{width:var(--pct)} }
      @keyframes countUp   { from{transform:scale(.7);opacity:0} to{transform:scale(1);opacity:1} }
      @keyframes orbSpin   { from{transform:rotate(0deg) translateX(22px) rotate(0deg)} to{transform:rotate(360deg) translateX(22px) rotate(-360deg)} }

      .sw-card:hover       { transform:translateY(-5px) scale(1.01) !important; box-shadow: 0 12px 40px rgba(0,0,0,.5) !important; }
      .sw-btn:hover        { filter:brightness(1.15); transform:scale(1.04); }
      .sw-icon-btn:hover   { transform:scale(1.15) !important; }
      .sw-nav-btn:hover    { color:${T.gold} !important; }
      .sw-char-btn:hover   { border-color:${T.gold}70 !important; background:${T.bgHover} !important; }
      .sw-filter:hover     { border-color:${T.gold}50 !important; }
      .sw-status:hover     { opacity:.85; }

      input:focus, select:focus, textarea:focus {
        border-color: ${T.gold}60 !important;
        box-shadow: 0 0 0 3px ${T.gold}14 !important;
        outline: none;
      }
      input[type=date]::-webkit-calendar-picker-indicator {
        filter: ${dark ? "invert(.5)" : "invert(.3)"};
        cursor:pointer;
      }
      select option { background:${dark ? "#0a0a20" : "#f0f2ff"}; color:${T.text}; }

      .transition-theme { transition: background .45s, color .35s, border-color .35s, box-shadow .35s; }
    `}</style>
  );
}

// ═══════════════════════════════════════════════════════════════
// LIGHTSABER COMPONENT
// ═══════════════════════════════════════════════════════════════

function Lightsaber({ color = "#00bfff", size = 22, vertical = false }) {
  const style = {
    display: "inline-block",
    width: vertical ? 3 : size,
    height: vertical ? size : 3,
    borderRadius: 4,
    background: color,
    boxShadow: `0 0 6px ${color}, 0 0 14px ${color}80`,
    animation: "saber 2s ease-in-out infinite",
  };
  return <span style={style} />;
}

// ═══════════════════════════════════════════════════════════════
// DEATH STAR LOGO
// ═══════════════════════════════════════════════════════════════

function DeathStarLogo({ size = 36, gold }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ animation: "spin 22s linear infinite", flexShrink: 0 }}>
      <circle cx="50" cy="50" r="46" fill="none" stroke={gold} strokeWidth="2.5" />
      <circle cx="50" cy="50" r="30" fill="none" stroke={gold} strokeWidth="1.5" opacity=".5" />
      <circle cx="50" cy="35" r="10" fill="none" stroke={gold} strokeWidth="2" />
      <circle cx="50" cy="35" r="5" fill={gold} opacity=".8" />
      <line x1="4" y1="50" x2="96" y2="50" stroke={gold} strokeWidth="1.5" opacity=".4" />
      <line x1="50" y1="4" x2="50" y2="96" stroke={gold} strokeWidth="1" opacity=".2" />
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════
// NOTIFICATION TOAST
// ═══════════════════════════════════════════════════════════════

function Toast({ notif }) {
  if (!notif) return null;
  const isWarn = notif.type === "warning";
  return (
    <div style={{
      position: "fixed", bottom: 28, right: 28, zIndex: 9999,
      background: isWarn ? "rgba(239,83,80,.15)" : "rgba(102,187,106,.15)",
      border: `1px solid ${isWarn ? "#ef535055" : "#66bb6a55"}`,
      color: isWarn ? "#ef5350" : "#66bb6a",
      padding: "13px 22px", borderRadius: 10,
      fontSize: 13, fontWeight: 600,
      backdropFilter: "blur(12px)",
      animation: "notifIn .35s ease",
      display: "flex", alignItems: "center", gap: 10,
      boxShadow: `0 4px 24px ${isWarn ? "rgba(239,83,80,.25)" : "rgba(102,187,106,.2)"}`,
      fontFamily: "'Exo 2', sans-serif",
    }}>
      <span style={{ fontSize: 18 }}>{isWarn ? "⚠️" : "✅"}</span>
      {notif.msg}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// STAT CARD
// ═══════════════════════════════════════════════════════════════

function StatCard({ label, value, icon, color, sub, T, delay = 0, showBar, barPct }) {
  return (
    <div className="transition-theme" style={{
      background: T.bgCard, border: `1px solid ${color}30`,
      borderRadius: 12, padding: "20px 22px", position: "relative", overflow: "hidden",
      animation: `cardIn .5s ease ${delay}s both`,
      boxShadow: `inset 0 0 30px ${color}08, ${T.cardShadow}`,
      borderTop: `2px solid ${color}60`,
    }}>
      <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: `radial-gradient(circle, ${color}18, transparent 70%)` }} />
      <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 32, fontWeight: 900, color, textShadow: `0 0 20px ${color}60`, animation: `countUp .6s ease ${delay + .1}s both`, lineHeight: 1 }}>{value}</div>
      {showBar && (
        <div style={{ height: 4, background: `${color}15`, borderRadius: 4, margin: "8px 0", overflow: "hidden" }}>
          <div style={{ "--pct": `${barPct}%`, height: "100%", width: `${barPct}%`, background: `linear-gradient(90deg, ${color}, ${color}aa)`, borderRadius: 4, boxShadow: `0 0 8px ${color}`, animation: `progressFill 1s ease .3s both` }} />
        </div>
      )}
      <div style={{ fontSize: 10, fontWeight: 700, color: T.textMuted, letterSpacing: ".18em", marginTop: showBar ? 0 : 6, textTransform: "uppercase" }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: T.textSub, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TASK CARD
// ═══════════════════════════════════════════════════════════════

function TaskCard({ task, onEdit, onDelete, onStatusChange, T, delay = 0 }) {
  const sm = STATUS_META[task.status];
  const pm = PRIORITY_META[task.priority];
  const char = CHARACTERS.find(c => c.id === task.character);
  const overdue = task.status !== "Completed" && task.dueDate && new Date(task.dueDate) < new Date();
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="sw-card transition-theme"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: T.bgCard, border: `1px solid ${hovered ? sm.color + "50" : T.border}`,
        borderRadius: 12, padding: "18px 20px", position: "relative", overflow: "hidden",
        animation: `cardIn .5s ease ${delay}s both`,
        transition: "transform .3s, box-shadow .3s, border-color .3s",
        boxShadow: hovered ? `0 12px 40px rgba(0,0,0,.4), 0 0 0 1px ${sm.color}20` : T.cardShadow,
        borderTop: `3px solid ${sm.color}`,
        cursor: "default",
      }}
    >
      {/* Top accent bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${sm.color}, ${pm.color})`, opacity: hovered ? 1 : 0, transition: "opacity .3s" }} />

      {/* Character badge */}
      {char && (
        <div style={{ position: "absolute", top: 14, right: 14, fontSize: 22, filter: "drop-shadow(0 2px 6px rgba(0,0,0,.4))", animation: hovered ? "floatChar 2s ease infinite" : "none" }}>
          {char.emoji}
        </div>
      )}

      {/* Title row */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 8, paddingRight: 36 }}>
        <span style={{ width: 10, height: 10, borderRadius: "50%", background: sm.color, boxShadow: `0 0 8px ${sm.color}`, flexShrink: 0, marginTop: 4, animation: "pulse 2s infinite" }} />
        <div style={{ fontSize: 14, fontWeight: 700, color: T.text, lineHeight: 1.35 }}>{task.title}</div>
      </div>

      {/* Description */}
      {task.description && (
        <div style={{ fontSize: 12, color: T.textSub, lineHeight: 1.65, marginBottom: 12, paddingLeft: 20, fontFamily: "'Share Tech Mono', monospace" }}>
          {task.description}
        </div>
      )}

      {/* Badges */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14, paddingLeft: 20 }}>
        <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 20, background: pm.bg, color: pm.color, fontWeight: 700, border: `1px solid ${pm.color}30`, letterSpacing: ".08em" }}>
          {pm.icon} {task.priority}
        </span>
        <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 20, background: sm.bg, color: sm.color, fontWeight: 700, border: `1px solid ${sm.color}30`, letterSpacing: ".08em" }}>
          {sm.icon} {task.status}
        </span>
        {task.faction && (
          <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 20, background: T.bgInput, color: T.textSub, border: `1px solid ${T.border}` }}>
            {task.faction}
          </span>
        )}
        {char && (
          <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 20, background: `${char.color}15`, color: char.color, border: `1px solid ${char.color}30` }}>
            {char.emoji} {char.name}
          </span>
        )}
      </div>

      {/* Footer */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingLeft: 20, borderTop: `1px solid ${T.border}`, paddingTop: 12 }}>
        <span style={{ fontSize: 11, color: overdue ? "#ef5350" : T.textMuted, fontWeight: overdue ? 700 : 400 }}>
          {overdue ? "⚠ Overdue: " : "📅 Due: "}{task.dueDate || "—"}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <select
            className="sw-status transition-theme"
            value={task.status}
            onChange={e => onStatusChange(task.id, e.target.value)}
            style={{ fontSize: 10, background: sm.bg, border: `1px solid ${sm.color}40`, color: sm.color, borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontFamily: "'Exo 2', sans-serif", fontWeight: 700 }}
          >
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button
            className="sw-icon-btn"
            onClick={() => onEdit(task)}
            title="Edit"
            style={{ width: 30, height: 30, border: `1px solid #42a5f530`, background: "rgba(66,165,245,.1)", color: "#42a5f5", borderRadius: 7, cursor: "pointer", fontSize: 13, transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center" }}
          >✎</button>
          <button
            className="sw-icon-btn"
            onClick={() => onDelete(task.id)}
            title="Delete"
            style={{ width: 30, height: 30, border: `1px solid #ef535030`, background: "rgba(239,83,80,.1)", color: "#ef5350", borderRadius: 7, cursor: "pointer", fontSize: 13, transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center" }}
          >✕</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TASK FORM MODAL
// ═══════════════════════════════════════════════════════════════

function TaskForm({ task, onSave, onClose, T }) {
  const [form, setForm] = useState({
    title:       task?.title       || "",
    description: task?.description || "",
    priority:    task?.priority    || "Medium",
    status:      task?.status      || "To Do",
    dueDate:     task?.dueDate     || "",
    faction:     task?.faction     || "Rebel Alliance",
    character:   task?.character   || "luke",
  });
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.dueDate) e.dueDate = "Due date is required";
    setErrors(e);
    if (Object.keys(e).length) { setShake(true); setTimeout(() => setShake(false), 500); }
    return !Object.keys(e).length;
  };

  const labelStyle = { fontSize: 10, fontWeight: 700, letterSpacing: ".18em", color: T.textMuted, textTransform: "uppercase", marginBottom: 6, display: "block" };
  const inputStyle = { width: "100%", background: T.bgInput, border: `1px solid ${T.border}`, color: T.text, padding: "10px 14px", borderRadius: 8, fontFamily: "'Exo 2', sans-serif", fontSize: 13 };

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,.78)", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)", animation: "fadeIn .2s ease" }}
    >
      <div
        className="transition-theme"
        style={{
          background: T.bgCard, border: `1px solid ${T.borderGold}`,
          borderRadius: 16, padding: "32px 36px", width: "100%", maxWidth: 560,
          boxShadow: `0 0 60px rgba(0,0,0,.6), 0 0 0 1px ${T.gold}15`,
          animation: shake ? "shake .4s ease" : "scaleIn .3s ease",
          maxHeight: "90vh", overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <DeathStarLogo size={28} gold={T.gold} />
          <div style={{ fontSize: 16, fontWeight: 900, color: T.gold, letterSpacing: ".08em" }}>
            {task ? "Edit Task" : "Create New Task"}
          </div>
        </div>

        {/* Title */}
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Task Title *</label>
          <input style={{ ...inputStyle, borderColor: errors.title ? "#ef535060" : T.border }} value={form.title} onChange={e => set("title", e.target.value)} placeholder="Enter task title..." />
          {errors.title && <div style={{ fontSize: 11, color: "#ef5350", marginTop: 4 }}>{errors.title}</div>}
        </div>

        {/* Description */}
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Description</label>
          <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 80 }} value={form.description} onChange={e => set("description", e.target.value)} placeholder="Describe the task..." />
        </div>

        {/* Priority + Status */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
          <div>
            <label style={labelStyle}>Priority</label>
            <select style={inputStyle} value={form.priority} onChange={e => set("priority", e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_META[p].icon} {p}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select style={inputStyle} value={form.status} onChange={e => set("status", e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{STATUS_META[s].icon} {s}</option>)}
            </select>
          </div>
        </div>

        {/* Due Date + Faction */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
          <div>
            <label style={labelStyle}>Due Date *</label>
            <input type="date" style={{ ...inputStyle, borderColor: errors.dueDate ? "#ef535060" : T.border }} value={form.dueDate} onChange={e => set("dueDate", e.target.value)} />
            {errors.dueDate && <div style={{ fontSize: 11, color: "#ef5350", marginTop: 4 }}>{errors.dueDate}</div>}
          </div>
          <div>
            <label style={labelStyle}>Faction</label>
            <select style={inputStyle} value={form.faction} onChange={e => set("faction", e.target.value)}>
              {FACTIONS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>

        {/* Character */}
        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Assign Character</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {CHARACTERS.map(c => (
              <button
                key={c.id}
                className="sw-char-btn"
                onClick={() => set("character", c.id)}
                style={{
                  background: form.character === c.id ? `${c.color}20` : T.bgInput,
                  border: `1px solid ${form.character === c.id ? c.color + "70" : T.border}`,
                  borderRadius: 8, padding: "6px 10px", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 6,
                  color: form.character === c.id ? c.color : T.textSub,
                  fontSize: 11, fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
                  transition: "all .2s",
                }}
                title={c.role}
              >
                <span style={{ fontSize: 16 }}>{c.emoji}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            onClick={onClose}
            style={{ background: T.bgInput, border: `1px solid ${T.border}`, color: T.textSub, padding: "10px 24px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontFamily: "'Exo 2', sans-serif", fontWeight: 600, transition: "all .2s" }}
          >Cancel</button>
          <button
            className="sw-btn"
            onClick={() => validate() && onSave(form)}
            style={{ background: `linear-gradient(135deg, ${T.gold}, ${T.goldDim})`, border: "none", color: "#000", padding: "10px 28px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 800, fontFamily: "'Exo 2', sans-serif", boxShadow: `0 4px 16px ${T.goldGlow}`, transition: "all .2s" }}
          >
            {task ? "Update Task" : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// DELETE CONFIRM
// ═══════════════════════════════════════════════════════════════

function DeleteConfirm({ taskTitle, onConfirm, onCancel, T }) {
  return (
    <div onClick={e => e.target === e.currentTarget && onCancel()} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,.82)", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }}>
      <div className="transition-theme" style={{ background: T.bgCard, border: "1px solid rgba(239,83,80,.35)", borderRadius: 16, padding: "32px 36px", maxWidth: 400, textAlign: "center", animation: "scaleIn .25s ease", boxShadow: "0 0 50px rgba(239,83,80,.2)" }}>
        <div style={{ fontSize: 40, marginBottom: 14 }}>⚠️</div>
        <div style={{ fontSize: 16, fontWeight: 800, color: "#ef5350", marginBottom: 10 }}>Delete Task?</div>
        <div style={{ fontSize: 13, color: T.textSub, marginBottom: 8, fontStyle: "italic" }}>"{taskTitle}"</div>
        <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 24 }}>This action cannot be undone. The task will be permanently removed.</div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button onClick={onCancel} style={{ background: T.bgInput, border: `1px solid ${T.border}`, color: T.textSub, padding: "10px 22px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontFamily: "'Exo 2', sans-serif", fontWeight: 600 }}>Cancel</button>
          <button onClick={onConfirm} style={{ background: "rgba(239,83,80,.15)", border: "1px solid rgba(239,83,80,.5)", color: "#ef5350", padding: "10px 22px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontFamily: "'Exo 2', sans-serif", fontWeight: 700 }}>Delete Task</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// CHARACTER SHOWCASE
// ═══════════════════════════════════════════════════════════════

function CharacterShowcase({ T, tasks }) {
  const [active, setActive] = useState(CHARACTERS[0]);
  const [fading, setFading] = useState(false);
  const charTasks = tasks.filter(t => t.character === active.id);

  const switchChar = useCallback((c) => {
    setFading(true);
    setTimeout(() => { setActive(c); setFading(false); }, 300);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      const idx = Math.floor(Math.random() * CHARACTERS.length);
      switchChar(CHARACTERS[idx]);
    }, 9000);
    return () => clearInterval(id);
  }, [switchChar]);

  const sideColor = active.side === "light" ? "#42a5f5" : active.side === "dark" ? "#ef5350" : "#78909c";

  return (
    <div className="transition-theme" style={{ background: T.bgCard, border: `1px solid ${T.borderGold}`, borderRadius: 16, padding: "20px 24px", marginBottom: 28, overflow: "hidden", position: "relative", animation: "slideDown .5s ease" }}>
      {/* BG glow */}
      <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: `radial-gradient(circle, ${active.color}12, transparent 70%)`, transition: "background .5s", pointerEvents: "none" }} />

      <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
        {/* Big emoji */}
        <div style={{ fontSize: 58, animation: "floatChar 3.5s ease-in-out infinite", filter: `drop-shadow(0 4px 12px ${active.color}50)`, flexShrink: 0, opacity: fading ? 0 : 1, transition: "opacity .3s" }}>
          {active.emoji}
        </div>

        {/* Info */}
        <div style={{ flex: 1, opacity: fading ? 0 : 1, transition: "opacity .3s" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ fontSize: 17, fontWeight: 900, color: T.text }}>{active.name}</div>
            <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 10px", borderRadius: 20, background: `${sideColor}18`, color: sideColor, border: `1px solid ${sideColor}30`, letterSpacing: ".12em", textTransform: "uppercase" }}>
              {active.side} side
            </span>
          </div>
          <div style={{ fontSize: 11, color: T.textMuted, letterSpacing: ".15em", textTransform: "uppercase", marginBottom: 10, fontWeight: 600 }}>{active.role}</div>
          <div style={{ fontSize: 13, color: T.textSub, fontStyle: "italic", fontFamily: "'Share Tech Mono', monospace", lineHeight: 1.6 }}>"{active.quote}"</div>
          {charTasks.length > 0 && (
            <div style={{ marginTop: 10, fontSize: 11, color: active.color, fontWeight: 600 }}>
              📋 {charTasks.length} task{charTasks.length > 1 ? "s" : ""} assigned
            </div>
          )}
        </div>

        {/* Lightsaber */}
        <div style={{ display: "flex", flexDirection: "column", gap: 5, alignItems: "center", flexShrink: 0 }}>
          <Lightsaber color={active.side === "dark" ? "#ff3030" : "#00bfff"} size={4} vertical />
          <Lightsaber color={active.side === "dark" ? "#ff3030" : "#39ff14"} size={3} vertical />
        </div>
      </div>

      {/* Character selector row */}
      <div style={{ display: "flex", gap: 6, marginTop: 16, flexWrap: "wrap", borderTop: `1px solid ${T.border}`, paddingTop: 16 }}>
        {CHARACTERS.map(c => (
          <button
            key={c.id}
            className="sw-char-btn"
            onClick={() => switchChar(c)}
            title={`${c.name} — ${c.role}`}
            style={{
              background: active.id === c.id ? `${c.color}20` : T.bgInput,
              border: `1px solid ${active.id === c.id ? c.color + "60" : T.border}`,
              borderRadius: 8, padding: "5px 10px", cursor: "pointer",
              fontSize: 12, color: active.id === c.id ? c.color : T.textSub,
              fontFamily: "'Exo 2', sans-serif", fontWeight: active.id === c.id ? 700 : 400,
              transition: "all .22s",
              boxShadow: active.id === c.id ? `0 0 10px ${c.color}30` : "none",
            }}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// KANBAN BOARD VIEW
// ═══════════════════════════════════════════════════════════════

function KanbanBoard({ tasks, onEdit, onDelete, onStatusChange, T }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
      {STATUSES.map((status, si) => {
        const sm = STATUS_META[status];
        const col = tasks.filter(t => t.status === status);
        return (
          <div key={status} className="transition-theme" style={{ background: T.bgPanel, border: `1px solid ${sm.color}25`, borderRadius: 12, padding: 16, borderTop: `3px solid ${sm.color}`, animation: `slideUp .5s ease ${si * .1}s both` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: sm.color, letterSpacing: ".1em", textTransform: "uppercase" }}>
                {sm.icon} {status}
              </div>
              <span style={{ background: `${sm.color}20`, color: sm.color, fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 20, border: `1px solid ${sm.color}30` }}>
                {col.length}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {col.map((task, ti) => (
                <div key={task.id} className="sw-card transition-theme" style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 10, padding: "12px 14px", borderLeft: `3px solid ${PRIORITY_META[task.priority].color}`, animation: `cardIn .4s ease ${ti * .08}s both`, transition: "transform .25s, box-shadow .25s", cursor: "default" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.text, flex: 1 }}>{task.title}</div>
                    {CHARACTERS.find(c => c.id === task.character) && (
                      <span style={{ fontSize: 16, marginLeft: 6 }}>{CHARACTERS.find(c => c.id === task.character).emoji}</span>
                    )}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 10, color: PRIORITY_META[task.priority].color, fontWeight: 700 }}>
                      {PRIORITY_META[task.priority].icon} {task.priority}
                    </span>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="sw-icon-btn" onClick={() => onEdit(task)} style={{ width: 24, height: 24, border: `1px solid #42a5f540`, background: "rgba(66,165,245,.1)", color: "#42a5f5", borderRadius: 5, cursor: "pointer", fontSize: 11, transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center" }}>✎</button>
                      <button className="sw-icon-btn" onClick={() => onDelete(task.id)} style={{ width: 24, height: 24, border: `1px solid #ef535040`, background: "rgba(239,83,80,.1)", color: "#ef5350", borderRadius: 5, cursor: "pointer", fontSize: 11, transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
                    </div>
                  </div>
                  {task.dueDate && <div style={{ fontSize: 10, color: T.textMuted, marginTop: 6 }}>📅 {task.dueDate}</div>}
                </div>
              ))}
              {col.length === 0 && (
                <div style={{ textAlign: "center", padding: "30px 10px", color: T.textMuted, fontSize: 12 }}>
                  <div style={{ fontSize: 28, marginBottom: 8, opacity: .4 }}>🌌</div>
                  No tasks here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ANALYTICS VIEW
// ═══════════════════════════════════════════════════════════════

function AnalyticsView({ tasks, T }) {
  const byPriority = PRIORITIES.map(p => ({ label: p, count: tasks.filter(t => t.priority === p).length, color: PRIORITY_META[p].color }));
  const byFaction = FACTIONS.map(f => ({ label: f, count: tasks.filter(t => t.faction === f).length })).filter(f => f.count > 0);
  const byChar = CHARACTERS.map(c => ({ ...c, count: tasks.filter(t => t.character === c.id).length })).filter(c => c.count > 0).sort((a, b) => b.count - a.count);
  const maxCount = Math.max(...byPriority.map(p => p.count), 1);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      {/* Priority breakdown */}
      <div className="transition-theme" style={{ background: T.bgCard, border: `1px solid ${T.borderGold}`, borderRadius: 12, padding: "22px 24px", animation: "slideUp .5s ease .1s both" }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: T.gold, marginBottom: 20, letterSpacing: ".08em" }}>📊 Priority Distribution</div>
        {byPriority.map(({ label, count, color }) => (
          <div key={label} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ fontSize: 12, color: color, fontWeight: 700 }}>{PRIORITY_META[label].icon} {label}</span>
              <span style={{ fontSize: 12, color: T.textSub }}>{count} task{count !== 1 ? "s" : ""}</span>
            </div>
            <div style={{ height: 6, background: `${color}15`, borderRadius: 4, overflow: "hidden" }}>
              <div style={{ "--pct": `${(count / maxCount) * 100}%`, height: "100%", width: `${(count / maxCount) * 100}%`, background: color, borderRadius: 4, boxShadow: `0 0 8px ${color}60`, animation: "progressFill .9s ease .3s both" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Character assignments */}
      <div className="transition-theme" style={{ background: T.bgCard, border: `1px solid ${T.borderGold}`, borderRadius: 12, padding: "22px 24px", animation: "slideUp .5s ease .2s both" }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: T.gold, marginBottom: 20, letterSpacing: ".08em" }}>👥 Character Assignments</div>
        {byChar.length === 0 ? <div style={{ color: T.textMuted, fontSize: 13 }}>No assignments yet.</div> : byChar.map(c => (
          <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${T.border}` }}>
            <span style={{ fontSize: 12, color: T.text }}>{c.emoji} {c.name}</span>
            <span style={{ fontSize: 11, color: c.color, fontWeight: 700, background: `${c.color}15`, padding: "2px 10px", borderRadius: 20, border: `1px solid ${c.color}30` }}>{c.count}</span>
          </div>
        ))}
      </div>

      {/* Faction breakdown */}
      <div className="transition-theme" style={{ background: T.bgCard, border: `1px solid ${T.borderGold}`, borderRadius: 12, padding: "22px 24px", animation: "slideUp .5s ease .3s both" }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: T.gold, marginBottom: 20, letterSpacing: ".08em" }}>🏛 Faction Tasks</div>
        {byFaction.length === 0 ? <div style={{ color: T.textMuted, fontSize: 13 }}>No faction data.</div> : byFaction.map(f => (
          <div key={f.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${T.border}` }}>
            <span style={{ fontSize: 12, color: T.text }}>{f.label}</span>
            <span style={{ fontSize: 11, color: T.textSub, fontWeight: 700 }}>{f.count}</span>
          </div>
        ))}
      </div>

      {/* Completion summary */}
      <div className="transition-theme" style={{ background: T.bgCard, border: `1px solid ${T.borderGold}`, borderRadius: 12, padding: "22px 24px", animation: "slideUp .5s ease .4s both", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: T.gold, marginBottom: 20, letterSpacing: ".08em", alignSelf: "flex-start" }}>✅ Completion Rate</div>
        <div style={{ position: "relative", width: 120, height: 120 }}>
          <svg viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
            <circle cx="50" cy="50" r="40" fill="none" stroke={`${T.gold}15`} strokeWidth="10" />
            <circle cx="50" cy="50" r="40" fill="none" stroke={T.gold} strokeWidth="10"
              strokeDasharray={`${2 * Math.PI * 40}`}
              strokeDashoffset={`${2 * Math.PI * 40 * (1 - (tasks.filter(t => t.status === "Completed").length / Math.max(tasks.length, 1)))}`}
              strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease" }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: T.gold }}>{tasks.length ? Math.round((tasks.filter(t => t.status === "Completed").length / tasks.length) * 100) : 0}%</div>
            <div style={{ fontSize: 9, color: T.textMuted, letterSpacing: ".1em", textTransform: "uppercase" }}>Complete</div>
          </div>
        </div>
        <div style={{ marginTop: 16, fontSize: 12, color: T.textSub }}>
          {tasks.filter(t => t.status === "Completed").length} of {tasks.length} tasks done
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════

export default function App() {
  const [dark, setDark] = useLocalStorage("sw_dark_mode", true);
  const [tasks, setTasks] = useLocalStorage("sw_tasks_v3", SEED_TASKS);
  const T = dark ? DARK : LIGHT;

  const [tab, setTab]           = useState("tasks");
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [notif, setNotif]       = useState(null);
  const [search, setSearch]     = useState("");
  const [filterStatus, setFS]   = useState("All");
  const [filterPriority, setFP] = useState("All");
  const [sortBy, setSortBy]     = useState("dueDate");
  const notifTimer = useRef(null);

  const toast = (msg, type = "success") => {
    if (notifTimer.current) clearTimeout(notifTimer.current);
    setNotif({ msg, type });
    notifTimer.current = setTimeout(() => setNotif(null), 3200);
  };

  const handleSave = (data) => {
    if (editTask) { setTasks(p => p.map(t => t.id === editTask.id ? { ...t, ...data } : t)); toast("Task updated successfully!"); }
    else           { setTasks(p => [...p, { id: genId(), createdAt: Date.now(), ...data }]); toast("New task created!"); }
    setShowForm(false); setEditTask(null);
  };

  const handleDelete = (id) => { setTasks(p => p.filter(t => t.id !== id)); setDeleteId(null); toast("Task deleted.", "warning"); };
  const handleEdit   = (task) => { setEditTask(task); setShowForm(true); };
  const handleStatus = (id, status) => { setTasks(p => p.map(t => t.id === id ? { ...t, status } : t)); toast(`Status changed to "${status}"`); };

  const filtered = useMemo(() => {
    let r = [...tasks];
    if (filterStatus !== "All")   r = r.filter(t => t.status === filterStatus);
    if (filterPriority !== "All") r = r.filter(t => t.priority === filterPriority);
    if (search.trim()) r = r.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase()));
    r.sort((a, b) =>
      sortBy === "dueDate"   ? new Date(a.dueDate) - new Date(b.dueDate) :
      sortBy === "priority"  ? PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority) :
      sortBy === "createdAt" ? b.createdAt - a.createdAt : 0
    );
    return r;
  }, [tasks, filterStatus, filterPriority, sortBy, search]);

  const stats = useMemo(() => {
    const total = tasks.length, completed = tasks.filter(t => t.status === "Completed").length;
    return { total, completed, inProgress: tasks.filter(t => t.status === "In Progress").length, toDo: tasks.filter(t => t.status === "To Do").length, critical: tasks.filter(t => t.priority === "Critical" && t.status !== "Completed").length, overdue: tasks.filter(t => t.status !== "Completed" && t.dueDate && new Date(t.dueDate) < new Date()).length, rate: total ? Math.round((completed / total) * 100) : 0 };
  }, [tasks]);

  const deleteTask = tasks.find(t => t.id === deleteId);

  const selStyle = { background: T.bgInput, border: `1px solid ${T.border}`, color: T.text, padding: "8px 14px", borderRadius: 8, fontFamily: "'Exo 2', sans-serif", fontSize: 12, cursor: "pointer", fontWeight: 500 };

  return (
    <>
      <GlobalCSS dark={dark} />
      <div style={{ fontFamily: "'Exo 2', sans-serif", minHeight: "100vh", background: T.bg, color: T.text, position: "relative", transition: "background .45s, color .35s" }}>

        {/* STARFIELD */}
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
          {STARS.map(s => (
            <div key={s.id} style={{ position: "absolute", left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, borderRadius: "50%", background: T.starColor || "white", opacity: T.starOp, animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
          ))}
          <div style={{ position: "absolute", width: "70vw", height: "70vw", borderRadius: "50%", background: `radial-gradient(circle, ${T.nebula[0]}, transparent 70%)`, top: "-20%", right: "-15%", animation: "nebula 22s ease-in-out infinite" }} />
          <div style={{ position: "absolute", width: "55vw", height: "55vw", borderRadius: "50%", background: `radial-gradient(circle, ${T.nebula[1]}, transparent 70%)`, bottom: "5%", left: "-10%", animation: "nebula 28s ease-in-out infinite reverse" }} />
        </div>

        {/* HEADER */}
        <header className="transition-theme" style={{ background: T.headerBg, backdropFilter: "blur(14px)", borderBottom: `1px solid ${T.borderGold}`, position: "sticky", top: 0, zIndex: 100 }}>
          <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 66 }}>
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <DeathStarLogo size={34} gold={T.gold} />
              <div>
                <div style={{ fontSize: 17, fontWeight: 900, letterSpacing: ".08em", color: T.gold, textShadow: `0 0 20px ${T.goldGlow}`, lineHeight: 1 }}>Task Command</div>
                <div style={{ fontSize: 9, letterSpacing: ".25em", color: T.textMuted, marginTop: 3, textTransform: "uppercase" }}>Star Wars Task Dashboard</div>
              </div>
            </div>

            {/* Tabs */}
            <nav style={{ display: "flex", gap: 3, background: T.bgInput, borderRadius: 10, padding: 4, border: `1px solid ${T.border}` }}>
              {[["tasks","📋 Tasks"], ["board","🗂 Board"], ["analytics","📊 Analytics"]].map(([id, label]) => (
                <button key={id} className="sw-nav-btn tab-btn transition-theme" style={{ background: tab === id ? `${T.gold}14` : "transparent", border: `1px solid ${tab === id ? T.gold + "40" : "transparent"}`, color: tab === id ? T.gold : T.textSub, padding: "7px 18px", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: tab === id ? 700 : 500, fontFamily: "'Exo 2', sans-serif", letterSpacing: ".04em", transition: "all .25s" }} onClick={() => setTab(id)}>
                  {label}
                </button>
              ))}
            </nav>

            {/* Right controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {/* Dark/Light toggle */}
              <button onClick={() => setDark(d => !d)} title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"} style={{ background: T.bgInput, border: `1px solid ${T.borderGold}`, borderRadius: 22, width: 64, height: 32, cursor: "pointer", position: "relative", transition: "all .3s", flexShrink: 0, display: "flex", alignItems: "center" }}>
                <div style={{ position: "absolute", left: dark ? 34 : 4, width: 24, height: 24, borderRadius: "50%", background: dark ? "#ffd700" : "#334466", transition: "left .3s", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>
                  {dark ? "🌙" : "☀️"}
                </div>
              </button>
              <button className="sw-btn transition-theme" onClick={() => { setEditTask(null); setShowForm(true); }} style={{ background: `linear-gradient(135deg, ${T.gold}, ${T.goldDim})`, border: "none", color: "#000", padding: "9px 22px", borderRadius: 9, cursor: "pointer", fontSize: 12, fontWeight: 800, fontFamily: "'Exo 2', sans-serif", boxShadow: `0 4px 16px ${T.goldGlow}`, animation: "glow 3s ease-in-out infinite", transition: "all .2s" }}>
                + Add Task
              </button>
            </div>
          </div>
        </header>

        {/* MAIN */}
        <main style={{ maxWidth: 1400, margin: "0 auto", padding: "28px 28px 70px", position: "relative", zIndex: 1 }}>

          {/* Character Showcase */}
          <CharacterShowcase T={T} tasks={tasks} />

          {/* STATS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))", gap: 16, marginBottom: 32 }}>
            <StatCard T={T} label="Total Tasks"  value={stats.total}      icon="📋" color="#42a5f5" delay={0}   sub="All tasks" />
            <StatCard T={T} label="Completed"    value={stats.completed}  icon="✅" color="#66bb6a" delay={.05} sub="Done!" />
            <StatCard T={T} label="In Progress"  value={stats.inProgress} icon="⚡" color="#ffa726" delay={.1}  sub="Active" />
            <StatCard T={T} label="To Do"        value={stats.toDo}       icon="○"  color="#90caf9" delay={.15} sub="Pending" />
            <StatCard T={T} label="Critical"     value={stats.critical}   icon="🚨" color="#ef5350" delay={.2}  sub="Urgent tasks" />
            <StatCard T={T} label="Success Rate" value={`${stats.rate}%`} icon="🎯" color={T.gold}  delay={.25} sub="Completion" showBar barPct={stats.rate} />
          </div>

          {/* TASKS TAB */}
          {tab === "tasks" && (
            <>
              {/* Controls */}
              <div className="transition-theme" style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 12, padding: "16px 20px", marginBottom: 24, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", animation: "slideDown .4s ease" }}>
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="🔍 Search tasks..."
                  style={{ flex: 1, minWidth: 200, background: T.bgInput, border: `1px solid ${T.border}`, color: T.text, padding: "8px 14px", borderRadius: 8, fontFamily: "'Exo 2', sans-serif", fontSize: 13 }}
                />
                {/* Status filters */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {["All", ...STATUSES].map(s => {
                    const active = filterStatus === s;
                    const col = s === "All" ? T.gold : STATUS_META[s].color;
                    return (
                      <button key={s} className="sw-filter transition-theme" onClick={() => setFS(s)} style={{ background: active ? `${col}15` : T.bgInput, border: `1px solid ${active ? col + "55" : T.border}`, color: active ? col : T.textSub, padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 11, fontWeight: active ? 700 : 500, fontFamily: "'Exo 2', sans-serif", transition: "all .2s" }}>
                        {s === "All" ? "All" : STATUS_META[s].icon + " " + s}
                      </button>
                    );
                  })}
                </div>
                <select style={selStyle} value={filterPriority} onChange={e => setFP(e.target.value)}>
                  <option value="All">All Priorities</option>
                  {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_META[p].icon} {p}</option>)}
                </select>
                <select style={selStyle} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="dueDate">Sort by Due Date</option>
                  <option value="priority">Sort by Priority</option>
                  <option value="createdAt">Sort by Created</option>
                </select>
                <div style={{ fontSize: 11, color: T.textMuted, whiteSpace: "nowrap" }}>
                  {filtered.length} task{filtered.length !== 1 ? "s" : ""} found
                </div>
              </div>

              {/* Task grid */}
              {filtered.length === 0 ? (
                <div style={{ textAlign: "center", padding: "80px 20px", animation: "fadeIn .5s ease" }}>
                  <div style={{ fontSize: 56, marginBottom: 16, filter: "grayscale(.5)", opacity: .4 }}>🌌</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: T.textSub, marginBottom: 8 }}>No tasks found</div>
                  <div style={{ fontSize: 13, color: T.textMuted }}>Try adjusting your filters or create a new task.</div>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 18 }}>
                  {filtered.map((task, i) => (
                    <TaskCard key={task.id} task={task} T={T} delay={Math.min(i * .06, .4)} onEdit={handleEdit} onDelete={setDeleteId} onStatusChange={handleStatus} />
                  ))}
                </div>
              )}
            </>
          )}

          {/* BOARD TAB */}
          {tab === "board" && <KanbanBoard tasks={tasks} T={T} onEdit={handleEdit} onDelete={setDeleteId} onStatusChange={handleStatus} />}

          {/* ANALYTICS TAB */}
          {tab === "analytics" && <AnalyticsView tasks={tasks} T={T} />}
        </main>

        {/* MODALS */}
        {showForm && <TaskForm task={editTask} onSave={handleSave} onClose={() => { setShowForm(false); setEditTask(null); }} T={T} />}
        {deleteId && deleteTask && <DeleteConfirm taskTitle={deleteTask.title} onConfirm={() => handleDelete(deleteId)} onCancel={() => setDeleteId(null)} T={T} />}
        <Toast notif={notif} />
      </div>
    </>
  );
}