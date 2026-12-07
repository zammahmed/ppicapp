const instances = new WeakMap();
let nextTooltipId = 1;

function getTooltipText(value) {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value.text === 'string') return value.text.trim();
  return '';
}

function positionTooltip(element, tooltip) {
  if (tooltip.hidden) return;
  const target = element.getBoundingClientRect();
  const bounds = tooltip.getBoundingClientRect();
  const margin = 8;
  const center = target.left + target.width / 2;
  const left = Math.min(window.innerWidth - bounds.width / 2 - margin, Math.max(bounds.width / 2 + margin, center));
  const top = target.top - margin;
  const placeBelow = top - bounds.height < margin;

  tooltip.dataset.placement = placeBelow ? 'bottom' : 'top';
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${placeBelow ? target.bottom + margin : top}px`;
}

function mountTooltip(element, value) {
  const text = getTooltipText(value);
  if (!text) return;

  const tooltip = document.createElement('span');
  tooltip.id = `app-tooltip-${nextTooltipId++}`;
  tooltip.className = 'app-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.textContent = text;
  tooltip.hidden = true;
  document.body.append(tooltip);

  const previousDescription = element.getAttribute('aria-describedby');
  const describedBy = new Set((previousDescription || '').split(/\s+/).filter(Boolean));
  describedBy.add(tooltip.id);
  element.setAttribute('aria-describedby', [...describedBy].join(' '));

  const show = () => {
    tooltip.hidden = false;
    requestAnimationFrame(() => positionTooltip(element, tooltip));
  };
  const hide = () => {
    tooltip.hidden = true;
  };
  const reposition = () => positionTooltip(element, tooltip);
  const escape = (event) => {
    if (event.key === 'Escape') hide();
  };

  element.addEventListener('mouseenter', show);
  element.addEventListener('mouseleave', hide);
  element.addEventListener('focus', show);
  element.addEventListener('blur', hide);
  element.addEventListener('keydown', escape);
  window.addEventListener('resize', reposition);
  window.addEventListener('scroll', reposition, true);

  instances.set(element, {
    tooltip,
    previousDescription,
    show,
    hide,
    reposition,
    escape,
  });
}

function unmountTooltip(element) {
  const instance = instances.get(element);
  if (!instance) return;

  element.removeEventListener('mouseenter', instance.show);
  element.removeEventListener('mouseleave', instance.hide);
  element.removeEventListener('focus', instance.show);
  element.removeEventListener('blur', instance.hide);
  element.removeEventListener('keydown', instance.escape);
  window.removeEventListener('resize', instance.reposition);
  window.removeEventListener('scroll', instance.reposition, true);
  instance.tooltip.remove();
  if (instance.previousDescription) {
    element.setAttribute('aria-describedby', instance.previousDescription);
  } else {
    element.removeAttribute('aria-describedby');
  }
  instances.delete(element);
}

export const tooltipDirective = {
  mounted(element, binding) {
    mountTooltip(element, binding.value);
  },
  updated(element, binding) {
    const text = getTooltipText(binding.value);
    const instance = instances.get(element);
    if (!text) {
      unmountTooltip(element);
      return;
    }
    if (!instance) {
      mountTooltip(element, binding.value);
      return;
    }
    instance.tooltip.textContent = text;
    instance.hide();
  },
  unmounted: unmountTooltip,
};
