'use client';

// Landing pública do Finanças Zen, construída com a skill Scrollcraft
// (.claude/skills/scroll-craft). Gramática "live surface": a página é a própria
// superfície do app mudando de estado com a rolagem. O motor
// (public/scrollcraft/scrollcraft.js) nunca é editado; o comportamento próprio
// desta página lê --sc-p de cada ato e recalcula as telas a partir dos dados de
// exemplo em zen-landing-data.ts.

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import './zen-landing.css';
import {
  DAYS_IN_MONTH,
  ENTRIES,
  EXPENSE_CATEGORIES,
  FORECAST,
  GOALS,
  INSTALLMENT,
  MONTHS_SHORT,
  MONTH_LABEL,
  OPENING_BALANCE,
  categoryTotals,
  dailyBalances,
  formatBRL,
  formatSigned,
} from './zen-landing-data';

export interface LandingPlan {
  id: string;
  name: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
  isActive: boolean;
}

type ScrollCraftApi = { layout: () => void; destroy: () => void };
declare global {
  interface Window {
    ScrollCraft?: { mount: (root: Element) => ScrollCraftApi; reduce: boolean };
  }
}

const ENGINE_JS = '/scrollcraft/scrollcraft.js';
const ENGINE_CSS = '/scrollcraft/scrollcraft.css';

const CTA_LABEL = 'Escolher meu plano';

// --- ato 1: quantos lançamentos aparecem para um progresso p -------------
const HERO_FIRST = 2;
const HERO_LAST = 8;
const heroCount = (p: number) =>
  HERO_FIRST + Math.round(Math.min(1, Math.max(0, p / 0.86)) * (HERO_LAST - HERO_FIRST));

// --- ato 3: geometria do gráfico previsto x realizado ---------------------
const CH = { w: 720, h: 340, l: 8, r: 8, t: 18, b: 30 };
const dayFor = (p: number) => 1 + Math.floor(Math.min(1, Math.max(0, p / 0.92)) * (DAYS_IN_MONTH - 1));

function useChart() {
  return useMemo(() => {
    const planned = dailyBalances(FORECAST);
    const real = dailyBalances(ENTRIES);
    const all = [...planned, ...real];
    const min = Math.min(...all);
    const max = Math.max(...all);
    const pad = (max - min) * 0.12;
    const lo = min - pad;
    const hi = max + pad;
    const x = (d: number) => CH.l + ((d - 1) / (DAYS_IN_MONTH - 1)) * (CH.w - CH.l - CH.r);
    const y = (v: number) => CH.t + (1 - (v - lo) / (hi - lo)) * (CH.h - CH.t - CH.b);
    const line = (s: number[]) => s.map((v, i) => `${i ? 'L' : 'M'}${x(i + 1).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    const gap =
      real.map((v, i) => `${i ? 'L' : 'M'}${x(i + 1).toFixed(1)} ${y(v).toFixed(1)}`).join(' ') +
      ' ' +
      planned
        .map((v, i) => [x(i + 1), y(v)] as const)
        .reverse()
        .map(([px, py]) => `L${px.toFixed(1)} ${py.toFixed(1)}`)
        .join(' ') +
      ' Z';
    return { planned, real, x, y, plannedPath: line(planned), realPath: line(real), gapPath: gap };
  }, []);
}

function LotusMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" fill="none" aria-hidden="true" className="zl-lotus">
      <path d="M50 6 C48 20 37 40 44 65 C47 70 50 73 50 73 C50 73 53 70 56 65 C63 40 52 20 50 6 Z" />
      <path d="M48 30 C36 18 20 28 22 48 C24 60 36 68 47 72 C43 65 43 50 48 30 Z" />
      <path d="M52 30 C64 18 80 28 78 48 C76 60 64 68 53 72 C57 65 57 50 52 30 Z" />
      <path d="M28 50 C14 38 4 50 7 64 C9 71 22 75 42 75 C28 72 22 64 28 50 Z" />
      <path d="M72 50 C86 38 96 50 93 64 C91 71 78 75 58 75 C72 72 78 64 72 50 Z" />
    </svg>
  );
}

function loadEngine(): Promise<void> {
  const css = new Promise<void>((resolve) => {
    const link = document.querySelector<HTMLLinkElement>(`link[data-zl-engine]`);
    if (!link || link.sheet) return resolve();
    link.addEventListener('load', () => resolve(), { once: true });
    link.addEventListener('error', () => resolve(), { once: true });
  });
  const js = new Promise<void>((resolve, reject) => {
    if (window.ScrollCraft) return resolve();
    let s = document.querySelector<HTMLScriptElement>(`script[src="${ENGINE_JS}"]`);
    if (!s) {
      s = document.createElement('script');
      s.src = ENGINE_JS;
      s.async = true;
      document.body.appendChild(s);
    }
    s.addEventListener('load', () => resolve(), { once: true });
    s.addEventListener('error', () => reject(new Error('scrollcraft engine failed to load')), { once: true });
  });
  return Promise.all([css, js]).then(() => undefined);
}

export function ZenLanding({ plans }: { plans: LandingPlan[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ScrollCraftApi | null>(null);
  const chart = useChart();

  // simulador do fim da página
  const [income, setIncome] = useState('5000');
  const [save, setSave] = useState('500');
  const incomeN = Number(income.replace(/\./g, '').replace(',', '.')) || 0;
  const saveN = Number(save.replace(/\./g, '').replace(',', '.')) || 0;
  const yearTotal = saveN * 12;
  const share = incomeN > 0 ? (saveN / incomeN) * 100 : 0;

  // monta o motor e o laço que lê --sc-p de cada ato
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    let frame = 0;

    const heroAct = root.querySelector<HTMLElement>('#visao');
    const monthAct = root.querySelector<HTMLElement>('#mes');
    const heroStage = heroAct?.querySelector<HTMLElement>('.zl-stage') ?? null;
    const monthStage = monthAct?.querySelector<HTMLElement>('.zl-stage') ?? null;
    const heroRows = Array.from(root.querySelectorAll<HTMLElement>('[data-zl-entry]'));
    const heroBalance = root.querySelector<HTMLElement>('[data-zl-balance]');
    const heroIn = root.querySelector<HTMLElement>('[data-zl-in]');
    const heroOut = root.querySelector<HTMLElement>('[data-zl-out]');
    const bars = Array.from(root.querySelectorAll<HTMLElement>('[data-zl-bar]'));
    const clip = root.querySelector<SVGRectElement>('#zl-clip-rect');
    const marker = root.querySelector<SVGLineElement>('[data-zl-marker]');
    const dot = root.querySelector<SVGCircleElement>('[data-zl-dot]');
    const out = {
      day: root.querySelector<HTMLElement>('[data-zl-day]'),
      planned: root.querySelector<HTMLElement>('[data-zl-planned]'),
      real: root.querySelector<HTMLElement>('[data-zl-real]'),
      diff: root.querySelector<HTMLElement>('[data-zl-diff]'),
      diffWrap: root.querySelector<HTMLElement>('[data-zl-diff-wrap]'),
    };
    const logRows = Array.from(root.querySelectorAll<HTMLElement>('[data-zl-log]'));

    const readP = (el: HTMLElement | null) => {
      if (!el) return 0;
      const v = parseFloat(el.style.getPropertyValue('--sc-p'));
      return Number.isFinite(v) ? v : 0;
    };

    let lastCount = -1;
    let lastDay = -1;

    const paintHero = (count: number) => {
      heroRows.forEach((row, i) => row.classList.toggle('is-on', i < count));
      const shown = ENTRIES.slice(0, count);
      const inSum = shown.filter((e) => e.amount > 0).reduce((a, e) => a + e.amount, 0);
      const outSum = shown.filter((e) => e.amount < 0).reduce((a, e) => a - e.amount, 0);
      if (heroBalance) heroBalance.textContent = formatBRL(OPENING_BALANCE + inSum - outSum);
      if (heroIn) heroIn.textContent = formatBRL(inSum);
      if (heroOut) heroOut.textContent = formatBRL(outSum);
      const totals = categoryTotals(count);
      const max = Math.max(1, ...Array.from(totals.values()));
      bars.forEach((bar) => {
        const cat = bar.dataset.zlBar ?? '';
        const v = totals.get(cat) ?? 0;
        bar.style.setProperty('--zl-w', String(v / max));
        const label = bar.parentElement?.querySelector<HTMLElement>('[data-zl-bar-value]');
        if (label) label.textContent = v ? formatBRL(v) : 'R$ 0,00';
      });
    };

    const paintMonth = (day: number) => {
      const x = chart.x(day);
      clip?.setAttribute('width', String(Math.max(0, x)));
      marker?.setAttribute('x1', String(x));
      marker?.setAttribute('x2', String(x));
      dot?.setAttribute('cx', String(x));
      dot?.setAttribute('cy', String(chart.y(chart.real[day - 1])));
      const planned = chart.planned[day - 1];
      const real = chart.real[day - 1];
      const diff = Math.round((real - planned) * 100) / 100;
      if (out.day) out.day.textContent = `Dia ${day}`;
      if (out.planned) out.planned.textContent = formatBRL(planned);
      if (out.real) out.real.textContent = formatBRL(real);
      if (out.diff) out.diff.textContent = diff === 0 ? 'no previsto' : formatSigned(diff);
      out.diffWrap?.setAttribute('data-sign', diff < 0 ? 'neg' : diff > 0 ? 'pos' : 'zero');
      logRows.forEach((row) => row.classList.toggle('is-on', Number(row.dataset.zlLog) <= day));
    };

    const tick = () => {
      const hp = readP(heroAct);
      const count = heroCount(hp);
      if (count !== lastCount) {
        lastCount = count;
        paintHero(count);
      }
      const mp = readP(monthAct);
      const day = dayFor(mp);
      if (day !== lastDay) {
        lastDay = day;
        paintMonth(day);
      }
      // estado lido pela verificação do Scrollcraft (shoot.mjs); o fim de cada
      // ato é um silêncio autorado, não rolagem morta
      heroStage?.setAttribute('data-sc-verify-state', `lancamentos:${count}`);
      heroStage?.setAttribute('data-sc-verify-hold', String(hp > 0.86));
      monthStage?.setAttribute('data-sc-verify-state', `dia:${day}`);
      monthStage?.setAttribute('data-sc-verify-hold', String(mp > 0.92));
      frame = requestAnimationFrame(tick);
    };

    loadEngine()
      .then(() => {
        if (cancelled || !window.ScrollCraft) return;
        apiRef.current = window.ScrollCraft.mount(root);
      })
      .catch(() => {
        // sem o motor, a página continua legível: estado inicial já renderizado
        root.classList.add('zl-no-engine');
      })
      .finally(() => {
        if (!cancelled) frame = requestAnimationFrame(tick);
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      apiRef.current?.destroy();
      apiRef.current = null;
    };
  }, [chart]);

  // os planos chegam depois da montagem: o motor precisa medir de novo
  useEffect(() => {
    apiRef.current?.layout();
  }, [plans.length]);

  const initialCount = heroCount(0);
  const initialShown = ENTRIES.slice(0, initialCount);
  const initialIn = initialShown.filter((e) => e.amount > 0).reduce((a, e) => a + e.amount, 0);
  const initialOut = initialShown.filter((e) => e.amount < 0).reduce((a, e) => a - e.amount, 0);
  const initialTotals = categoryTotals(initialCount);
  const initialMax = Math.max(1, ...Array.from(initialTotals.values()));
  const parcela = INSTALLMENT.total / INSTALLMENT.count;
  const sortedPlans = [...plans].filter((p) => p.isActive).sort((a, b) => a.durationDays - b.durationDays);

  return (
    <div className="zl-root" ref={rootRef}>
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href={ENGINE_CSS} data-zl-engine="" />

      <aside className="zl-chrome" aria-label="Finanças Zen">
        <Link href="/" className="zl-brand">
          <LotusMark />
          <span>
            Finanças <strong>Zen</strong>
          </span>
        </Link>
        <nav className="zl-nav" aria-label="Seções">
          <a href="#visao">Visão geral</a>
          <a href="#cartoes">Cartões e parcelas</a>
          <a href="#mes">Previsto x realizado</a>
          <a href="#metas">Metas</a>
          <a href="#comecar">Planos</a>
        </nav>
        <div className="zl-chrome__foot">
          <Link href="/auth/signin" className="zl-signin">
            Entrar
          </Link>
          <p className="zl-status">
            <span className="zl-status__dot" aria-hidden="true" /> Demonstração com dados de exemplo
          </p>
        </div>
      </aside>

      <main className="zl-main">
        {/* ATO 1 · Visão geral: o mês já em ordem, lançamentos entram com a rolagem */}
        <section id="visao" className="zl-act" data-sc-act="pin" data-sc-span="2.2">
          <div className="sc-stage zl-stage zl-stage--overview">
            <header className="zl-head">
              <p className="zl-crumb">
                Visão geral <span aria-hidden="true">/</span> {MONTH_LABEL}
              </p>
              <h1 className="zl-title">Seu mês inteiro, em ordem, numa tela só.</h1>
              <p className="zl-lede">
                Contas, cartões, metas e o previsto do mês no mesmo lugar, para a família toda.
              </p>
              <div className="zl-actions">
                <Link href="/plans" className="zl-btn zl-btn--primary">
                  {CTA_LABEL}
                </Link>
                <Link href="/auth/signin" className="zl-btn zl-btn--quiet">
                  Já tenho conta
                </Link>
              </div>
            </header>

            <div className="zl-grid">
              <article className="zl-panel zl-panel--balance" aria-label="Saldo do mês">
                <h2 className="zl-panel__title">Saldo em conta</h2>
                <p className="zl-big zl-nums" data-zl-balance>
                  {formatBRL(OPENING_BALANCE + initialIn - initialOut)}
                </p>
                <dl className="zl-io">
                  <div>
                    <dt>Entradas</dt>
                    <dd className="zl-nums zl-pos" data-zl-in>
                      {formatBRL(initialIn)}
                    </dd>
                  </div>
                  <div>
                    <dt>Saídas</dt>
                    <dd className="zl-nums zl-neg" data-zl-out>
                      {formatBRL(initialOut)}
                    </dd>
                  </div>
                </dl>
              </article>

              <article className="zl-panel zl-panel--ledger" aria-label="Lançamentos">
                <h2 className="zl-panel__title">Lançamentos de {MONTH_LABEL.toLowerCase()}</h2>
                <ol className="zl-ledger">
                  {ENTRIES.slice(0, HERO_LAST).map((e, i) => (
                    <li key={i} data-zl-entry className={i < initialCount ? 'is-on' : undefined}>
                      <span className="zl-ledger__day zl-nums">{String(e.day).padStart(2, '0')}/12</span>
                      <span className="zl-ledger__label">
                        {e.label}
                        <small>{e.category}</small>
                      </span>
                      <span className={`zl-nums ${e.amount < 0 ? 'zl-neg' : 'zl-pos'}`}>{formatSigned(e.amount)}</span>
                    </li>
                  ))}
                </ol>
              </article>

              <article className="zl-panel zl-panel--cats" aria-label="Gastos por categoria">
                <h2 className="zl-panel__title">Para onde foi</h2>
                <ul className="zl-cats">
                  {EXPENSE_CATEGORIES.map((c) => {
                    const v = initialTotals.get(c) ?? 0;
                    return (
                      <li key={c}>
                        <span className="zl-cats__name">{c}</span>
                        <span className="zl-cats__value zl-nums" data-zl-bar-value>
                          {formatBRL(v)}
                        </span>
                        <span className="zl-cats__track">
                          <span
                            className="zl-cats__fill"
                            data-zl-bar={c}
                            style={{ ['--zl-w' as string]: String(v / initialMax) }}
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* ATO 2 · Cartões: a pausa antes do pico. Uma compra se espalha pelos meses */}
        <section id="cartoes" className="zl-act zl-flow" data-sc-act="flow">
          <div className="zl-cards">
            <header className="zl-cards__head" data-sc-in>
              <p className="zl-crumb">
                Cartões <span aria-hidden="true">/</span> {INSTALLMENT.card}
              </p>
              <h2 className="zl-h2">Parcelou? Cada parcela já cai no mês certo.</h2>
              <p className="zl-lede">
                {INSTALLMENT.label}, {formatBRL(INSTALLMENT.total)} em {INSTALLMENT.count}x. O previsto dos próximos meses
                já conta com elas.
              </p>
            </header>
            <ol className="zl-parcelas" data-sc-in data-sc-stagger="45" aria-label="Parcelas por mês">
              {Array.from({ length: INSTALLMENT.count }).map((_, i) => {
                const m = INSTALLMENT.firstMonth + i;
                const year = INSTALLMENT.year + Math.floor(m / 12);
                return (
                  <li key={i}>
                    <span className="zl-nums">
                      {MONTHS_SHORT[m % 12]}/{String(year).slice(2)}
                    </span>
                    <span className="zl-parcelas__n zl-nums">
                      {i + 1}/{INSTALLMENT.count}
                    </span>
                    <span className="zl-nums zl-neg">{formatSigned(-parcela)}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* ATO 3 · PICO: a rolagem é o calendário. O realizado persegue o previsto */}
        <section id="mes" className="zl-act" data-sc-act="pin" data-sc-span="3.4">
          <div className="sc-stage zl-stage zl-stage--month">
            <header className="zl-month__head">
              <p className="zl-crumb">
                Previsto x realizado <span aria-hidden="true">/</span> {MONTH_LABEL}
              </p>
              <h2 className="zl-h2">Role a página e o mês acontece.</h2>
            </header>

            <div className="zl-month">
              <figure className="zl-panel zl-chart">
                <svg viewBox={`0 0 ${CH.w} ${CH.h}`} role="img" aria-label="Saldo previsto e realizado ao longo do mês">
                  <defs>
                    <clipPath id="zl-clip">
                      <rect id="zl-clip-rect" x="0" y="0" width={chart.x(1)} height={CH.h} />
                    </clipPath>
                  </defs>
                  {[1, 8, 15, 22, 29].map((d) => (
                    <g key={d}>
                      <line className="zl-chart__grid" x1={chart.x(d)} x2={chart.x(d)} y1={CH.t} y2={CH.h - CH.b} />
                      <text className="zl-chart__tick" x={chart.x(d)} y={CH.h - 8}>
                        {d}
                      </text>
                    </g>
                  ))}
                  <path className="zl-chart__planned" d={chart.plannedPath} />
                  <g clipPath="url(#zl-clip)">
                    <path className="zl-chart__gap" d={chart.gapPath} />
                    <path className="zl-chart__real" d={chart.realPath} />
                  </g>
                  <line className="zl-chart__marker" data-zl-marker x1={chart.x(1)} x2={chart.x(1)} y1={CH.t} y2={CH.h - CH.b} />
                  <circle className="zl-chart__dot" data-zl-dot r="5" cx={chart.x(1)} cy={chart.y(chart.real[0])} />
                </svg>
                <figcaption className="zl-legend">
                  <span className="zl-legend__planned">Previsto</span>
                  <span className="zl-legend__real">Realizado</span>
                </figcaption>
              </figure>

              <div className="zl-panel zl-readout" aria-live="off">
                <p className="zl-readout__day zl-nums" data-zl-day>
                  Dia 1
                </p>
                <dl>
                  <div>
                    <dt>Previsto</dt>
                    <dd className="zl-nums" data-zl-planned>
                      {formatBRL(chart.planned[0])}
                    </dd>
                  </div>
                  <div>
                    <dt>Realizado</dt>
                    <dd className="zl-nums" data-zl-real>
                      {formatBRL(chart.real[0])}
                    </dd>
                  </div>
                  <div className="zl-readout__diff" data-zl-diff-wrap data-sign="zero">
                    <dt>Diferença</dt>
                    <dd className="zl-nums" data-zl-diff>
                      no previsto
                    </dd>
                  </div>
                </dl>
                <ol className="zl-log" aria-label="Movimentos do mês">
                  {ENTRIES.map((e, i) => (
                    <li key={i} data-zl-log={e.day} data-planned={e.planned ? 'yes' : 'no'}>
                      <span className="zl-nums">{String(e.day).padStart(2, '0')}</span>
                      <span>
                        {e.label}
                        {!e.planned && <em> fora do previsto</em>}
                      </span>
                      <span className={`zl-nums ${e.amount < 0 ? 'zl-neg' : 'zl-pos'}`}>{formatSigned(e.amount)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* ATO 4 · Metas: trilho lateral, cada meta com a conta de quanto falta */}
        <section id="metas" className="zl-act" data-sc-act="pan" data-sc-span="2.2">
          <div className="sc-stage zl-stage zl-stage--goals">
            <div className="zl-rail" data-sc-pan="0.04">
              <div className="zl-rail__lead">
                <p className="zl-crumb">Metas</p>
                <h2 className="zl-h2">Quanto falta, e quando chega.</h2>
                <p className="zl-lede">Cada meta faz a conta sozinha, no ritmo que você guarda hoje.</p>
              </div>
              {GOALS.map((g, i) => {
                const pct = Math.min(1, g.saved / g.target);
                const left = Math.max(0, g.target - g.saved);
                const months = Math.ceil(left / g.monthly);
                return (
                  <article className="zl-panel zl-goal" key={g.name} style={{ ['--i' as string]: i + 1 }}>
                    <h3 className="zl-goal__name">{g.name}</h3>
                    <p className="zl-goal__nums zl-nums">
                      {formatBRL(g.saved)} <span>de {formatBRL(g.target)}</span>
                    </p>
                    <span className="zl-goal__track" aria-hidden="true">
                      <span className="zl-goal__fill" style={{ ['--zl-w' as string]: String(pct) }} />
                    </span>
                    <p className="zl-goal__eta">
                      Faltam <strong className="zl-nums">{formatBRL(left)}</strong>. Guardando{' '}
                      <span className="zl-nums">{formatBRL(g.monthly)}</span> por mês, chega em{' '}
                      <strong className="zl-nums">{months} meses</strong>.
                    </p>
                  </article>
                );
              })}
              <div className="zl-rail__note">
                <p>
                  Viagens, reformas e veículos têm telas próprias, com orçamento e gastos separados do dia a dia.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ATO 5 · Começar: uma entrada de verdade, depois o plano */}
        <section id="comecar" className="zl-act zl-flow zl-close" data-sc-act="flow">
          <div className="zl-close__grid">
            <form className="zl-panel zl-sim" onSubmit={(e) => e.preventDefault()} data-sc-in>
              <h2 className="zl-h2">Comece pelo seu número.</h2>
              <label className="zl-field">
                <span>Quanto entra por mês</span>
                <span className="zl-field__box">
                  <span aria-hidden="true">R$</span>
                  <input inputMode="decimal" value={income} onChange={(e) => setIncome(e.target.value)} aria-label="Renda mensal em reais" />
                </span>
              </label>
              <label className="zl-field">
                <span>Quanto quer guardar por mês</span>
                <span className="zl-field__box">
                  <span aria-hidden="true">R$</span>
                  <input inputMode="decimal" value={save} onChange={(e) => setSave(e.target.value)} aria-label="Valor a guardar por mês em reais" />
                </span>
              </label>
              <output className="zl-sim__out" aria-live="polite">
                Em 12 meses: <strong className="zl-nums">{formatBRL(yearTotal)}</strong>
                {incomeN > 0 && (
                  <span>
                    {' '}
                    guardados, {share.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do que entra.
                  </span>
                )}
              </output>
            </form>

            <div className="zl-plans" data-sc-in>
              <h2 className="zl-panel__title">Planos</h2>
              {sortedPlans.length === 0 ? (
                <p className="zl-lede">Carregando planos…</p>
              ) : (
                <ul>
                  {sortedPlans.map((p) => {
                    const perMonth = p.price / (p.durationDays / 30);
                    return (
                      <li key={p.id}>
                        <span className="zl-plans__name">{p.displayName}</span>
                        <span className="zl-plans__price zl-nums">{formatBRL(p.price)}</span>
                        <span className="zl-plans__month zl-nums">{formatBRL(perMonth)} por mês</span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="zl-plans__pay">Cartão, PIX ou boleto, pelo Mercado Pago.</p>
              <Link href="/plans" className="zl-btn zl-btn--primary zl-btn--wide">
                {CTA_LABEL}
              </Link>
            </div>
          </div>
          <footer className="zl-foot">
            <p>Finanças Zen. Os valores desta página são um exemplo, não dados de clientes.</p>
          </footer>
        </section>
      </main>
    </div>
  );
}
