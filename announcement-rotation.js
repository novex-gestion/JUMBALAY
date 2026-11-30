(() => {
  const bar = document.querySelector('[data-announcement-rotation]');
  if (!bar) return;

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
