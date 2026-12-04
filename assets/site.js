const nav = document.querySelector('#navegacion');
const menu = document.querySelector('.menu-toggle');
if (menu && nav) {
  const mobile = matchMedia('(max-width: 760px)');
  function setMenu(open) {
    nav.hidden = mobile.matches && !open;
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.hidden = false;
  setMenu(false);
  mobile.addEventListener('change', () => setMenu(false));
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => {
    if (mobile.matches && event.target.closest('a')) {
      const target = document.querySelector(event.target.closest('a').hash);
      setMenu(false);
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobile.matches && !nav.hidden) {
      setMenu(false);
      menu.focus();
    }
  });
}

const quote = document.querySelector('#quote');
if (quote) {
  const total = document.querySelector('#total');
  const unit = document.querySelector('#unit');
  const link = document.querySelector('#quote-link');
  const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
  const base = { tee: 78, tote: 55, hoodie: 205 };

  function updateQuote() {
    const item = quote.elements.namedItem('item');
    const { quantity, inks, placement, urgency } = quote.elements;
    if (!quantity.validity.valid) {
      total.textContent = '—';
      unit.textContent = 'Captura una cantidad entera de 12 a 1,000 piezas.';
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      return;
    }
    const count = quantity.valueAsNumber;
    const inkCount = Number(inks.value);
    const locations = placement.value === 'both' ? 2 : 1;
    const savings = Math.max(0, count - 24) * .05 + Math.max(0, count - 49) * .05 + Math.max(0, count - 99) * .06;
    const rush = urgency.value === 'rush' ? 1.2 : 1;
    const setup = 110 * inkCount * locations;
    const perPiece = base[item.value] + locations * (14 + 9 * (inkCount - 1));
    const amount = Math.round((setup + (count - savings) * perPiece) * rush * 100) / 100;
    const text = (select) => select.selectedOptions[0].textContent;
    total.textContent = money.format(amount);
    unit.textContent = `${money.format(amount / count)} por pieza · ${savings ? money.format(savings * perPiece * rush) + ' de ahorro por volumen' : 'sin descuento por volumen'}`;
    const summary = [
      'Hola, Pulpo. Quisiera solicitar una cotización de serigrafía.',
      `Prenda: ${text(item)} | Cantidad: ${count} | Tintas por ubicación: ${inkCount}`,
      `Ubicación: ${text(placement)} | Prioridad: ${urgency.value === 'rush' ? 'Urgente' : 'Normal'}`,
      `Estimado ilustrativo de la demo: ${money.format(amount)} MXN (no es una cotización del taller).`,
      '¿Me pueden confirmar disponibilidad, precio final y tiempo de entrega?'
    ].join('\n');
    link.href = `https://wa.me/522281498873?text=${encodeURIComponent(summary)}`;
    link.removeAttribute('aria-disabled');
  }

  quote.addEventListener('input', updateQuote);
  quote.addEventListener('submit', (event) => event.preventDefault());
  window.addEventListener('pageshow', updateQuote);
  updateQuote();
}

const fileInput = document.querySelector('#art-file');
if (fileInput) {
  const preview = document.querySelector('#art-preview');
  const canvas = document.querySelector('#mock-canvas');
  const color = document.querySelector('#art-color');
  const position = document.querySelector('#art-position');
  const shirt = document.querySelector('#mock-shirt');
  const neck = document.querySelector('#mock-neck');
  const caption = document.querySelector('#mock-caption');
  const status = document.querySelector('#art-status');
  const sample = preview.getAttribute('src');
  const allowed = ['image/png', 'image/jpeg', 'image/webp'];
  const colors = { '#24211e': 'negra', '#f1e7d5': 'cruda', '#566482': 'azul' };
  let currentUrl = null;
  let change = 0;

  function setImage(url) {
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = url;
    preview.src = url || sample;
    preview.alt = url ? 'Tu diseño sobre la playera' : 'Ilustración de pulpo de muestra';
  }

  function resetImage(message) {
    change++;
    fileInput.value = '';
    setImage(null);
    status.textContent = message;
  }

  function redraw() {
    canvas.dataset.position = position.value;
    shirt.setAttribute('fill', color.value);
    neck.setAttribute('d', position.value === 'back' ? 'M149 42q31 29 62 0' : 'M149 42q6 34 31 34t31-34');
    caption.textContent = `Playera ${colors[color.value]} · ${position.selectedOptions[0].textContent.toLowerCase()}`;
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) {
      resetImage('Mostrando la ilustración de muestra.');
      return;
    }
    if (!allowed.includes(file.type) || file.size > 5_000_000) {
      resetImage('Elige un PNG, JPG o WebP de hasta 5 MB.');
      return;
    }
    const requestId = ++change;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
      if (requestId !== change) {
        URL.revokeObjectURL(url);
        return;
      }
      setImage(url);
      status.textContent = 'Tu imagen está en la vista previa; no se subió a ningún servidor.';
    } catch {
      URL.revokeObjectURL(url);
      if (requestId === change) resetImage('No se pudo leer la imagen. Prueba con otro archivo.');
    }
  });
  color.addEventListener('change', redraw);
  position.addEventListener('change', redraw);
  document.querySelector('#reset-art').addEventListener('click', () => resetImage('Mostrando la ilustración de muestra.'));
  redraw();
}

const tracker = document.querySelector('#tracker');
if (tracker) {
  const orders = new Map([['PULPO-001', 'En impresión'], ['PULPO-002', 'Listo para recolección']]);
  const status = document.querySelector('#track-status');
  tracker.addEventListener('submit', (event) => {
    event.preventDefault();
    const folio = tracker.elements.folio.value.trim().toUpperCase();
    const state = orders.get(folio);
    status.textContent = state ? `${folio}: ${state} (simulación).` : 'No encontramos ese folio de muestra. Prueba PULPO-001 o PULPO-002.';
  });
}
