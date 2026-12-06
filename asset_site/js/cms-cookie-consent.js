/* EA_COOKIE_CONSENT_V1 - no third-party scripts are loaded by this module. */
(() => {
  'use strict';

  const key = 'expertsacademy:cookie-consent:v1';
  const version = 1;
  const maxAge = 180 * 24 * 60 * 60 * 1000;
  const roots = [...document.querySelectorAll('[data-cms-cookie-consent]')];
  if (!roots.length) return;

  // In Component Studio, always show the sample and never persist a test click.
  const isComponentPreview = /\/studio_component_preview\.php$/.test(location.pathname);
  let memory = null;

  const safeParse = (raw) => {
    try {
      const val = JSON.parse(raw);
      if (val && val.version === version && typeof val.analytics === 'boolean' &&
          Number.isFinite(val.savedAt) && val.savedAt > 0 &&
          Date.now() >= val.savedAt && Date.now() - val.savedAt <= maxAge) {
        return {necessary: true, analytics: val.analytics, version, savedAt: val.savedAt};
      }
    } catch (_) { /* Missing or obsolete consent. */ }
    return null;
  };

  const load = () => {
    if (isComponentPreview) return null;
    try { return safeParse(localStorage.getItem(key)) || memory; }
    catch (_) { return memory; }
  };

  const save = (analytics) => {
    const choice = {necessary: true, analytics: analytics === true, version, savedAt: Date.now()};
    memory = choice;
    if (!isComponentPreview) {
      try { localStorage.setItem(key, JSON.stringify(choice)); } catch (_) { /* Ephemeral choice */ }
    }
    return choice;
  };

  let choice = load();
  const show = () => {
    for (const root of roots) {
      const banner = root.querySelector('[data-cms-cookie-banner]');
      const reopen = root.querySelector('[data-cms-cookie-action="reopen"]');
      const saved = Boolean(choice) && !isComponentPreview;
      root.setAttribute('data-cms-consent-state', saved ? 'saved' : 'new');
      if (banner) banner.hidden = saved;
      if (reopen) reopen.hidden = !saved;
      const analytics = root.querySelector('[data-cms-cookie-analytics]');
      if (analytics) analytics.checked = Boolean(choice && choice.analytics);
    }
  };

  const announce = () => {
    const data = choice ? {...choice} : {necessary: true, analytics: false, version, savedAt: null};
    window.dispatchEvent(new CustomEvent('cms:consent-change', {detail: data}));
  };

  window.ExpertsAcademyCookieConsent = Object.freeze({
    get: () => choice ? {...choice} : {necessary: true, analytics: false, version, savedAt: null},
    open: () => {
      choice = null;
      show();
      const settings = roots[0].querySelector('[data-cms-cookie-action="settings"]');
      if (settings) settings.focus();
    },
  });

  const showPreferences = (root, open) => {
    const panel = root.querySelector('[data-cms-cookie-preferences]');
    const trigger = root.querySelector('[data-cms-cookie-action="settings"]');
    if (panel) panel.hidden = !open;
    if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  for (const root of roots) {
    root.addEventListener('click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('[data-cms-cookie-action]') : null;
      if (!button || !root.contains(button)) return;
      const action = button.getAttribute('data-cms-cookie-action');
      if (action === 'settings') {
        const panel = root.querySelector('[data-cms-cookie-preferences]');
        showPreferences(root, Boolean(panel && panel.hidden));
        return;
      }
      if (action === 'reopen') {
        choice = null;
        show();
        showPreferences(root, true);
        root.querySelector('[data-cms-cookie-analytics]')?.focus();
        return;
      }
      if (!['accept', 'reject', 'save'].includes(action)) return;
      const enabled = action === 'accept' || (action === 'save' &&
        root.querySelector('[data-cms-cookie-analytics]')?.checked === true);
      if (!isComponentPreview) {
        choice = save(enabled);
        show();
        announce();
      } else {
        const analytics = root.querySelector('[data-cms-cookie-analytics]');
        if (analytics) analytics.checked = enabled;
        showPreferences(root, false);
      }
    });
    root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') showPreferences(root, false);
    });
  }
  show();
  announce();
})();
