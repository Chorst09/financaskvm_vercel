"use client";

import * as React from 'react';
import { Camera, DoorOpen, Lightbulb, MousePointerClick, PenTool, TriangleAlert, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Vitrine animada do SUV híbrido branco (silhueta inspirada no RAV4 2019-2022).
 *
 * Ilustração vetorial original, montada em camadas independentes (fundo, carroceria,
 * portas, capô, luzes e rodas). A rolagem da página funciona como linha do tempo:
 * o carro entra, acende os faróis, liga o pisca-alerta, abre as portas e por fim o capô.
 * Os botões abaixo permitem ligar ou desligar cada efeito manualmente.
 */

const VIEW_W = 1000;
const VIEW_H = 420;

type PartKey = 'lights' | 'blinker' | 'doors' | 'hood';
type Overrides = Partial<Record<PartKey, boolean>>;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const range = (p: number, start: number, end: number) => clamp01((p - start) / (end - start));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Linha do tempo da rolagem (0 → 1)
const TIMELINE = {
  carIn: [0, 0.16] as const,
  lights: [0.12, 0.2] as const,
  blinker: [0.2, 0.56] as const,
  frontDoor: [0.3, 0.52] as const,
  rearDoor: [0.38, 0.6] as const,
  hood: [0.62, 0.9] as const,
};

// Linha do tempo da versão com foto
const PHOTO_TIMELINE = {
  carIn: [0, 0.22] as const,
  sheen: [0.04, 0.34] as const,
  lights: [0.26, 0.38] as const,
  night: [0.22, 0.4] as const,
  blinker: [0.42, 0.78] as const,
  pushIn: [0.8, 1] as const,
};

// Foto enviada pelo usuário (1114 × 630 px) e posições das luzes sobre ela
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
  const progress = useScrollProgress(rootRef, reducedMotion);
  const [overrides, setOverrides] = React.useState<Overrides>({});
  const [view, setView] = React.useState<'photo' | 'illustration'>('photo');
  const isPhoto = view === 'photo';

  const p = progress;
  const carIn = reducedMotion ? 1 : ease(range(p, ...TIMELINE.carIn));
  const scrollLights = isPhoto ? range(p, ...PHOTO_TIMELINE.lights) : range(p, ...TIMELINE.lights);
  const scrollBlink = isPhoto
    ? p >= PHOTO_TIMELINE.blinker[0] && p < PHOTO_TIMELINE.blinker[1]
    : p >= TIMELINE.blinker[0] && p < TIMELINE.blinker[1];
  const scrollFrontDoor = ease(range(p, ...TIMELINE.frontDoor));
  const scrollRearDoor = ease(range(p, ...TIMELINE.rearDoor));
  const scrollHood = ease(range(p, ...TIMELINE.hood));

  const lights = overrides.lights === undefined ? scrollLights : overrides.lights ? 1 : 0;
  const blinking = overrides.blinker === undefined ? scrollBlink : overrides.blinker;
  const frontDoor = overrides.doors === undefined ? scrollFrontDoor : overrides.doors ? 1 : 0;
  const rearDoor = overrides.doors === undefined ? scrollRearDoor : overrides.doors ? 1 : 0;
  const hood = overrides.hood === undefined ? scrollHood : overrides.hood ? 1 : 0;

  const hasOverrides = Object.keys(overrides).length > 0;
  const manualTransition = hasOverrides || reducedMotion;

  const togglePart = (part: PartKey) => {
    setOverrides((prev) => {
      const current =
        part === 'lights'
          ? lights > 0.5
          : part === 'blinker'
            ? blinking
            : part === 'doors'
              ? frontDoor > 0.5
              : hood > 0.5;
      return { ...prev, [part]: !current };
    });
  };

  const allChips: Array<{ key: PartKey; label: string; icon: React.ElementType; active: boolean }> = [
    { key: 'lights', label: 'Faróis', icon: Lightbulb, active: lights > 0.5 },
    { key: 'blinker', label: 'Pisca-alerta', icon: TriangleAlert, active: blinking },
    { key: 'doors', label: 'Portas', icon: DoorOpen, active: frontDoor > 0.5 },
    { key: 'hood', label: 'Capô', icon: Wrench, active: hood > 0.5 },
  ];
  // Numa foto única não há como abrir portas e capô: esses efeitos ficam na versão ilustrada.
  const chips = isPhoto ? allChips.filter((chip) => chip.key === 'lights' || chip.key === 'blinker') : allChips;

  const pct = (x: number) => `${(x / VIEW_W) * 100}%`;
  const pctY = (y: number) => `${(y / VIEW_H) * 100}%`;
  const smooth = manualTransition ? 'transform 900ms cubic-bezier(.2,.8,.2,1), opacity 600ms ease' : 'none';

  // Planos com velocidades diferentes (profundidade)
  const carShift = (1 - carIn) * 14; // % da largura
  const wheelSpin = -(1 - carIn) * 540 + p * 120;
  const bgShift = (p - 0.5) * -3;
  const floorShift = (p - 0.5) * -6;

  return (
    <div ref={rootRef} className="rav4-showcase relative">
      <style>{`
        @keyframes rav4-blink { 0%, 49% { opacity: 1 } 50%, 100% { opacity: 0 } }
        .rav4-showcase .rav4-blink-on { animation: rav4-blink 0.9s steps(1, end) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .rav4-showcase .rav4-blink-on { animation-duration: 1.6s; }
        }
      `}</style>

      {isPhoto ? (
        <PhotoStage
          progress={p}
          reducedMotion={reducedMotion}
          lights={lights}
          blinking={blinking}
          smooth={smooth}
          label={label}
          showHint={!reducedMotion && !hasOverrides && p < 0.95}
        />
      ) : (
      <div
        className="relative w-full overflow-hidden rounded-xl border border-white/10 bg-[#050b12]"
        style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}`, perspective: '1500px', perspectiveOrigin: '55% 45%' }}
        role="img"
        aria-label={`${label}: ilustração animada com faróis, pisca-alerta, portas e capô`}
      >
        {/* Plano 1: parede do estúdio */}
        <div
          className="absolute inset-[-4%]"
          style={{
            transform: `translateX(${bgShift}%)`,
            background:
              'radial-gradient(60% 70% at 58% 30%, rgba(56,189,248,0.16), transparent 70%), radial-gradient(40% 50% at 15% 60%, rgba(59,130,246,0.10), transparent 70%), linear-gradient(180deg, #0b1726 0%, #07111c 58%, #04080e 100%)',
          }}
        />
        {/* Faixa de luz no fundo */}
        <div
          className="absolute left-[8%] right-[8%] top-[10%] h-[3px] rounded-full"
          style={{
            transform: `translateX(${bgShift * 1.4}%)`,
            background: 'linear-gradient(90deg, transparent, rgba(186,230,253,0.55), transparent)',
            boxShadow: '0 0 24px rgba(125,211,252,0.45)',
          }}
        />

        {/* Plano 2: piso com reflexo */}
        <div
          className="absolute inset-x-[-6%] bottom-0 h-[22%]"
          style={{
            transform: `translateX(${floorShift}%)`,
            background:
              'linear-gradient(180deg, rgba(148,163,184,0.10) 0%, rgba(15,23,42,0.6) 40%, #03060a 100%)',
            borderTop: '1px solid rgba(148,163,184,0.18)',
          }}
        />

        {/* Facho dos faróis no piso */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ opacity: lights, transition: smooth, transform: `translateX(${carShift}%)` }}
          aria-hidden
        >
          <defs>
            <linearGradient id="rav4-beam" x1="1" x2="0" y1="0" y2="0">
              <stop offset="0" stopColor="#f8fafc" stopOpacity="0.55" />
              <stop offset="0.55" stopColor="#e0f2fe" stopOpacity="0.14" />
              <stop offset="1" stopColor="#e0f2fe" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="rav4-pool" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#e0f2fe" stopOpacity="0.35" />
              <stop offset="1" stopColor="#e0f2fe" stopOpacity="0" />
            </radialGradient>
          </defs>
          <polygon points="104,214 -40,150 -40,380 104,226" fill="url(#rav4-beam)" />
          <ellipse cx="0" cy="372" rx="190" ry="26" fill="url(#rav4-pool)" />
        </svg>

        {/* Conjunto do carro */}
        <div
          className="absolute inset-0"
          style={{ transform: `translateX(${carShift}%)`, transformStyle: 'preserve-3d' }}
        >
          {/* Sombra de contato */}
          <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden>
            <defs>
              <radialGradient id="rav4-shadow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#000" stopOpacity="0.85" />
                <stop offset="1" stopColor="#000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="510" cy="376" rx="470" ry="22" fill="url(#rav4-shadow)" />
          </svg>

          {/* Carroceria (base) com interior e cofre do motor */}
          <RavBody />

          {/* Cofre do motor visível com o capô aberto */}
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            style={{ opacity: Math.min(1, hood * 3), transition: smooth }}
            aria-hidden
          >
            <EngineBay />
          </svg>

          {/* Porta traseira */}
          <div
            className="absolute inset-0"
            style={{
              transformOrigin: `${pct(600)} ${pctY(210)}`,
              transform: `rotateY(${-68 * rearDoor}deg)`,
              transition: smooth,
              filter: `brightness(${1 - rearDoor * 0.28})`,
            }}
          >
            <RearDoor />
          </div>

          {/* Porta dianteira */}
          <div
            className="absolute inset-0"
            style={{
              transformOrigin: `${pct(372)} ${pctY(210)}`,
              transform: `rotateY(${-66 * frontDoor}deg)`,
              transition: smooth,
              filter: `brightness(${1 - frontDoor * 0.25})`,
            }}
          >
            <FrontDoor />
          </div>

          {/* Capô */}
          <div
            className="absolute inset-0"
            style={{
              transformOrigin: `${pct(366)} ${pctY(190)}`,
              transform: `rotate(${34 * hood}deg)`,
              transition: smooth,
            }}
          >
            <Hood />
          </div>

          {/* Haste do capô */}
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            style={{ opacity: hood > 0.92 ? 1 : 0, transition: 'opacity 300ms ease' }}
            aria-hidden
          >
            <line x1="176" y1="214" x2="214" y2="112" stroke="#9ca3af" strokeWidth="3" strokeLinecap="round" />
          </svg>

          {/* Luzes */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            aria-hidden
          >
            <defs>
              <radialGradient id="rav4-head-glow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="0.35" stopColor="#e0f2fe" stopOpacity="0.7" />
                <stop offset="1" stopColor="#bae6fd" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="rav4-amber-glow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#fff7ed" stopOpacity="1" />
                <stop offset="0.3" stopColor="#fb923c" stopOpacity="0.9" />
                <stop offset="1" stopColor="#f97316" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="rav4-red-glow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#fecaca" stopOpacity="1" />
                <stop offset="0.35" stopColor="#ef4444" stopOpacity="0.85" />
                <stop offset="1" stopColor="#b91c1c" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Farol aceso + DRL */}
            <g style={{ opacity: lights, transition: smooth }}>
              <polygon points="96,214 150,209 156,214 104,224" fill="#f8fafc" />
              <ellipse cx="112" cy="217" rx="46" ry="20" fill="url(#rav4-head-glow)" />
              <line x1="104" y1="211" x2="150" y2="207" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
              {/* Lanterna traseira */}
              <polygon points="884,186 908,196 916,214 892,206" fill="#f87171" />
              <ellipse cx="902" cy="202" rx="34" ry="18" fill="url(#rav4-red-glow)" opacity="0.8" />
            </g>

            {/* Pisca-alerta: dianteiro, retrovisor e traseiro */}
            <g className={blinking ? 'rav4-blink-on' : undefined} style={{ opacity: blinking ? 1 : 0 }}>
              <polygon points="90,238 106,236 108,244 92,246" fill="#fdba74" />
              <ellipse cx="98" cy="241" rx="30" ry="18" fill="url(#rav4-amber-glow)" />
              <rect x="408" y="186" width="20" height="4" rx="2" fill="#fdba74" />
              <ellipse cx="418" cy="188" rx="22" ry="12" fill="url(#rav4-amber-glow)" />
              <polygon points="910,214 924,222 926,232 912,226" fill="#fdba74" />
              <ellipse cx="918" cy="224" rx="28" ry="16" fill="url(#rav4-amber-glow)" />
            </g>
          </svg>

          {/* Rodas */}
          <Wheel cx={250} cy={318} spin={wheelSpin} />
          <Wheel cx={760} cy={318} spin={wheelSpin} />
        </div>

        {/* Plano frontal: vinheta e reflexo */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,0.55) 100%), linear-gradient(180deg, transparent 80%, rgba(2,6,12,0.65) 100%)',
          }}
        />

        <div className="pointer-events-none absolute left-2 top-2 rounded-full border border-white/10 bg-black/40 px-2 py-0.5 text-[8px] sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-200 backdrop-blur">
          Branco Perolizado · Híbrido
        </div>
        {!reducedMotion && !hasOverrides && p < 0.95 && (
          <div className="pointer-events-none absolute right-3 top-3 hidden rounded-full sm:block bg-cyan-400/15 px-2.5 py-1 text-[10px] font-medium text-cyan-100">
            Role a página para animar
          </div>
        )}

        {/* Linha do tempo */}
        <div className="pointer-events-none absolute inset-x-3 bottom-2 h-[2px] overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-cyan-300/80" style={{ width: `${p * 100}%` }} />
        </div>
      </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="mr-1 flex rounded-full border border-white/10 bg-white/5 p-0.5" role="group" aria-label="Tipo de imagem">
          {([
            { key: 'photo', label: 'Foto', icon: Camera },
            { key: 'illustration', label: 'Portas e capô', icon: PenTool },
          ] as const).map(({ key, label: viewLabel, icon: ViewIcon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              aria-pressed={view === key}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                view === key ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
              )}
            >
              <ViewIcon className="h-3.5 w-3.5" />
              {viewLabel}
            </button>
          ))}
        </div>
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

/* ---------- Peças vetoriais (todas no mesmo viewBox, para alinhar as camadas) ---------- */

function Layer({ children }: { children: React.ReactNode }) {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden>
      {children}
    </svg>
  );
}

function PaintDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-paint`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.45" stopColor="#eef2f6" />
        <stop offset="0.75" stopColor="#d5dce4" />
        <stop offset="1" stopColor="#aab4bf" />
      </linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#1e293b" />
        <stop offset="0.5" stopColor="#0b1220" />
        <stop offset="1" stopColor="#020617" />
      </linearGradient>
      <linearGradient id={`${id}-sheen`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

function RavBody() {
  return (
    <Layer>
      <PaintDefs id="body" />
      {/* Silhueta principal */}
      <path
        d="M 94,300 L 86,262 L 90,232 L 104,214 L 130,206 L 366,186 L 472,114 L 520,104 L 796,102 L 850,108 L 862,120 L 894,184 L 914,198 L 930,250 L 932,296 L 914,306 L 838,306 A 78 78 0 0 0 682,306 L 328,306 A 78 78 0 0 0 172,306 L 118,306 Z"
        fill="url(#body-paint)"
        stroke="#94a3b8"
        strokeWidth="1"
      />
      {/* Teto preto com rack */}
      <path d="M 520,104 L 796,102 L 850,108 L 848,112 L 796,108 L 522,110 Z" fill="#111827" />
      <rect x="540" y="96" width="252" height="5" rx="2.5" fill="#1f2937" />
      <rect x="556" y="92" width="10" height="6" rx="2" fill="#111827" />
      <rect x="772" y="92" width="10" height="6" rx="2" fill="#111827" />
      {/* Aerofólio */}
      <path d="M 828,105 L 868,111 L 866,120 L 848,116 Z" fill="#0f172a" />

      {/* Abertura das portas: interior (visível quando abrem) */}
      <path d="M 372,186 L 474,120 L 598,116 L 598,300 L 364,300 L 360,242 Z" fill="#0b0f16" />
      <path d="M 600,116 L 726,115 L 746,178 L 742,232 L 702,262 L 690,300 L 600,300 Z" fill="#0b0f16" />
      {/* Bancos */}
      <path d="M 520,170 Q 540,150 560,156 L 566,232 L 496,240 Q 486,226 500,216 Z" fill="#1f2937" />
      <path d="M 528,166 Q 544,152 556,158 L 558,196 L 520,200 Z" fill="#374151" />
      <path d="M 640,166 Q 660,148 690,156 L 700,236 L 612,240 Q 604,226 618,218 Z" fill="#1f2937" />
      <path d="M 650,164 Q 664,152 684,158 L 690,198 L 640,202 Z" fill="#374151" />
      {/* Volante e painel */}
      <path d="M 418,214 L 470,196 L 480,206 L 430,226 Z" fill="#111827" />
      <ellipse cx="452" cy="196" rx="10" ry="24" fill="none" stroke="#374151" strokeWidth="5" transform="rotate(-24 452 196)" />
      {/* Soleira */}
      <rect x="364" y="286" width="326" height="14" fill="#1f2937" />
      {/* Coluna B (fixa) */}
      <rect x="596" y="116" width="6" height="186" fill="#0f172a" />

      {/* Vidro traseiro e terceiro vidro lateral (fixo) */}
      <path d="M 752,118 L 812,116 L 800,170 L 758,174 Z" fill="url(#body-glass)" />
      <path d="M 756,120 L 780,119 L 772,172 L 762,172 Z" fill="url(#body-sheen)" opacity="0.25" />
      {/* Vidro da tampa traseira (de perfil) */}
      <path d="M 850,114 L 860,122 L 884,178 L 872,178 Z" fill="url(#body-glass)" />

      {/* Para-brisa (visto de lado) */}
      <path d="M 370,186 L 470,118 L 478,122 L 384,186 Z" fill="#0f172a" />

      {/* Para-lamas em plástico preto (estilo SUV) */}
      <path
        d="M 160,310 L 166,276 L 196,244 L 250,232 L 304,244 L 334,276 L 340,310 L 328,306 A 78 78 0 0 0 172,306 Z"
        fill="#111827"
      />
      <path
        d="M 670,310 L 676,276 L 706,244 L 760,232 L 814,244 L 844,276 L 850,310 L 838,306 A 78 78 0 0 0 682,306 Z"
        fill="#111827"
      />
      <path d="M 340,296 L 670,296 L 670,310 L 340,310 Z" fill="#111827" />
      {/* Para-choques */}
      <path d="M 86,262 L 90,232 L 118,236 L 132,262 L 128,302 L 94,300 Z" fill="#e5e7eb" />
      <path d="M 88,270 L 124,270 L 122,300 L 94,300 Z" fill="#111827" />
      <path d="M 860,300 L 932,296 L 930,268 L 872,270 Z" fill="#111827" />

      {/* Grade e moldura do farol */}
      <path d="M 90,232 L 104,214 L 130,210 L 120,236 Z" fill="#0f172a" />
      <polygon points="96,214 150,209 156,214 104,224" fill="#334155" />
      <line x1="104" y1="211" x2="150" y2="207" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
      {/* Lanterna traseira (apagada) */}
      <polygon points="884,186 908,196 916,214 892,206" fill="#7f1d1d" />
      <polygon points="910,214 924,222 926,232 912,226" fill="#9a3412" opacity="0.7" />

      {/* Retrovisor */}
      <path d="M 396,188 L 430,180 L 438,192 L 404,198 Z" fill="#111827" />

      {/* Vinco lateral */}
      <path d="M 130,232 L 360,226" stroke="#cbd5e1" strokeWidth="1.5" fill="none" />
      <path d="M 744,232 L 900,222" stroke="#cbd5e1" strokeWidth="1.5" fill="none" />
      {/* Brilho sobre o para-lama dianteiro */}
      <path d="M 140,212 L 350,194 L 352,200 L 142,220 Z" fill="url(#body-sheen)" opacity="0.6" />
      {/* Logotipo HYBRID */}
      <text x="852" y="252" fontSize="10" fontWeight="700" letterSpacing="2" fill="#2563eb" opacity="0.75">
        HYBRID
      </text>
    </Layer>
  );
}

function EngineBay() {
  return (
    <g>
      <path d="M 132,208 L 364,188 L 364,206 L 136,222 Z" fill="#0b0f16" />
      <rect x="168" y="198" width="120" height="12" rx="3" fill="#374151" transform="rotate(-4.6 228 204)" />
      <rect x="182" y="196" width="60" height="6" rx="2" fill="#9ca3af" transform="rotate(-4.6 212 199)" />
      {/* Cabos laranja do sistema híbrido */}
      <path d="M 296,198 C 316,190 330,196 350,192" stroke="#f97316" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M 296,204 C 318,198 334,202 352,198" stroke="#fb923c" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="150" cy="212" r="5" fill="#60a5fa" />
      {/* Luz suave do cofre */}
      <ellipse cx="250" cy="200" rx="110" ry="14" fill="#38bdf8" opacity="0.12" />
    </g>
  );
}

function Hood() {
  return (
    <Layer>
      <PaintDefs id="hood" />
      {/* Face inferior (aparece quando abre) */}
      <path d="M 128,212 L 366,192 L 366,198 L 132,220 Z" fill="#9ca3af" />
      {/* Superfície do capô */}
      <path d="M 130,206 L 366,186 L 366,193 L 128,213 Z" fill="url(#hood-paint)" stroke="#94a3b8" strokeWidth="0.8" />
      <path d="M 150,206 L 350,189" stroke="#ffffff" strokeWidth="1.5" opacity="0.9" />
    </Layer>
  );
}

function FrontDoor() {
  return (
    <Layer>
      <PaintDefs id="fdoor" />
      <path
        d="M 372,186 L 474,120 L 598,116 L 598,300 L 364,300 L 360,242 Z"
        fill="url(#fdoor-paint)"
        stroke="#94a3b8"
        strokeWidth="1"
      />
      {/* Moldura e vidro */}
      <path d="M 388,184 L 476,124 L 592,121 L 592,180 Z" fill="#0f172a" />
      <path d="M 394,181 L 478,128 L 588,125 L 588,177 Z" fill="url(#fdoor-glass)" />
      <path d="M 410,178 L 470,136 L 496,135 L 440,177 Z" fill="url(#fdoor-sheen)" opacity="0.22" />
      {/* Maçaneta, vinco e moldura inferior preta */}
      <rect x="548" y="202" width="30" height="6" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.8" />
      <path d="M 366,226 L 598,220" stroke="#cbd5e1" strokeWidth="1.5" />
      <path d="M 364,282 L 598,282 L 598,300 L 364,300 Z" fill="#111827" />
      {/* Borda interna escurecida para dar espessura */}
      <path d="M 594,118 L 598,116 L 598,300 L 594,300 Z" fill="#64748b" />
    </Layer>
  );
}

function RearDoor() {
  return (
    <Layer>
      <PaintDefs id="rdoor" />
      <path
        d="M 600,116 L 726,115 L 746,178 L 742,232 L 702,262 L 690,300 L 600,300 Z"
        fill="url(#rdoor-paint)"
        stroke="#94a3b8"
        strokeWidth="1"
      />
      <path d="M 606,121 L 722,120 L 740,178 L 606,180 Z" fill="#0f172a" />
      <path d="M 610,125 L 719,124 L 735,175 L 610,177 Z" fill="url(#rdoor-glass)" />
      <path d="M 626,175 L 650,126 L 672,126 L 650,175 Z" fill="url(#rdoor-sheen)" opacity="0.2" />
      <rect x="704" y="200" width="28" height="6" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.8" />
      <path d="M 600,220 L 744,214" stroke="#cbd5e1" strokeWidth="1.5" />
      <path d="M 600,282 L 696,282 L 690,300 L 600,300 Z" fill="#111827" />
    </Layer>
  );
}

function Wheel({ cx, cy, spin }: { cx: number; cy: number; spin: number }) {
  const spokes = Array.from({ length: 10 }, (_, i) => i * 36);
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden>
      <defs>
        <radialGradient id={`rim-${cx}`} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#e5e7eb" />
          <stop offset="0.7" stopColor="#6b7280" />
          <stop offset="1" stopColor="#374151" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r="58" fill="#0a0a0a" />
      <circle cx={cx} cy={cy} r="54" fill="none" stroke="#1f2937" strokeWidth="3" />
      <g transform={`rotate(${spin} ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r="40" fill="#1f2937" />
        {spokes.map((angle) => (
          <path
            key={angle}
            d={`M ${cx - 3.5},${cy - 8} L ${cx - 6},${cy - 38} L ${cx + 6},${cy - 38} L ${cx + 3.5},${cy - 8} Z`}
            fill={`url(#rim-${cx})`}
            transform={`rotate(${angle} ${cx} ${cy})`}
          />
        ))}
        <circle cx={cx} cy={cy} r="40" fill="none" stroke="#9ca3af" strokeWidth="2.5" />
        <circle cx={cx} cy={cy} r="11" fill="#d1d5db" stroke="#4b5563" strokeWidth="2" />
        <circle cx={cx} cy={cy} r="4" fill="#111827" />
      </g>
      {/* Pinça de freio (não gira) */}
      <path d={`M ${cx + 18},${cy - 30} A 35 35 0 0 1 ${cx + 33},${cy - 8}`} stroke="#b91c1c" strokeWidth="7" fill="none" opacity="0.8" />
    </svg>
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
