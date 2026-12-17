// Contagem animada de números já renderizados (ex.: "R$ 1.234,56", "+32%", "99.9%").
// Só altera `nodeValue` de nós de texto existentes, nunca cria nem remove nós,
// para não atrapalhar o React. No fim, o texto volta a ser exatamente o original.
// Se o React trocar o texto no meio da animação, a animação para e o texto novo fica.

const NUM_RE = /\d[\d.,]*/;

export type NumberPattern = {
  value: number;
  decimals: number;
  decSep: string;
  thouSep: string;
};

/** Lê o primeiro número de um texto e descobre o formato (pt-BR ou en). */
export function parseNumberPattern(text: string): (NumberPattern & { index: number; raw: string }) | null {
  const m = NUM_RE.exec(text);
  if (!m) return null;
  const raw = m[0].replace(/[.,]+$/, '');
  if (!raw) return null;
  const lastSep = Math.max(raw.lastIndexOf('.'), raw.lastIndexOf(','));
  let decSep = ',';
  let thouSep = '.';
  let decimals = 0;
  if (lastSep !== -1) {
    const sep = raw[lastSep];
    const tail = raw.length - lastSep - 1;
    const other = sep === '.' ? ',' : '.';
    // separador seguido de exatamente 3 dígitos, sem o outro separador depois, é milhar
    if (tail === 3 && !raw.includes(other)) {
      thouSep = sep;
      decSep = other;
    } else {
      decSep = sep;
      thouSep = other;
      decimals = tail;
    }
  }
  const intPart = (decimals ? raw.slice(0, lastSep) : raw).split(thouSep).join('').split(decSep).join('');
  const decPart = decimals ? raw.slice(lastSep + 1) : '';
  const value = parseFloat(decPart ? `${intPart}.${decPart}` : intPart);
  if (!Number.isFinite(value)) return null;
  return { value, decimals, decSep, thouSep, index: m.index, raw };
}

export function formatLike(n: number, p: Pick<NumberPattern, 'decimals' | 'decSep' | 'thouSep'>, groupThousands: boolean): string {
  const fixed = Math.abs(n).toFixed(p.decimals);
  const [i, d] = fixed.split('.');
  const int = groupThousands ? i.replace(/\B(?=(\d{3})+(?!\d))/g, p.thouSep) : i;
  return (n < 0 ? '-' : '') + (d ? `${int}${p.decSep}${d}` : int);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function textNodesWithNumbers(el: Element): Text[] {
  const out: Text[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n = walker.nextNode();
  while (n) {
    if (NUM_RE.test(n.nodeValue || '')) out.push(n as Text);
    n = walker.nextNode();
  }
  return out;
}

/**
 * Anima os números dentro de `el` de `from` (padrão 0) até o valor já escrito.
 * Retorna uma função que cancela e restaura o texto final.
 */
export function countUpElement(el: Element, opts: { duration?: number; from?: number } = {}): () => void {
  if (prefersReducedMotion()) return () => {};
  const duration = opts.duration ?? 900;
  const jobs = textNodesWithNumbers(el)
    .map((node) => {
      const original = node.nodeValue || '';
      const p = parseNumberPattern(original);
      if (!p) return null;
      return {
        node,
        original,
        p,
        grouped: p.raw.includes(p.thouSep),
        before: original.slice(0, p.index),
        after: original.slice(p.index + p.raw.length),
        last: original,
      };
    })
    .filter(Boolean) as Array<{
      node: Text; original: string; p: ReturnType<typeof parseNumberPattern> & object;
      grouped: boolean; before: string; after: string; last: string;
    }>;
  if (!jobs.length) return () => {};

  let raf = 0;
  let t0 = 0;
  let done = false;
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    for (const j of jobs) if (j.node.nodeValue === j.last) j.node.nodeValue = j.original;
  };
  const frame = (now: number) => {
    if (!t0) t0 = now;
    const t = Math.min((now - t0) / duration, 1);
    for (const j of jobs) {
      if (j.node.nodeValue !== j.last) continue; // o React mudou o texto: não mexe mais
      const start = opts.from ?? 0;
      const v = start + (j.p.value - start) * ease(t);
      const next = t >= 1 ? j.original : j.before + formatLike(v, j.p, j.grouped) + j.after;
      j.node.nodeValue = next;
      j.last = next;
    }
    if (t < 1) raf = requestAnimationFrame(frame);
    else done = true;
  };
  raf = requestAnimationFrame(frame);
  return finish;
}
