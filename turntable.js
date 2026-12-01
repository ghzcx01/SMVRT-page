for (const group of document.querySelectorAll('.turntable')) {
  const panels = group.querySelectorAll('.model-wrapper');
  const buttons = group.querySelectorAll('[data-case]');
  const rotation = group.querySelector('.rotation');
  const zoom = group.querySelector('.zoom');
  const frameCount = Number(rotation.max) + 1;

  function showFrame(frame) {
    const index = (Math.round(frame) % frameCount + frameCount) % frameCount;
    rotation.value = index;
    const angle = index * 360 / frameCount;
    rotation.setAttribute('aria-valuetext', angle + ' degrees');
    for (const panel of panels) {
      const image = panel.querySelector('.spin-frame');
      image.style.backgroundPosition = (index % 8) * 100 / 7 + '% ' + Math.floor(index / 8) * 100 / 5 + '%';
      image.setAttribute('aria-label', panel.querySelector('.model-label').textContent + ', angle ' + angle + ' degrees');
    }
  }
  function setZoom() {
    zoom.setAttribute('aria-valuetext', zoom.value + '%');
    for (const panel of panels) {
      panel.querySelector('.spin-frame').style.transform = 'scale(' + Number(zoom.value) / 100 + ')';
    }
  }
  rotation.addEventListener('input', () => showFrame(Number(rotation.value)));
  zoom.addEventListener('input', setZoom);
  for (const panel of panels) {
    let drag;
    panel.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {x: event.clientX, frame: Number(rotation.value), id: event.pointerId};
      panel.setPointerCapture(event.pointerId);
    });
    panel.addEventListener('pointermove', event => {
      if (drag && drag.id === event.pointerId) {
        showFrame(drag.frame + (event.clientX - drag.x) * frameCount / panel.clientWidth);
      }
    });
    panel.addEventListener('lostpointercapture', () => { drag = null; });
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const id = button.dataset.case;
      if (group.dataset.case === id) return;
      group.dataset.case = id;
      for (const panel of panels) {
        panel.querySelector('.spin-frame').style.backgroundImage = 'url("./static/turntables/' + id + panel.dataset.suffix + '.webp")';
        if (panel.dataset.suffix === '-textured') panel.querySelector('.model-label').textContent = 'Case ' + id;
      }
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      showFrame(0);
    });
  }
  showFrame(0);
  setZoom();
}
