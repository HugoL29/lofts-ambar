/* Lofts Ámbar · interacciones (versión cinematográfica) */
(() => {
  const WHATSAPP = '522291400145';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const suave = () => (reduce.matches ? 'auto' : 'smooth');

  const anio = $('#anio');
  if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- Encabezado: se vuelve sólido al bajar ---------- */
  const cab = $('#cabecera');
  const pintarCab = () => cab.classList.toggle('solida', window.scrollY > 24);
  addEventListener('scroll', pintarCab, { passive: true });
  pintarCab();

  /* ---------- Menú en celular (popover nativo) ---------- */
  const menu = $('#menu-movil');
  const menuBoton = $('.menu-boton');
  if (menu && menuBoton && 'showPopover' in menu) {
    menu.addEventListener('toggle', (e) => {
      const abierto = e.newState === 'open';
      menuBoton.setAttribute('aria-expanded', String(abierto));
      menuBoton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
      document.documentElement.style.overflow = abierto ? 'hidden' : '';
    });
    menuBoton.setAttribute('aria-expanded', 'false');
    $$('a', menu).forEach((a) => a.addEventListener('click', () => menu.hidePopover()));
  }

  /* ---------- Aparición de imágenes ---------- */
  const revelar = $$('[data-revelar]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    revelar.forEach((el) => io.observe(el));
  } else revelar.forEach((el) => el.classList.add('visto'));

  /* ---------- Recorrido con foto fija ---------- */
  const pasos = $$('.paso');
  const fotos = $$('.recorrido__fotos img');
  const celular = window.matchMedia('(max-width: 820px)');
  let ioPasos;
  const vigilarPasos = () => {
    ioPasos?.disconnect();
    // En celular la foto fija ocupa la parte de arriba: el paso se activa más abajo, donde sí se lee.
    const margen = celular.matches ? '-68% 0px -22% 0px' : '-45% 0px -45% 0px';
    ioPasos = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        const i = Number(e.target.dataset.foto);
        pasos.forEach((p) => p.classList.toggle('activo', p === e.target));
        fotos.forEach((f, j) => f.classList.toggle('activo', j === i));
      }
    }, { rootMargin: margen });
    pasos.forEach((p) => ioPasos.observe(p));
  };
  if (pasos.length && 'IntersectionObserver' in window) {
    vigilarPasos();
    celular.addEventListener('change', vigilarPasos);
  }

  /* ---------- Paralaje suave en "Tu primer lugar propio" ---------- */
  const para = $('.para');
  const paraImg = $('.para__foto img');
  if (para && paraImg) {
    let visible = false, pendiente = false;
    const mover = () => {
      pendiente = false;
      if (reduce.matches) { paraImg.style.transform = ''; return; }
      const r = para.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height); // -0.5 … 0.5
      paraImg.style.transform = `translate3d(0, ${(p * 14).toFixed(2)}%, 0)`;
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) mover(); }).observe(para);
    addEventListener('scroll', () => { if (visible && !pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });
  }

  /* ---------- Galería ---------- */
  const pista = $('#gal-pista');
  const prev = $('[data-gal="prev"]');
  const next = $('[data-gal="next"]');
  if (pista && prev && next) {
    const items = $$('li', pista);
    $('#gal-total').textContent = items.length;
    const paso = () => items[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(pista).columnGap) || 0);
    const actual = () => Math.min(items.length - 1, Math.round(pista.scrollLeft / paso()));
    const actualizar = () => {
      const max = pista.scrollWidth - pista.clientWidth - 2;
      prev.disabled = pista.scrollLeft <= 2;
      next.disabled = pista.scrollLeft >= max;
      $('#gal-actual').textContent = next.disabled ? items.length : actual() + 1;
    };
    const mover = (dir) => pista.scrollBy({ left: dir * paso(), behavior: suave() });
    prev.addEventListener('click', () => mover(-1));
    next.addEventListener('click', () => mover(1));
    pista.addEventListener('scroll', actualizar, { passive: true });
    pista.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    });
    addEventListener('resize', actualizar);
    actualizar();
  }

  /* ---------- Elige tu loft ---------- */
  // Medidas aproximadas calculadas sobre el plano A1.01 (por confirmar).
  const LOFTS = {
    1: { donde: 'En la esquina del edificio, junto a la jardinera curva.', m2: '≈ 40 m²', precio: '$6,500' },
    2: { donde: 'Al lado del Loft 1; junto con él, de los más amplios.', m2: '≈ 40 m²', precio: '$6,500' },
    3: { donde: 'El único con balcón propio.', m2: '≈ 24 m² + balcón', precio: '$6,500' },
    4: { donde: 'Junto al área de lavado compartida.', m2: '≈ 28 m²', precio: '$6,500' },
  };
  const botones = $$('.selector button');
  const zonas = $$('.plano__loft');
  const etiquetas = $$('.plano__etiquetas text[data-n]');
  const detalle = $('.ficha__detalle');
  const preguntar = $('#ficha-preguntar');
  const elegir = (n, animar = true) => {
    const d = LOFTS[n];
    if (!d) return;
    const s = String(n);
    botones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.loft === s)));
    zonas.forEach((z) => z.classList.toggle('activo', z.dataset.loft === s));
    etiquetas.forEach((t) => t.classList.toggle('activo', t.dataset.n === s));
    $('#ficha-nombre').textContent = `Loft ${n}`;
    $('#ficha-donde').textContent = d.donde;
    $('#ficha-m2').textContent = d.m2;
    $('#ficha-precio').textContent = d.precio;
    preguntar.textContent = `Preguntar por el Loft ${n}`;
    preguntar.dataset.loft = s;
    if (animar && detalle) {
      // Estado "cambiando" sin transición y se suelta al siguiente cuadro: interrumpible con clics rápidos.
      detalle.classList.add('cambiando');
      requestAnimationFrame(() => requestAnimationFrame(() => detalle.classList.remove('cambiando')));
    }
  };
  botones.forEach((b) => b.addEventListener('click', () => elegir(b.dataset.loft)));
  zonas.forEach((z) => z.addEventListener('click', () => elegir(z.dataset.loft)));
  if (botones.length) elegir(1, false);

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#form-visita');
  const nombre = $('#f-nombre');
  const fecha = $('#f-fecha');
  const selectLoft = $('#f-loft');
  const estado = $('#form-estado');
  const hoyISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  if (fecha) fecha.min = hoyISO();

  preguntar?.addEventListener('click', () => {
    selectLoft.value = `Loft ${preguntar.dataset.loft}`;
    $('#visita').scrollIntoView({ behavior: suave(), block: 'start' });
    nombre.focus({ preventScroll: true });
  });

  const marcar = (campo, idError, malo) => { campo.setAttribute('aria-invalid', String(malo)); $(`#${idError}`).hidden = !malo; };
  const nombreMalo = () => nombre.value.trim().length < 2;
  const fechaMala = () => !fecha.value || fecha.value < fecha.min;
  nombre?.addEventListener('input', () => { if (nombre.getAttribute('aria-invalid') === 'true') marcar(nombre, 'e-nombre', nombreMalo()); });
  fecha?.addEventListener('change', () => { if (fecha.getAttribute('aria-invalid') === 'true') marcar(fecha, 'e-fecha', fechaMala()); });

  const fechaLarga = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    estado.textContent = '';
    const a = nombreMalo(), b = fechaMala();
    marcar(nombre, 'e-nombre', a);
    marcar(fecha, 'e-fecha', b);
    if (a) { nombre.focus(); return; }
    if (b) { fecha.focus(); return; }
    const datos = new FormData(form);
    const loft = datos.get('loft');
    const lineas = [
      `Hola, soy ${datos.get('nombre').trim()}.`,
      `Me interesa ${loft ? `el ${loft}` : 'cualquiera de los lofts'} de Lofts Ámbar y quiero agendar una visita.`,
      `Fecha preferida: ${fechaLarga(datos.get('fecha'))}, por la ${datos.get('horario')}.`,
    ];
    const msj = (datos.get('mensaje') || '').trim();
    if (msj) lineas.push(msj);
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lineas.join('\n'))}`;
    const ventana = window.open(url, '_blank');
    if (ventana) ventana.opener = null;
    const enlace = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: 'ábrelo aquí' });
    if (!ventana) estado.append('Tu navegador bloqueó la ventana nueva. Para enviar tu mensaje, ', enlace, '.');
    else estado.append('Listo: se abrió WhatsApp con tu mensaje. Solo falta enviarlo. Si no se abrió, ', enlace, '.');
  });

  /* ---------- Barra fija en celular ---------- */
  const barra = $('#barra-movil');
  const portada = $('#inicio');
  const visita = $('#visita');
  if (barra && portada && visita && 'IntersectionObserver' in window) {
    let fuera = false, enVisita = false;
    const pintar = () => {
      const mostrar = fuera && !enVisita;
      barra.classList.toggle('visible', mostrar);
      barra.setAttribute('aria-hidden', String(!mostrar));
      $$('a', barra).forEach((a) => { a.tabIndex = mostrar ? 0 : -1; });
    };
    new IntersectionObserver(([e]) => { fuera = !e.isIntersecting; pintar(); }).observe(portada);
    new IntersectionObserver(([e]) => { enVisita = e.isIntersecting; pintar(); }, { threshold: 0.05 }).observe(visita);
  }
})();
