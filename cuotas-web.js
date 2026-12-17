(() => {
  const now = Date.now();
  if (now < Date.parse('2026-12-16T00:00:00-03:00') ||
      now >= Date.parse('2027-01-07T00:00:00-03:00')) return;

  function placa() {
    const el = document.createElement('div');
    el.className = 'cn-cuotas';
    el.innerHTML = '<strong>Hasta 3 cuotas sin interés</strong><span>Mercado Pago · Hasta el 6/1</span><small>Tarjetas de crédito excepto Amex</small>';
    return el;
  }
  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = `
      .cn-cuotas {
        box-sizing:border-box; grid-column:1/-1; width:calc(100% - 24px);max-width:1060px;
        display:flex;flex-wrap:wrap;align-items:center;justify-content:center;
        gap:3px 16px;margin:12px auto;padding:12px 10px;text-align:center;
        background:#31452e;color:#fffaf0;border-radius:12px;
        font:500 14px/1.35 Montserrat,sans-serif;letter-spacing:normal;text-transform:none;
      }
      .cn-cuotas strong {color:#ffe1ac;font:700 clamp(16px,2vw,21px)/1.2 Montserrat,sans-serif}
      .cn-cuotas span,.cn-cuotas small {color:inherit;font:inherit}
      .cn-cuotas small {font-size:12px}
      .purchase .cn-cuotas,#cart-panel .cn-cuotas,#detail-cart .cn-cuotas {
        width:100%;padding:8px;gap:2px 10px;flex-shrink:0;font-size:12px;
      }
      #cart-panel .cn-cuotas strong,#detail-cart .cn-cuotas strong {font-size:15px}
      @media(max-width:600px){.cn-cuotas {flex-direction:column}}
    `;
    document.head.append(style);
    const price = document.querySelector('.purchase #price');
    const main = document.querySelector('main:not(#checkout-page)');
    if (price) price.after(placa());
    else if (main && !main.querySelector('.fiestas-cuotas')) {
      const header = main.querySelector(':scope > header');
      if (header) header.after(placa());
      else main.prepend(placa());
    }
    document.querySelector('#cart-panel .cart-head, #detail-cart .detail-cart-heading')?.after(placa());
    const terms = document.querySelector('#checkout-payment #send-cart')?.previousElementSibling;
    if (terms?.textContent.includes('Hasta 3 cuotas sin interés')) {
      const card = placa();
      card.lastChild.textContent = 'Excepto American Express · Naranja con Plan Z en 3 cuotas';
      terms.replaceWith(card);
    }
  }, {once:true});
})();
