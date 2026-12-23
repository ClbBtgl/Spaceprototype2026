if (location.protocol === 'file:') {
  document.addEventListener('DOMContentLoaded', () => {
    const p = document.createElement('p');
    p.className = 'load-error';
    p.textContent = 'Esta página necesita un servidor para cargar sus datos. Ábrela con Live Server o desde tu hosting.';
    document.body.append(p);
  });
}
