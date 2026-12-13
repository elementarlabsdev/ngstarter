/** Mirrors NgStarter tokens into a detached overlay and follows ancestor theme changes. */
export function bindNgsOverlayTheme(source: HTMLElement, target: HTMLElement): () => void {
  const view = source.ownerDocument.defaultView;
  if (!view || target.contains(source)) return () => {};
  // Both nodes already inherit the common scope. Copy only local differences,
  // leaving overlay-container overrides (such as panel gap) intact.
  let common: HTMLElement | null = source.parentElement;
  while (common && !common.contains(target)) common = common.parentElement;
  const previous = new Map<string, string>();
  const apply = () => {
    const styles = view.getComputedStyle(source);
    const inherited = common && view.getComputedStyle(common);
    const current = new Set<string>();
    for (let index = 0; index < styles.length; index++) {
      const name = styles.item(index);
      if (!name.startsWith('--ngs-')) continue;
      const value = styles.getPropertyValue(name);
      if (inherited?.getPropertyValue(name) === value) continue;
      current.add(name);
      if (!previous.has(name)) previous.set(name, target.style.getPropertyValue(name));
      target.style.setProperty(name, value);
    }
    for (const [name, value] of previous) if (!current.has(name)) {
      if (value) target.style.setProperty(name, value); else target.style.removeProperty(name);
    }
  };
  apply();
  const observer = new MutationObserver(apply);
  for (let ancestor: HTMLElement | null = source; ancestor; ancestor = ancestor.parentElement) {
    observer.observe(ancestor, { attributes: true, attributeFilter: ['style', 'class', 'data-ngs-theme', 'data-ngs-color-scheme', 'data-ngs-density', 'data-ngs-radius'] });
  }
  const media = view.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', apply);
  return () => {
    observer.disconnect(); media.removeEventListener('change', apply);
    for (const [name, value] of previous) {
      if (value) target.style.setProperty(name, value); else target.style.removeProperty(name);
    }
  };
}
