export const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const $ = id => document.getElementById(id);

export function mk(tag, cls, text) {
  const n = document.createElement(tag);
  n.className = cls;
  if (text) n.textContent = text;
  return n;
}

export async function loadJSON(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(path + ': HTTP ' + res.status);
  try {
    return await res.json();
  } catch (err) {
    throw new Error(path + ': ' + err.message);
  }
}

export function fillTexts(data) {
  document.querySelectorAll('[data-t]').forEach(el => {
    const value = el.dataset.t.split('.').reduce((o, k) => o?.[k], data);
    if (value == null) return;
    el.textContent = value;
    if (el.hasAttribute('data-text')) el.dataset.text = value;
  });
}

export function showLoadError(err) {
  console.error(err);
  document.body.append(mk('p', 'load-error', 'No se pudieron cargar los datos: ' + err.message));
}
