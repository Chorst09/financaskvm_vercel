"use client";

import * as React from 'react';
import { Lightbulb, MousePointerClick, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Vitrine animada do RAV4 SX Hybrid branco a partir da foto do veículo.
 *
 * A foto fica em camadas (fundo, carro, anoitecer, luzes e vinheta). A rolagem da página
 * funciona como linha do tempo: o carro entra, um reflexo passa pela lataria, a cena
 * escurece, faróis e lanternas acendem, o pisca-alerta liga e a imagem se aproxima.
 * Os botões abaixo permitem ligar ou desligar faróis e pisca-alerta manualmente.
 */

type PartKey = 'lights' | 'blinker';
type Overrides = Partial<Record<PartKey, boolean>>;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const range = (p: number, start: number, end: number) => clamp01((p - start) / (end - start));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Linha do tempo da rolagem (0 → 1)
const PHOTO_TIMELINE = {
  carIn: [0, 0.22] as const,
  sheen: [0.04, 0.34] as const,
  lights: [0.26, 0.38] as const,
  night: [0.22, 0.4] as const,
  blinker: [0.42, 0.78] as const,
  pushIn: [0.8, 1] as const,
};

// Foto do veículo (1114 × 630 px) e posições das luzes sobre ela
const PHOTO_SRC = '/images/vehicles/rav4-sx-hybrid-branco.jpg';
const PHOTO_W = 1114;
const PHOTO_H = 630;

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

/** Progresso de rolagem do elemento: 0 quando o topo entra pela base da tela, 1 quando chega ao topo. */
function useScrollProgress(ref: React.RefObject<HTMLElement | null>, disabled: boolean) {
  const [progress, setProgress] = React.useState(disabled ? 1 : 0);

  React.useEffect(() => {
    if (disabled) {
      setProgress(1);
      return;
    }
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.92;
      const end = vh * 0.02;
      return clamp01((start - rect.top) / (start - end));
    };

    // Introdução: se o cartão já aparece ao carregar, a sequência é tocada até o ponto atual.
    let frame = 0;
    const initial = measure();
    // Fora da tela ao carregar: sem introdução, a rolagem conduz tudo desde o início.
    let introDone = initial <= 0;
    const introStart = performance.now();
    const introTarget = Math.max(initial, 0.34);
    if (introDone) setProgress(0);
    const INTRO_MS = 2600;

    const tick = (now: number) => {
      const elapsed = now - introStart;
      if (!introDone) {
        const t = clamp01(elapsed / INTRO_MS);
        const scrolled = measure();
        const value = Math.max(scrolled, ease(t) * introTarget);
        setProgress(value);
        if (t >= 1 || scrolled > introTarget) introDone = true;
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);

    let pending = false;
    const onScroll = () => {
      if (!introDone || pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        setProgress(measure());
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // O layout protegido pode rolar dentro de um contêiner; captura também essa rolagem.
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true } as EventListenerOptions);
    };
  }, [ref, disabled]);

  return progress;
}


interface VehicleRav4ShowcaseProps {
  label?: string;
}

export function VehicleRav4Showcase({ label = 'Toyota RAV4 SX Hybrid 2021' }: VehicleRav4ShowcaseProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const p = useScrollProgress(rootRef, reducedMotion);
  const [overrides, setOverrides] = React.useState<Overrides>({});

  const scrollLights = range(p, ...PHOTO_TIMELINE.lights);
  const scrollBlink = p >= PHOTO_TIMELINE.blinker[0] && p < PHOTO_TIMELINE.blinker[1];
  const lights = overrides.lights === undefined ? scrollLights : overrides.lights ? 1 : 0;
  const blinking = overrides.blinker === undefined ? scrollBlink : overrides.blinker;

  const hasOverrides = Object.keys(overrides).length > 0;
  const smooth = hasOverrides || reducedMotion ? 'transform 900ms cubic-bezier(.2,.8,.2,1), opacity 600ms ease' : 'none';

  const togglePart = (part: PartKey) => {
    setOverrides((prev) => ({ ...prev, [part]: part === 'lights' ? !(lights > 0.5) : !blinking }));
  };

  const chips: Array<{ key: PartKey; label: string; icon: React.ElementType; active: boolean }> = [
    { key: 'lights', label: 'Faróis', icon: Lightbulb, active: lights > 0.5 },
    { key: 'blinker', label: 'Pisca-alerta', icon: TriangleAlert, active: blinking },
  ];

  return (
    <div ref={rootRef} className="rav4-showcase relative">
      <style>{`
        @keyframes rav4-blink { 0%, 49% { opacity: 1 } 50%, 100% { opacity: 0 } }
        .rav4-showcase .rav4-blink-on { animation: rav4-blink 0.9s steps(1, end) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .rav4-showcase .rav4-blink-on { animation-duration: 1.6s; }
        }
      `}</style>

      <PhotoStage
        progress={p}
        reducedMotion={reducedMotion}
        lights={lights}
        blinking={blinking}
        smooth={smooth}
        label={label}
        showHint={!reducedMotion && !hasOverrides && p < 0.95}
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {chips.map(({ key, label: chipLabel, icon: Icon, active }) => (
          <button
            key={key}
            type="button"
            onClick={() => togglePart(key)}
            aria-pressed={active}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
              active
                ? key === 'blinker'
                  ? 'border-amber-300/60 bg-amber-400/20 text-amber-100'
                  : 'border-cyan-300/60 bg-cyan-400/20 text-cyan-50'
                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {chipLabel}
          </button>
        ))}
        {hasOverrides && !reducedMotion && (
          <button
            type="button"
            onClick={() => setOverrides({})}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-slate-400 hover:text-white"
          >
            <MousePointerClick className="h-3.5 w-3.5" />
            Voltar a seguir a rolagem
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Versão com foto real ---------- */

interface PhotoStageProps {
  progress: number;
  reducedMotion: boolean;
  lights: number;
  blinking: boolean;
  smooth: string;
  label: string;
  showHint: boolean;
}

function PhotoStage({ progress: p, reducedMotion, lights, blinking, smooth, label, showHint }: PhotoStageProps) {
  const entry = reducedMotion ? 1 : ease(range(p, ...PHOTO_TIMELINE.carIn));
  const night = Math.max(ease(range(p, ...PHOTO_TIMELINE.night)), lights);
  const sheen = reducedMotion ? 0 : range(p, ...PHOTO_TIMELINE.sheen);
  const push = reducedMotion ? 0 : ease(range(p, ...PHOTO_TIMELINE.pushIn));

  const carTransform = `translateX(${(1 - entry) * 22}%) scale(${0.94 + entry * 0.06 + push * 0.1})`;

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl border border-white/10 bg-[#e5e5e5]"
      style={{ aspectRatio: `${PHOTO_W} / ${PHOTO_H}` }}
      role="img"
      aria-label={`${label}: foto com faróis, lanternas e pisca-alerta animados`}
    >
      {/* Plano 1: estúdio (mesmo tom do fundo da foto) com faixa de luz */}
      <div
        className="absolute inset-0"
        style={{
          background: '#e5e5e5',
        }}
      />
      {/* Anoitecer também no fundo, para as bordas da foto não aparecerem */}
      <div
        className="pointer-events-none absolute inset-0 mix-blend-multiply"
        style={{
          opacity: night * 0.82,
          transition: smooth,
          background: 'radial-gradient(70% 60% at 40% 50%, #64748b 0%, #1e293b 55%, #0b1220 100%)',
        }}
      />

      {/* Plano 2: carro (foto) + luzes presas a ele */}
      <div
        className="absolute inset-0"
        style={{
          transform: carTransform,
          transformOrigin: '34% 48%',
          opacity: 0.25 + entry * 0.75,
          filter: `blur(${(1 - entry) * 3}px)`,
          // Bordas suavizadas para a foto se fundir ao fundo enquanto desliza
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 4%, #000 96%, transparent 100%)',
          maskImage: 'linear-gradient(90deg, transparent 0%, #000 4%, #000 96%, transparent 100%)',
          transition: smooth,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={PHOTO_SRC}
          alt=""
          className="absolute inset-0 h-full w-full select-none object-cover"
          draggable={false}
        />

        {/* Reflexo de estúdio passando pela lataria */}
        <div
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{
            opacity: sheen > 0 && sheen < 1 ? 0.9 : 0,
            background: `linear-gradient(105deg, transparent ${sheen * 140 - 30}%, rgba(255,255,255,0.95) ${sheen * 140 - 15}%, transparent ${sheen * 140}%)`,
          }}
        />

        {/* Plano 3: anoitecer (escurece a cena quando os faróis acendem) */}
        <div
          className="pointer-events-none absolute inset-[-12%] mix-blend-multiply"
          style={{
            opacity: night * 0.82,
            transition: smooth,
            background:
              'radial-gradient(70% 60% at 40% 50%, #64748b 0%, #1e293b 55%, #0b1220 100%)',
          }}
        />

        {/* Plano 4: luzes (somam luz à foto) */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full mix-blend-screen"
          viewBox={`0 0 ${PHOTO_W} ${PHOTO_H}`}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
        >
          <defs>
            <radialGradient id="ph-white" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="0.3" stopColor="#e0f2fe" stopOpacity="0.75" />
              <stop offset="1" stopColor="#bae6fd" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ph-amber" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff7ed" stopOpacity="1" />
              <stop offset="0.3" stopColor="#fb923c" stopOpacity="0.95" />
              <stop offset="1" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ph-red" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fee2e2" stopOpacity="1" />
              <stop offset="0.35" stopColor="#ef4444" stopOpacity="0.9" />
              <stop offset="1" stopColor="#b91c1c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ph-beam" x1="0.75" y1="0" x2="0.1" y2="1">
              <stop offset="0" stopColor="#e0f2fe" stopOpacity="0.55" />
              <stop offset="0.6" stopColor="#e0f2fe" stopOpacity="0.12" />
              <stop offset="1" stopColor="#e0f2fe" stopOpacity="0" />
            </linearGradient>
            <filter id="ph-soft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            <filter id="ph-soft-lg" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="30" />
            </filter>
            <filter id="ph-soft-sm" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <radialGradient id="ph-pool" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#dbeafe" stopOpacity="0.45" />
              <stop offset="1" stopColor="#dbeafe" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g style={{ opacity: lights, transition: smooth }}>
            {/* Fachos e luz no chão */}
            <polygon points="300,292 452,262 640,630 -160,630" fill="url(#ph-beam)" filter="url(#ph-soft-lg)" opacity="0.85" />
            <ellipse cx="170" cy="575" rx="280" ry="48" fill="url(#ph-pool)" />
            {/* Farol do lado do motorista (em primeiro plano) */}
            <ellipse cx="372" cy="284" rx="105" ry="36" fill="url(#ph-white)" />
            <path d="M 298,276 L 448,259" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.95" />
            <path d="M 312,298 L 420,284" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.8" />
            {/* Farol do outro lado */}
            <ellipse cx="86" cy="282" rx="30" ry="34" fill="url(#ph-white)" />
            {/* Farol de neblina */}
            <ellipse cx="398" cy="372" rx="26" ry="24" fill="url(#ph-white)" opacity="0.7" />
            {/* Lanterna traseira */}
            <ellipse cx="1057" cy="212" rx="34" ry="34" fill="url(#ph-red)" />
            <path d="M 1050,198 L 1064,196 L 1066,226 L 1052,230 Z" fill="#fca5a5" opacity="0.55" filter="url(#ph-soft-sm)" />
          </g>

          {/* Pisca-alerta: farol, retrovisor, lado oposto e traseira */}
          <g className={blinking ? 'rav4-blink-on' : undefined} style={{ opacity: blinking ? 1 : 0 }}>
            <ellipse cx="440" cy="266" rx="34" ry="20" fill="url(#ph-amber)" />
            <path d="M 668,214 L 732,208" stroke="#fdba74" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="702" cy="211" rx="44" ry="16" fill="url(#ph-amber)" />
            <ellipse cx="84" cy="268" rx="22" ry="18" fill="url(#ph-amber)" />
            <ellipse cx="1058" cy="226" rx="24" ry="20" fill="url(#ph-amber)" />
          </g>
        </svg>
      </div>

      {/* Plano frontal: vinheta suave */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: 0.35 + night * 0.65,
          background: 'radial-gradient(120% 95% at 45% 45%, transparent 55%, rgba(2,6,12,0.55) 100%)',
        }}
      />

      <div className="pointer-events-none absolute left-2 top-2 rounded-full border border-black/10 bg-black/50 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-white sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
        RAV4 SX Hybrid · Branco
      </div>
      {showHint && (
        <div className="pointer-events-none absolute right-3 top-3 hidden rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-medium text-white sm:block">
          Role a página para animar
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-3 bottom-2 h-[2px] overflow-hidden rounded-full bg-black/15">
        <div className="h-full bg-cyan-400" style={{ width: `${p * 100}%` }} />
      </div>
    </div>
  );
}

