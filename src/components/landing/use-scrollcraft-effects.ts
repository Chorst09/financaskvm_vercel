'use client';

// Efeitos de rolagem do Scrollcraft (.claude/skills/scroll-craft) aplicados
// sobre a landing existente. O motor (public/scrollcraft/scrollcraft.js) só lê
// atributos data-sc-* já presentes no HTML: não cria nem remove conteúdo.
// O CSS do motor NÃO é carregado (ele mexe em html/body); os estilos mínimos
// dos efeitos ficam em scrollcraft-effects.css, sob a classe .sc-fx-on.

import { useEffect, type DependencyList, type RefObject } from 'react';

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
        api = engine.mount(root);
      })
      .catch(() => {
        root.classList.remove('sc-fx-on');
      });

    return () => {
      cancelled = true;
      api?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
