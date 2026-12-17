'use client';

// Efeitos de rolagem do Scrollcraft (.claude/skills/scroll-craft) aplicados
// sobre a landing existente. O motor (public/scrollcraft/scrollcraft.js) só lê
// atributos data-sc-* já presentes no HTML: não cria nem remove conteúdo.
// O CSS do motor NÃO é carregado (ele mexe em html/body); os estilos mínimos
// dos efeitos ficam em scrollcraft-effects.css, sob a classe .sc-fx-on.

import { useEffect, type DependencyList, type RefObject } from 'react';
import { countUpElement } from '@/lib/count-up';

type ScrollCraftApi = { destroy: () => void };
type ScrollCraftGlobal = { mount: (root: Element) => ScrollCraftApi; reduce: boolean };

const ENGINE_JS = '/scrollcraft/scrollcraft.js';

function loadEngine(): Promise<ScrollCraftGlobal> {
  const w = window as unknown as { ScrollCraft?: ScrollCraftGlobal };
  if (w.ScrollCraft) return Promise.resolve(w.ScrollCraft);
  return new Promise((resolve, reject) => {
    let s = document.querySelector<HTMLScriptElement>(`script[src="${ENGINE_JS}"]`);
    if (!s) {
      s = document.createElement('script');
      s.src = ENGINE_JS;
      s.async = true;
      document.body.appendChild(s);
    }
    s.addEventListener('load', () => (w.ScrollCraft ? resolve(w.ScrollCraft) : reject(new Error('no engine'))), { once: true });
    s.addEventListener('error', () => reject(new Error('engine failed to load')), { once: true });
  });
}

/**
 * Monta o motor no elemento raiz. Remonta quando `deps` mudam (por exemplo,
 * quando os planos terminam de carregar), para que blocos que entraram depois
 * também sejam observados. Se o motor não carregar, nada fica escondido.
 */
export function useScrollcraftEffects(rootRef: RefObject<HTMLElement | null>, deps: DependencyList) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let api: ScrollCraftApi | null = null;
    let cancelled = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    loadEngine()
      .then((engine) => {
        if (cancelled) return;
        if (!reduce) root.classList.add('sc-fx-on');
        // Com movimento reduzido, o trilho horizontal vira uma seção comum.
        if (reduce) root.querySelectorAll('[data-sc-act="pan"]').forEach((el) => el.setAttribute('data-sc-act', 'flow'));
        api = engine.mount(root);
      })
      .catch(() => {
        root.classList.remove('sc-fx-on');
      });

    // Números que "sobem" quando entram na tela (uma vez por elemento).
    const stops: Array<() => void> = [];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          if ((e.target as HTMLElement).dataset.fxCounted) continue;
          (e.target as HTMLElement).dataset.fxCounted = '1';
          stops.push(countUpElement(e.target, { duration: 1100 }));
        }
      },
      { threshold: 0.6 },
    );
    root.querySelectorAll('[data-fx-count]').forEach((el) => io.observe(el));

    // Trilho horizontal: ao navegar pelo teclado, rola a página até o card
    // focado, porque o trilho se move pela rolagem vertical.
    const onFocus = (ev: FocusEvent) => {
      if (!root.classList.contains('sc-fx-on')) return;
      const target = ev.target as HTMLElement | null;
      const item = target?.closest?.('[data-sc-pan] > *');
      const act = item?.closest('[data-sc-act="pan"]') as HTMLElement | null;
      if (!item || !act) return;
      const items = Array.from(item.parentElement!.children);
      const frac = items.length > 1 ? items.indexOf(item) / (items.length - 1) : 0;
      const top = act.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(act.offsetHeight - window.innerHeight, 0);
      window.scrollTo({ top: top + frac * travel, behavior: 'instant' as ScrollBehavior });
    };
    root.addEventListener('focusin', onFocus);

    // Progresso do topo da página (hero), de 0 a 1 na primeira tela.
    let heroFrame = 0;
    const onScroll = () => {
      if (heroFrame) return;
      heroFrame = requestAnimationFrame(() => {
        heroFrame = 0;
        const t = Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
        root.style.setProperty('--fx-hero', t.toFixed(4));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelled = true;
      api?.destroy();
      io.disconnect();
      stops.forEach((stop) => stop());
      root.removeEventListener('focusin', onFocus);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(heroFrame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
