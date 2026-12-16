(() => {
  const bar = document.querySelector('[data-announcement-rotation]');
  if (!bar) return;

  const now = Date.now();
  if (now >= Date.parse('2026-12-16T00:00:00-03:00') && now < Date.parse('2027-01-07T00:00:00-03:00')) {
    const promo = document.createElement('div');
    promo.className = 'announcement-message';
    promo.textContent = 'Hasta 3 cuotas sin interés · Mercado Pago · Excepto Amex · Hasta el 6/1';
    bar.querySelector('.announcement-message')?.before(promo);
    document.addEventListener('DOMContentLoaded', () => {
      const headline = document.querySelector('.fiestas-copy h1');
      if (headline) {
        const badge = document.createElement('div');
        badge.className = 'fiestas-cuotas';
        badge.innerHTML = '<strong>Hasta 3 cuotas sin interés</strong><small>Mercado Pago · Hasta el 6/1<br>Tarjetas de crédito excepto Amex</small>';
        headline.after(badge);
      }
      const payment = document.querySelector('#checkout-payment #send-cart');
      if (payment) {
        const terms = document.createElement('p');
        terms.textContent = 'Hasta 3 cuotas sin interés con Mercado Pago hasta el 6/1 inclusive. Tarjetas de crédito excepto American Express. Con Naranja, Plan Z en 3 cuotas.';
        terms.style.cssText = 'font-size:14px;line-height:1.45;grid-column:1/-1;margin:8px 0';
        payment.before(terms);
      }
    }, {once:true});
  }

  const messages = [...bar.querySelectorAll('.announcement-message')];
  const control = bar.querySelector('.announcement-next');
  if (!control || messages.length < 2) return;

  const style = document.createElement('style');
  style.textContent = `
    [data-announcement-rotation] .announcement-window {
      width: 100%; overflow: hidden; container-type: inline-size;
    }
    [data-announcement-rotation] .announcement-track {
      width: max-content; display: flex;
      animation: cn-announcement-scroll 30s linear infinite;
    }
    [data-announcement-rotation] .announcement-group {
      display: flex; align-items: center; justify-content: space-around;
      min-width: 100cqw; flex: none;
    }
    [data-announcement-rotation] .announcement-message {
      flex: none; white-space: nowrap; padding-inline: 1.5rem;
    }
    [data-announcement-rotation].is-paused .announcement-track,
    [data-announcement-rotation] .announcement-window:focus-within .announcement-track {
      animation-play-state: paused;
    }
    @keyframes cn-announcement-scroll { to { transform: translateX(-50%); } }
    @media (prefers-reduced-motion: reduce) {
      [data-announcement-rotation] .announcement-track { animation: none; width: 100%; }
      [data-announcement-rotation] .announcement-group { flex-wrap: wrap; gap: .3rem; }
      [data-announcement-rotation] .announcement-message { white-space: normal; padding: 0; }
      [data-announcement-rotation] .announcement-group[aria-hidden],
      [data-announcement-rotation] .announcement-next { display: none; }
    }
  `;
  bar.before(style);

  const viewport = document.createElement('div');
  viewport.className = 'announcement-window';
  const track = document.createElement('div');
  track.className = 'announcement-track';
  const group = document.createElement('div');
  group.className = 'announcement-group';

  for (const message of messages) {
    message.hidden = false;
    group.append(message);
  }
  const copy = group.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  for (const link of copy.querySelectorAll('a')) link.tabIndex = -1;

  track.append(group, copy);
  viewport.append(track);
  bar.prepend(viewport);

  control.hidden = false;
  function updateControl(paused) {
    control.textContent = paused ? '▶' : '⏸';
    control.setAttribute('aria-label', paused ? 'Reanudar avisos' : 'Pausar avisos');
  }
  updateControl(false);
  control.addEventListener('click', () => updateControl(bar.classList.toggle('is-paused')));
})();
