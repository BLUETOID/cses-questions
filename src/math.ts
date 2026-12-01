import katex from 'katex';

/**
 * Renders every <span class="math ..."> inside container using bundled KaTeX,
 * matching CSES's exact rendering options.
 */
export function renderMathInContainer(container: HTMLElement): void {
  const mathElements = container.getElementsByClassName('math');
  const macros: Record<string, string> = {};
  for (let i = 0; i < mathElements.length; i++) {
    const el = mathElements[i] as HTMLElement;
    const tex = el.textContent ?? '';
    katex.render(tex, el, {
      displayMode: el.classList.contains('math-display'),
      throwOnError: false,
      globalGroup: true,
      macros,
    });
  }
}
