(function () {
  'use strict';

  var ROOT_ID = 'vuca-chamados-root';
  var STORAGE_THEME = 'vcTheme';
  var STORAGE_OPEN = 'vcOpen';
  var STORAGE_VIEW = 'vcView';
  var STORAGE_UNITS = 'vcUnitsDb';
  var VIEWS = ['tickets', 'instances', 'unit', 'fiscal', 'settings'];
  var DEFAULT_SYSTEM_URL = 'https://{instancia}.vucasolution.com.br/';
  var PICKER_LIMIT = 40;
  var FISCAL_CACHE_TTL_MS = 30 * 60 * 1000;
  var THEMES = ['light', 'dark'];
  var ADM_UNITS_URL = 'https://vucaadm.vucasolution.com.br/pg_contas_unidades.php';
  var UNIT_INFO_TTL_MS = 10 * 60 * 1000;
  var CACHE_TTL_MS = 60 * 1000;
  var CRM_HOME = 'https://crm.vucasolution.com.br/';
  var CRM_LIST_URL = 'https://crm.vucasolution.com.br/pg_chamados.php';

  if (document.getElementById(ROOT_ID)) return;

  var parser = window.VucaChamadosParser;
  if (!parser) return;

  var ICONS = {
    ticket:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>',
    refresh:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    calendar:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>',
    tag:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>',
    inbox:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
    lock:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    alert:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    building:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M4 21V3h11v18"/><path d="M15 9h5v12"/><path d="M2 21h20"/><path d="M8 7h3"/><path d="M8 11h3"/><path d="M8 15h3"/></svg>',
    settings:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
    upload:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M3 15v6h18v-6"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    store:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9 4.5 4h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/></svg>',
    info:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    receipt:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2v20l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V2l-3 2-2.5-2L12 4 9.5 2 7 4z"/><path d="M8 9h8"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    x:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    chevron:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    file:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M14 2H5v20h14V7z"/><path d="M14 2v5h5"/><path d="M9 13h6"/><path d="M9 17h6"/></svg>'
  };

  var THEME_LABELS = { light: 'Claro', dark: 'Escuro' };

  function themeOption(value) {
    return (
      '<label class="vc-segment">' +
      '<input type="radio" name="vc-theme" value="' + value + '" data-ref="theme-' + value + '" />' +
      '<span>' + THEME_LABELS[value] + '</span>' +
      '</label>'
    );
  }

  function railTab(view, icon, label) {
    return (
      '<button class="vc-rail-btn" id="vc-tab-' + view + '" data-view="' + view + '" type="button" role="tab" ' +
      'aria-controls="vc-view-' + view + '" aria-selected="false" tabindex="-1" aria-label="' + label + '" title="' + label + '">' +
      ICONS[icon] +
      '</button>'
    );
  }

  function viewHead(label, forId) {
    return '<label class="vc-field-label" for="' + forId + '">' + label + '</label>';
  }

  function pickerField(name, label, placeholder) {
    return (
      '<div class="vc-head">' +
      viewHead(label, 'vc-' + name + '-input') +
      '  <div class="vc-picker" data-picker="' + name + '">' +
      '    <input id="vc-' + name + '-input" class="vc-input vc-picker-input" type="search" autocomplete="off" spellcheck="false" ' +
      'role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="vc-' + name + '-options" placeholder="' + placeholder + '" />' +
      '    <span class="vc-picker-chevron" aria-hidden="true">' + ICONS.chevron + '</span>' +
      '    <ul class="vc-picker-list" id="vc-' + name + '-options" role="listbox" hidden></ul>' +
      '  </div>' +
      '  <p class="vc-meta" data-ref="' + name + 'PickMeta" role="status" aria-live="polite"></p>' +
      '</div>'
    );
  }

  var TEMPLATE =
    '<div class="vc-panel" role="complementary" aria-label="Vuca Chamados">' +
    '  <nav class="vc-rail" aria-label="Seções">' +
    '    <button class="vc-rail-btn vc-rail-close" data-action="close" type="button" aria-label="Recolher painel" title="Recolher painel">' + ICONS.close + '</button>' +
    '    <div class="vc-rail-tabs" role="tablist" aria-orientation="vertical">' +
    railTab('tickets', 'ticket', 'Chamados') +
    railTab('instances', 'store', 'Instâncias') +
    railTab('unit', 'info', 'Unidade') +
    railTab('fiscal', 'receipt', 'Fiscal') +
    '      <span class="vc-rail-spacer" aria-hidden="true"></span>' +
    railTab('settings', 'settings', 'Configurações') +
    '    </div>' +
    '  </nav>' +
    '  <div class="vc-views">' +
    /* Chamados */
    '  <section class="vc-view" id="vc-view-tickets" data-view-panel="tickets" role="tabpanel" aria-labelledby="vc-tab-tickets">' +
    '    <div class="vc-head">' +
    viewHead('Instância', 'vc-instance') +
    '      <div class="vc-input-row">' +
    '        <input id="vc-instance" data-ref="instance" class="vc-input" type="text" autocomplete="off" spellcheck="false" placeholder="Ex.: universopark" />' +
    '        <button class="vc-icon-btn" data-action="search" type="button" aria-label="Buscar chamados" title="Buscar chamados">' +
    '          <span class="vc-search-icon" aria-hidden="true">' + ICONS.search + '</span>' +
    '        </button>' +
    '      </div>' +
    '      <p class="vc-contact-line" data-ref="contactHint"></p>' +
    '      <p class="vc-meta" data-ref="meta" role="status" aria-live="polite"></p>' +
    '    </div>' +
    '    <div class="vc-list" data-ref="list" aria-live="polite"></div>' +
    '  </section>' +
    /* Instâncias */
    '  <section class="vc-view" id="vc-view-instances" data-view-panel="instances" role="tabpanel" aria-labelledby="vc-tab-instances" hidden>' +
    '    <div class="vc-head" data-ref="unitSearchBar" hidden>' +
    viewHead('Unidade', 'vc-unit-search') +
    '      <input id="vc-unit-search" data-ref="unitSearch" class="vc-input" type="search" autocomplete="off" spellcheck="false" placeholder="Nome da unidade ou instância" />' +
    '      <p class="vc-meta" data-ref="unitMeta" role="status" aria-live="polite"></p>' +
    '    </div>' +
    '    <div class="vc-list" data-ref="instancesBody"></div>' +
    '  </section>' +
    /* Unidade */
    '  <section class="vc-view" id="vc-view-unit" data-view-panel="unit" role="tabpanel" aria-labelledby="vc-tab-unit" hidden>' +
    pickerField('unit', 'Unidade', 'Buscar unidade') +
    '    <div class="vc-list" data-ref="unitBody"></div>' +
    '  </section>' +
    /* Fiscal */
    '  <section class="vc-view" id="vc-view-fiscal" data-view-panel="fiscal" role="tabpanel" aria-labelledby="vc-tab-fiscal" hidden>' +
    pickerField('fiscal', 'CNPJ', 'Unidade ou CNPJ') +
    '    <div class="vc-list" data-ref="fiscalBody"></div>' +
    '  </section>' +
    /* Configurações */
    '  <section class="vc-view" id="vc-view-settings" data-view-panel="settings" role="tabpanel" aria-labelledby="vc-tab-settings" hidden>' +
    '    <div class="vc-view-head"><h2 class="vc-view-title">Configurações</h2></div>' +
    '    <div class="vc-scroll">' +
    '      <fieldset class="vc-group">' +
    '        <legend class="vc-group-title">Tema</legend>' +
    '        <div class="vc-segments">' + themeOption('light') + themeOption('dark') + '</div>' +
    '      </fieldset>' +
    '      <div class="vc-group">' +
    '        <h3 class="vc-group-title" id="vc-units-title">Base de unidades</h3>' +
    '        <p class="vc-group-text">Lista de unidades buscada do VucaADM (é preciso estar logado nele). Fica salva só neste navegador e alimenta as abas Instâncias, Unidade e Fiscal.</p>' +
    '        <div class="vc-db" data-ref="dbCard"></div>' +
    '        <div class="vc-db-actions">' +
    '          <button class="vc-btn vc-btn--primary" data-ref="unitsFetch" type="button">' + ICONS.refresh + '<span data-ref="unitsFetchLabel">Buscar unidades</span></button>' +
    '          <a class="vc-btn" data-ref="unitsLogin" href="' + ADM_UNITS_URL + '" target="_blank" rel="noopener noreferrer" hidden>Abrir VucaADM</a>' +
    '          <button class="vc-btn" data-action="clear-units" data-ref="unitsClear" type="button" hidden>Remover base</button>' +
    '        </div>' +
    '        <p class="vc-field-error" data-ref="unitsError" role="alert"></p>' +
    '      </div>' +
    '    </div>' +
    '  </section>' +
    '  </div>' +
    '  <div class="vc-toast" data-ref="toast" role="status" aria-live="polite"></div>' +
    '</div>' +
    '<button class="vc-tab" data-action="open" type="button" aria-label="Abrir chamados" title="Abrir chamados">' +
    '  <span class="vc-tab-icon" aria-hidden="true">' + ICONS.ticket + '</span>' +
    '  <span class="vc-tab-label">Chamados</span>' +
    '</button>';

  var host = document.createElement('div');
  host.id = ROOT_ID;
  host.style.cssText = 'position:fixed;inset:0;width:0;height:0;z-index:2147483647;';
  host.style.display = isChatRoute() ? '' : 'none';
  document.documentElement.appendChild(host);

  var shadow = host.attachShadow({ mode: 'open' });
  var styleLink = document.createElement('link');
  styleLink.rel = 'stylesheet';
  styleLink.href = chrome.runtime.getURL('sidebar.css');
  shadow.appendChild(styleLink);

  var app = document.createElement('div');
  app.className = 'vc-app';
  app.dataset.theme = 'light';
  app.innerHTML = TEMPLATE;
  app.style.visibility = 'hidden';
  shadow.appendChild(app);

  var stylesReady = false;
  function revealApp() {
    if (stylesReady) return;
    stylesReady = true;
    app.style.visibility = '';
  }
  styleLink.addEventListener('load', revealApp);
  styleLink.addEventListener('error', revealApp);
  window.setTimeout(revealApp, 1000);

  var refs = {
    panel: app.querySelector('.vc-panel'),
    tab: app.querySelector('.vc-tab'),
    contactHint: app.querySelector('[data-ref="contactHint"]'),
    instance: app.querySelector('[data-ref="instance"]'),
    searchBtn: app.querySelector('[data-action="search"]'),
    meta: app.querySelector('[data-ref="meta"]'),
    list: app.querySelector('[data-ref="list"]'),
    closeBtn: app.querySelector('[data-action="close"]'),
    openBtn: app.querySelector('[data-action="open"]'),
    railTabs: Array.prototype.slice.call(app.querySelectorAll('.vc-rail-btn[data-view]')),
    viewPanels: Array.prototype.slice.call(app.querySelectorAll('[data-view-panel]')),
    themeInputs: Array.prototype.slice.call(app.querySelectorAll('input[name="vc-theme"]')),
    instancesBody: app.querySelector('[data-ref="instancesBody"]'),
    unitSearchBar: app.querySelector('[data-ref="unitSearchBar"]'),
    unitSearch: app.querySelector('[data-ref="unitSearch"]'),
    unitMeta: app.querySelector('[data-ref="unitMeta"]'),
    dbCard: app.querySelector('[data-ref="dbCard"]'),
    unitsFetch: app.querySelector('[data-ref="unitsFetch"]'),
    unitsFetchLabel: app.querySelector('[data-ref="unitsFetchLabel"]'),
    unitsLogin: app.querySelector('[data-ref="unitsLogin"]'),
    unitsClear: app.querySelector('[data-ref="unitsClear"]'),
    unitsError: app.querySelector('[data-ref="unitsError"]'),
    unitBody: app.querySelector('[data-ref="unitBody"]'),
    unitPickMeta: app.querySelector('[data-ref="unitPickMeta"]'),
    fiscalBody: app.querySelector('[data-ref="fiscalBody"]'),
    fiscalPickMeta: app.querySelector('[data-ref="fiscalPickMeta"]'),
    toast: app.querySelector('[data-ref="toast"]')
  };

  var state = {
    open: true,
    theme: 'light',
    themePref: 'light',
    view: 'tickets',
    units: null,
    unitsIndex: null,
    unitsBusy: false,
    unitInfoCache: new Map(),
    unitInfoSeq: 0,
    contactName: '',
    detectedName: '',
    instance: '',
    instanceDirty: false,
    loading: false,
    activeRequestInstance: '',
    requestSeq: 0,
    lastUpdated: null,
    loadedInstance: '',
    lastAutoInstance: '',
    emptyHits: 0,
    routeActive: false,
    cache: new Map(),
    selectedUnit: null,
    fiscalUnit: null,
    fiscalCnpj: '',
    fiscalSeq: 0,
    fiscalCache: new Map()
  };

  function clean(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  function isChatRoute() {
    return /^\/chat(?:\/|$)/.test(window.location.pathname);
  }

  function formatTime(date) {
    try {
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
  }

  function formatCount(count) {
    return count === 1 ? '1 chamado' : count + ' chamados';
  }

  function statusTone(status) {
    var value = parser.normalize(status);
    if (!value) return 'neutral';
    if (/nao implantado/.test(value)) return 'waiting';
    if (/(finalizado|fechado|concluido|resolvido|encerrado|implantado|ativo)/.test(value)) return 'success';
    if (/(em analise|analise|andamento|aberto|atendimento|novo|em execucao|implantacao)/.test(value)) return 'open';
    if (/(aguardando|pendente|previsao|pausado|em espera)/.test(value)) return 'waiting';
    if (/(cancelado|reprovado|recusado|rejeitado|erro|inativo|bloqueado)/.test(value)) return 'danger';
    return 'neutral';
  }

  function storeGet(keys, callback) {
    try {
      chrome.storage.local.get(keys, function (data) {
        if (chrome.runtime.lastError) {
          callback({});
          return;
        }
        callback(data || {});
      });
    } catch (err) {
      callback({});
    }
  }

  function storeSet(values) {
    try {
      chrome.storage.local.set(values);
    } catch (err) {
      /* armazenamento indisponível */
    }
  }

  function pageIsDark() {
    var root = document.documentElement;
    if (root.classList.contains('dark')) return true;
    var attr = root.getAttribute('data-theme') || (document.body && document.body.getAttribute('data-theme')) || '';
    return /dark/i.test(attr);
  }

  function applyThemePref(pref, persist) {
    state.themePref = THEMES.indexOf(pref) !== -1 ? pref : 'light';
    state.theme = state.themePref;
    app.dataset.theme = state.theme;
    for (var i = 0; i < refs.themeInputs.length; i++) {
      refs.themeInputs[i].checked = refs.themeInputs[i].value === state.themePref;
    }

    if (persist) {
      var values = {};
      values[STORAGE_THEME] = state.themePref;
      storeSet(values);
    }
  }

  function initTheme() {
    /* Sem escolha salva (ou com o antigo "auto"), parte do modo atual do Sendi. */
    applyThemePref(pageIsDark() ? 'dark' : 'light', false);
    storeGet([STORAGE_THEME], function (data) {
      if (THEMES.indexOf(data[STORAGE_THEME]) !== -1) applyThemePref(data[STORAGE_THEME], false);
    });
  }

  function setView(view, persist, focusTab) {
    state.view = VIEWS.indexOf(view) !== -1 ? view : 'tickets';

    for (var i = 0; i < refs.railTabs.length; i++) {
      var tab = refs.railTabs[i];
      var active = tab.dataset.view === state.view;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    }
    for (var j = 0; j < refs.viewPanels.length; j++) {
      refs.viewPanels[j].hidden = refs.viewPanels[j].dataset.viewPanel !== state.view;
    }

    if (state.view === 'instances') renderInstances();
    if (state.view === 'unit') renderUnit();
    if (state.view === 'fiscal') renderFiscalIdle();

    if (persist) {
      var values = {};
      values[STORAGE_VIEW] = state.view;
      storeSet(values);
    }
  }

  function setOpen(open, persist) {
    state.open = Boolean(open);
    app.classList.toggle('vc-collapsed', !state.open);
    refs.panel.setAttribute('aria-hidden', state.open ? 'false' : 'true');
    refs.tab.setAttribute('aria-hidden', state.open ? 'true' : 'false');
    refs.panel.inert = !state.open;
    refs.tab.inert = state.open;

    if (persist) {
      var values = {};
      values[STORAGE_OPEN] = state.open;
      storeSet(values);
    }

    if (state.open) {
      if (isChatRoute()) refreshContact(false);
      if (state.instance) maybeAutoFetch(state.instance);
    }
  }

  function updateSearchState() {
    var hasInstance = clean(refs.instance.value) !== '';
    refs.searchBtn.disabled = state.loading || !hasInstance;
    refs.searchBtn.classList.toggle('vc-loading', state.loading);
    refs.searchBtn.setAttribute('aria-busy', state.loading ? 'true' : 'false');
  }

  function updateMeta(text) {
    refs.meta.textContent = text || '';
  }

  function isGenericName(text) {
    var value = clean(text);
    var normalized = parser.normalize(value);
    if (!normalized) return true;
    if (/^(dados do contato|contato do atendimento|abrir painel da conversa|voltar para a lista de conversas|sem nome|desconhecido)$/.test(normalized)) {
      return true;
    }
    if (normalized.indexOf('dados do contato') !== -1) return true;
    if (normalized.indexOf('atendimento aberto por') === 0) return true;
    return false;
  }

  function pickContactName() {
    var buttons = document.querySelectorAll(
      'button[aria-label="Contato do atendimento"], button[aria-label="Abrir painel da conversa"]'
    );

    for (var i = 0; i < buttons.length; i++) {
      var button = buttons[i];
      if (!parser.isVisible(button)) continue;
      var paragraphs = button.querySelectorAll('p');
      for (var j = 0; j < paragraphs.length; j++) {
        var text = clean(paragraphs[j].textContent);
        if (text && !isGenericName(text) && text.length <= 160) return text;
      }
    }

    var asides = document.querySelectorAll('aside[aria-label="Dados do contato"]');
    for (var a = 0; a < asides.length; a++) {
      var aside = asides[a];
      if (!parser.isVisible(aside)) continue;

      var input = aside.querySelector('input[placeholder="Nome do contato"]');
      if (input && clean(input.value)) return clean(input.value);

      var ps = aside.querySelectorAll('p');
      var candidate = '';
      for (var p = 0; p < ps.length; p++) {
        var value = clean(ps[p].textContent);
        if (!value || isGenericName(value) || value.length > 160) continue;
        if (value.indexOf('-') !== -1) return value;
        if (!candidate && !/^\+?\d/.test(value)) candidate = value;
      }
      if (candidate) return candidate;
    }

    return '';
  }

  function getCached(instance) {
    var entry = state.cache.get(instance);
    if (!entry) return null;
    if (Date.now() - entry.ts > CACHE_TTL_MS) {
      state.cache.delete(instance);
      return null;
    }
    return entry;
  }

  function cancelLoading() {
    state.requestSeq += 1;
    state.loading = false;
    state.activeRequestInstance = '';
    updateSearchState();
  }

  function maybeAutoFetch(instance) {
    var value = clean(instance);
    if (!value) return;
    if (state.loading && state.activeRequestInstance === value) return;
    if (state.lastAutoInstance === value && state.loadedInstance === value) return;

    var cached = getCached(value);
    if (cached) {
      state.tickets = cached.tickets;
      state.loadedInstance = value;
      state.lastUpdated = new Date(cached.ts);
      state.lastAutoInstance = value;
      renderTickets(cached.tickets, value, state.lastUpdated);
      return;
    }

    state.lastAutoInstance = value;
    fetchTickets(value, true);
  }

  function applyContact(name) {
    var instance = name ? parser.extractInstance(name) : '';
    var previousInstance = state.instance;

    state.contactName = name;
    state.instance = instance;
    state.instanceDirty = false;

    refs.contactHint.textContent = name
      ? instance
        ? 'Contato: ' + name
        : 'Contato sem instância no nome: ' + name
      : '';
    refs.contactHint.title = name || '';

    if (name) {
      refs.instance.value = instance;
    } else if (!state.instanceDirty) {
      refs.instance.value = '';
    }

    updateSearchState();

    if (name && instance) {
      if (previousInstance !== instance) {
        state.loadedInstance = '';
        state.lastUpdated = null;
        state.lastAutoInstance = '';
        var cached = getCached(instance);
        if (cached) {
          state.tickets = cached.tickets;
          state.loadedInstance = instance;
          state.lastUpdated = new Date(cached.ts);
          state.lastAutoInstance = instance;
          renderTickets(cached.tickets, instance, state.lastUpdated);
        } else {
          renderLoadingSkeletons();
          updateMeta('Buscando chamados...');
        }
      }
      if (state.open) maybeAutoFetch(instance);
    } else if (name) {
      clearTickets('no-instance');
    } else {
      clearTickets('no-contact');
    }
  }

  function refreshContact(force) {
    if (!isChatRoute()) return;

    var name = pickContactName();
    if (name) {
      state.emptyHits = 0;
      if (name !== state.detectedName) {
        state.detectedName = name;
        applyContact(name);
      }
      return;
    }

    state.emptyHits = Math.min(state.emptyHits + 1, 3);
    if (force || state.emptyHits >= 3) {
      if (state.detectedName) {
        state.detectedName = '';
        applyContact('');
      }
    }
  }

  function syncRoute() {
    var active = isChatRoute();
    if (active === state.routeActive) return;
    state.routeActive = active;
    host.style.display = active ? '' : 'none';

    if (active) {
      refreshContact(true);
      if (state.open && state.instance) maybeAutoFetch(state.instance);
    }
  }

  function iconElement(name, className) {
    var wrapper = document.createElement('span');
    wrapper.className = className;
    wrapper.innerHTML = ICONS[name] || ICONS.inbox;
    return wrapper;
  }

  function buildTicket(ticket) {
    var article = document.createElement('article');
    article.className = 'vc-card vc-ticket';

    var top = document.createElement('div');
    top.className = 'vc-card-top';

    var head = document.createElement('div');
    head.className = 'vc-ticket-head';

    var link = document.createElement('a');
    link.className = 'vc-link vc-ticket-number';
    link.href = ticket.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = 'Abrir chamado no CRM';
    link.appendChild(document.createTextNode('#' + ticket.numero));
    link.appendChild(iconElement('external', 'vc-link-icon'));
    head.appendChild(link);

    if (ticket.data) {
      var date = document.createElement('span');
      date.className = 'vc-ticket-date';
      date.textContent = String(ticket.data).replace(/\s+\d{1,2}:\d{2}(:\d{2})?\s*$/, '');
      head.appendChild(date);
    }

    top.appendChild(head);
    top.appendChild(buildStatus(ticket.status));
    article.appendChild(top);

    if (ticket.tipo) {
      var type = document.createElement('p');
      type.className = 'vc-ticket-type';
      type.textContent = ticket.tipo;
      type.title = ticket.tipo;
      article.appendChild(type);
    }

    var functionality = document.createElement('p');
    functionality.className = 'vc-ticket-function';
    functionality.textContent = ticket.funcionalidade || 'Funcionalidade não informada';
    functionality.title = ticket.funcionalidade || '';
    article.appendChild(functionality);
    return article;
  }

  function buildStatus(text) {
    var status = document.createElement('span');
    status.className = 'vc-status vc-status--' + statusTone(text);
    status.textContent = text || 'Sem status';
    status.title = text || '';
    return status;
  }

  function buildState(options) {
    var box = document.createElement('div');
    box.className = 'vc-state';
    box.appendChild(iconElement(options.icon || 'inbox', 'vc-state-icon'));

    var title = document.createElement('p');
    title.className = 'vc-state-title';
    title.textContent = options.title || '';
    box.appendChild(title);

    var text = document.createElement('p');
    text.className = 'vc-state-text';
    text.textContent = options.description || '';
    box.appendChild(text);

    if (options.actions && options.actions.length) {
      var actions = document.createElement('div');
      actions.className = 'vc-state-actions';

      for (var i = 0; i < options.actions.length; i++) {
        var action = options.actions[i];
        if (action.href) {
          var link = document.createElement('a');
          link.className = 'vc-secondary';
          link.href = action.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = action.label;
          actions.appendChild(link);
        } else {
          var button = document.createElement('button');
          button.type = 'button';
          button.className = 'vc-secondary';
          button.textContent = action.label;
          button.addEventListener('click', action.onClick);
          actions.appendChild(button);
        }
      }
      box.appendChild(actions);
    }

    return box;
  }

  function renderLoadingSkeletons() {
    renderSkeletons(refs.list, 3);
  }

  function renderTickets(tickets, instance, date) {
    refs.list.replaceChildren();

    if (!tickets.length) {
      refs.list.appendChild(
        buildState({
          icon: 'inbox',
          title: 'Nenhum chamado encontrado',
          description: 'Não encontramos chamados para a instância "' + instance + '".'
        })
      );
      updateMeta('Nenhum chamado.');
      return;
    }

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < tickets.length; i++) fragment.appendChild(buildTicket(tickets[i]));
    refs.list.appendChild(fragment);
    updateMeta(formatCount(tickets.length) + ' · Atualizado às ' + formatTime(date));
  }

  function crmUrlFor(instance) {
    var value = clean(instance);
    return value ? CRM_LIST_URL + '?instancia=' + encodeURIComponent(value) : CRM_HOME;
  }

  function clearTickets(reason) {
    cancelLoading();
    state.tickets = [];
    state.lastUpdated = null;
    state.loadedInstance = '';
    state.lastAutoInstance = '';
    refs.list.replaceChildren();

    if (reason === 'no-instance') {
      refs.list.appendChild(
        buildState({
          icon: 'alert',
          title: 'Instância não identificada',
          description:
            "O nome do contato não contém uma instância no formato 'Nome - instância'. Informe a instância acima e toque em Buscar."
        })
      );
      updateMeta('Informe a instância para buscar.');
      return;
    }

    refs.list.appendChild(
      buildState({
        icon: 'inbox',
        title: 'Nenhuma conversa selecionada',
        description: 'Abra uma conversa no Sendi para carregar os chamados da unidade.'
      })
    );
    updateMeta('Aguardando contato.');
  }

  function showAuthRequired(instance) {
    var current = clean(refs.instance.value) || instance;
    refs.list.replaceChildren(
      buildState({
        icon: 'lock',
        title: 'Acesso ao CRM',
        description:
          'Entre no CRM Vuca para consultar os chamados desta unidade. Depois, toque em Tentar novamente.',
        actions: [
          { label: 'Abrir CRM', href: crmUrlFor(current) },
          { label: 'Tentar novamente', onClick: function () { fetchTickets(clean(refs.instance.value) || instance, true); } }
        ]
      })
    );
    updateMeta('Login no CRM necessário.');
  }

  function showCloudflare(instance, message) {
    var current = clean(refs.instance.value) || instance;
    refs.list.replaceChildren(
      buildState({
        icon: 'alert',
        title: 'Verificação do CRM',
        description:
          message ||
          'O CRM pediu uma verificação do Cloudflare. Abra o CRM em uma aba, conclua a verificação e tente novamente.',
        actions: [
          { label: 'Abrir CRM', href: crmUrlFor(current) },
          { label: 'Tentar novamente', onClick: function () { fetchTickets(clean(refs.instance.value) || instance, true); } }
        ]
      })
    );
    updateMeta('Verificação necessária.');
  }

  function showError(message) {
    var instance = clean(refs.instance.value);
    refs.list.replaceChildren(
      buildState({
        icon: 'alert',
        title: 'Não foi possível buscar',
        description: message || 'Ocorreu um erro ao consultar os chamados.',
        actions: [
          { label: 'Tentar novamente', onClick: function () { fetchTickets(instance, true); } }
        ]
      })
    );
    updateMeta('Falha na consulta.');
  }

  function fetchTickets(instance, manual) {
    var value = clean(instance);
    if (!value) {
      refs.instance.focus();
      return;
    }

    var requestId = state.requestSeq + 1;
    state.requestSeq = requestId;
    state.loading = true;
    state.activeRequestInstance = value;

    if (state.loadedInstance !== value) renderLoadingSkeletons();
    updateSearchState();
    updateMeta('Buscando chamados...');

    try {
      chrome.runtime.sendMessage({ type: 'vc:fetchTickets', instancia: value }, function (response) {
        if (requestId !== state.requestSeq) return;

        state.loading = false;
        state.activeRequestInstance = '';
        updateSearchState();

        if (chrome.runtime.lastError) {
          showError('Não foi possível falar com a extensão. Recarregue a página e tente novamente.');
          return;
        }
        if (!response) {
          showError('A extensão não respondeu. Recarregue a página e tente novamente.');
          return;
        }
        if (!response.ok) {
          if (response.authRequired) {
            showAuthRequired(value);
            return;
          }
          if (response.cloudflare) {
            showCloudflare(value, response.error);
            return;
          }
          showError(response.error || 'Não foi possível consultar os chamados.');
          return;
        }

        var pageInfo = parser.inspectPage(response.html, response.url);
        if (pageInfo.authRequired) {
          showAuthRequired(value);
          return;
        }
        if (pageInfo.cloudflare) {
          showCloudflare(value);
          return;
        }

        var tickets;
        try {
          tickets = parser.parseTickets(response.html);
        } catch (err) {
          showError('Falha ao interpretar a resposta do CRM.');
          return;
        }

        var entry = { ts: Date.now(), tickets: tickets };
        state.cache.set(value, entry);

        if (value !== clean(refs.instance.value)) return;

        state.loadedInstance = value;
        state.lastUpdated = new Date(entry.ts);
        state.lastAutoInstance = value;
        renderTickets(tickets, value, state.lastUpdated);
      });
    } catch (err) {
      state.loading = false;
      state.activeRequestInstance = '';
      updateSearchState();
      showError('Não foi possível falar com a extensão. Recarregue a página e tente novamente.');
    }
  }

  /* ---------- Base de unidades ---------- */

  function formatDateTime(ts) {
    try {
      return new Date(ts).toLocaleString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch (err) {
      return '';
    }
  }

  function formatUnits(count) {
    return count === 1 ? '1 unidade' : count.toLocaleString('pt-BR') + ' unidades';
  }

  function setUnitsError(text) {
    refs.unitsError.textContent = text || '';
  }

  function dbRow(label, value) {
    var row = document.createElement('div');
    row.className = 'vc-db-row';
    var dt = document.createElement('dt');
    dt.textContent = label;
    var dd = document.createElement('dd');
    dd.textContent = value;
    dd.title = value;
    row.appendChild(dt);
    row.appendChild(dd);
    return row;
  }

  function renderUnitsDb() {
    var db = state.units;
    refs.dbCard.replaceChildren();
    refs.dbCard.classList.toggle('vc-db--empty', !db);
    refs.unitsClear.hidden = !db;
    refs.unitsFetch.disabled = state.unitsBusy;
    refs.unitsFetch.classList.toggle('is-busy', state.unitsBusy);
    refs.unitsFetchLabel.textContent = state.unitsBusy
      ? 'Buscando unidades...'
      : db ? 'Atualizar unidades' : 'Buscar unidades';

    if (!db) {
      refs.dbCard.appendChild(iconElement('file', 'vc-db-icon'));
      var empty = document.createElement('p');
      empty.className = 'vc-db-empty';
      empty.textContent = state.unitsBusy ? 'Buscando unidades no VucaADM...' : 'Nenhuma base salva.';
      refs.dbCard.appendChild(empty);
      return;
    }

    var list = document.createElement('dl');
    list.className = 'vc-db-list';
    list.appendChild(dbRow('Origem', db.source === 'vucaadm' ? 'VucaADM' : 'Arquivo ' + (db.fileName || '')));
    list.appendChild(dbRow('Unidades', formatUnits(db.rows.length)));
    list.appendChild(dbRow('Atualizada', formatDateTime(db.importedAt)));
    refs.dbCard.appendChild(list);
  }

  function cellAt(row, index) {
    return index >= 0 && row[index] != null ? clean(row[index]) : '';
  }

  /* Agrupa as linhas da base por instância, em ordem alfabética. */
  function buildUnitsIndex(db) {
    var cols = parser.unitColumns(db.headers);
    var instanceCol = cols.instanceColumn;
    var nameCol = cols.nameColumn;
    if (instanceCol === -1 && typeof db.instanceColumn === 'number') instanceCol = db.instanceColumn;
    if (nameCol === -1 && typeof db.nameColumn === 'number') nameCol = db.nameColumn;

    var groups = new Map();
    var all = [];
    for (var i = 0; i < db.rows.length; i++) {
      var row = db.rows[i];
      var rawInstance = cellAt(row, instanceCol);
      var instance = rawInstance || 'Sem instância';
      var unit = {
        id: cellAt(row, cols.idColumn),
        name: cellAt(row, nameCol) || 'Unidade sem nome',
        instance: rawInstance,
        cnpj: parser.cnpjDigits(cellAt(row, cols.cnpjColumn)),
        status: cellAt(row, cols.statusColumn),
        squad: cellAt(row, cols.squadColumn)
      };
      unit.key = parser.normalize(unit.name);
      unit.search = unit.key + ' ' + parser.normalize(rawInstance) + ' ' + unit.id + ' ' + unit.cnpj;
      all.push(unit);

      var key = parser.normalize(instance);
      var group = groups.get(key);
      if (!group) {
        group = { instance: instance, key: key, units: [] };
        groups.set(key, group);
      }
      group.units.push(unit);
    }

    var list = Array.from(groups.values());
    list.sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; });
    for (var g = 0; g < list.length; g++) {
      list[g].units.sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; });
    }
    all.sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; });
    return {
      importedAt: db.importedAt,
      groups: list,
      all: all,
      total: db.rows.length,
      hasCnpj: cols.cnpjColumn !== -1,
      hasStatus: cols.statusColumn !== -1,
      hasSquad: cols.squadColumn !== -1
    };
  }

  function getUnitsIndex() {
    var db = state.units;
    if (!db) return null;
    if (!state.unitsIndex || state.unitsIndex.importedAt !== db.importedAt) {
      state.unitsIndex = buildUnitsIndex(db);
    }
    return state.unitsIndex;
  }

  function buildInstanceCard(group, units) {
    var article = document.createElement('article');
    article.className = 'vc-card vc-instance-card';

    var top = document.createElement('div');
    top.className = 'vc-card-top vc-card-top--bar';
    top.appendChild(group.instance && group.key !== parser.normalize('Sem instância')
      ? buildInstanceLink(group.instance)
      : textEl('p', 'vc-instance-none', group.instance));
    var count = document.createElement('span');
    count.className = 'vc-count';
    count.textContent = String(units.length);
    count.title = formatUnits(units.length);
    top.appendChild(count);
    article.appendChild(top);

    var list = document.createElement('ul');
    list.className = 'vc-unit-list';
    for (var i = 0; i < units.length; i++) {
      var item = document.createElement('li');
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'vc-unit-item';
      button.title = 'Ver detalhes da unidade';
      if (units[i].id) button.appendChild(textEl('span', 'vc-unit-id', '#' + units[i].id));
      button.appendChild(textEl('span', 'vc-unit-name', units[i].name));
      button.addEventListener('click', openUnitDetail.bind(null, units[i]));
      item.appendChild(button);
      list.appendChild(item);
    }
    article.appendChild(list);
    return article;
  }

  /*
   * A base completa tem mais de mil unidades: os cards são montados em lotes
   * conforme a lista rola, para a busca responder sem travar o Sendi.
   */
  var UNIT_BATCH = 60;
  var unitPaging = { matches: [], shown: 0, sentinel: null, observer: null };

  function appendInstanceBatch() {
    var end = Math.min(unitPaging.shown + UNIT_BATCH, unitPaging.matches.length);
    if (end <= unitPaging.shown) return;

    var fragment = document.createDocumentFragment();
    for (var i = unitPaging.shown; i < end; i++) {
      fragment.appendChild(buildInstanceCard(unitPaging.matches[i].group, unitPaging.matches[i].units));
    }
    unitPaging.shown = end;

    if (unitPaging.sentinel) unitPaging.sentinel.remove();
    refs.instancesBody.appendChild(fragment);

    if (unitPaging.shown < unitPaging.matches.length) {
      if (!unitPaging.sentinel) {
        unitPaging.sentinel = document.createElement('div');
        unitPaging.sentinel.className = 'vc-sentinel';
        unitPaging.sentinel.setAttribute('aria-hidden', 'true');
      }
      refs.instancesBody.appendChild(unitPaging.sentinel);
      if (!unitPaging.observer) {
        unitPaging.observer = new IntersectionObserver(function (entries) {
          if (entries[0] && entries[0].isIntersecting) appendInstanceBatch();
        }, { root: refs.instancesBody, rootMargin: '600px 0px' });
      }
      unitPaging.observer.observe(unitPaging.sentinel);
    }
  }

  function renderInstanceList() {
    var index = getUnitsIndex();
    if (!index) return;

    var query = parser.normalize(refs.unitSearch.value);
    var matches = [];
    var instances = 0;
    var units = 0;

    for (var g = 0; g < index.groups.length; g++) {
      var group = index.groups[g];
      var matched = group.units;
      if (query && group.key.indexOf(query) === -1) {
        matched = group.units.filter(function (unit) { return unit.key.indexOf(query) !== -1; });
      }
      if (!matched.length) continue;
      instances += 1;
      units += matched.length;
      matches.push({ group: group, units: matched });
    }

    if (unitPaging.observer) unitPaging.observer.disconnect();
    unitPaging.matches = matches;
    unitPaging.shown = 0;
    refs.instancesBody.replaceChildren();
    refs.instancesBody.scrollTop = 0;

    if (!instances) {
      refs.instancesBody.appendChild(
        buildState({
          icon: 'building',
          title: 'Nenhuma unidade encontrada',
          description: 'Nada na base corresponde a "' + clean(refs.unitSearch.value) + '".'
        })
      );
      refs.unitMeta.textContent = 'Nenhum resultado.';
      return;
    }

    appendInstanceBatch();
    refs.unitMeta.textContent =
      (instances === 1 ? '1 instância' : instances.toLocaleString('pt-BR') + ' instâncias') +
      ' · ' + formatUnits(units) +
      (query ? ' de ' + index.total.toLocaleString('pt-BR') : '');
  }

  function renderInstances() {
    var db = state.units;
    refs.unitSearchBar.hidden = !db;

    if (!db) {
      state.unitsIndex = null;
      refs.unitSearch.value = '';
      noUnitsState(refs.instancesBody);
      return;
    }

    renderInstanceList();
  }

  function loadUnitsDb() {
    storeGet([STORAGE_UNITS], function (data) {
      var db = data[STORAGE_UNITS];
      state.units = db && Array.isArray(db.rows) ? db : null;
      renderUnitsDb();
      refreshUnitViews();
      if (!state.units) fetchUnitsDb(true);
    });
  }

  function refreshUnitViews() {
    if (state.view === 'instances') renderInstances();
    if (state.view === 'unit') renderUnit();
    if (state.view === 'fiscal') renderFiscalIdle();
  }

  /* Busca a lista de unidades no VucaADM (sessão do navegador) e salva em chrome.storage.local. */
  function fetchUnitsDb(auto) {
    if (state.unitsBusy) return;
    setUnitsError('');
    refs.unitsLogin.hidden = true;
    state.unitsBusy = true;
    renderUnitsDb();
    if (!state.units) refreshUnitViews();

    function fail(message, authRequired) {
      state.unitsBusy = false;
      renderUnitsDb();
      refs.unitsLogin.hidden = !authRequired;
      setUnitsError(message);
      refreshUnitViews();
    }

    try {
      chrome.runtime.sendMessage({ type: 'vc:fetchUnits' }, function (response) {
        if (chrome.runtime.lastError || !response) {
          fail('Não foi possível falar com a extensão. Recarregue a página e tente novamente.');
          return;
        }
        if (!response.ok) {
          fail(response.error || 'Não foi possível consultar o VucaADM.', response.authRequired);
          return;
        }

        var parsed;
        try {
          parsed = parser.parseUnits(String(response.html || ''));
        } catch (err) {
          parsed = null;
        }
        if (!parsed || !parsed.rows.length) {
          fail('Nenhuma tabela de unidades encontrada na página do VucaADM.');
          return;
        }

        var db = {
          version: 2,
          source: 'vucaadm',
          importedAt: Date.now(),
          headers: parsed.headers,
          rows: parsed.rows,
          instanceColumn: parsed.instanceColumn,
          nameColumn: parsed.nameColumn
        };
        var values = {};
        values[STORAGE_UNITS] = db;
        try {
          chrome.storage.local.set(values, function () {
            if (chrome.runtime.lastError) {
              fail('Não foi possível salvar a base: ' + chrome.runtime.lastError.message);
              return;
            }
            state.unitsBusy = false;
            state.units = db;
            state.unitInfoCache.clear();
            renderUnitsDb();
            if (!auto) showToast(formatUnits(db.rows.length) + ' atualizadas.');
            refreshUnitViews();
          });
        } catch (err) {
          fail('Não foi possível salvar a base.');
        }
      });
    } catch (err) {
      fail('Não foi possível falar com a extensão. Recarregue a página e tente novamente.');
    }
  }

  function clearUnitsDb() {
    setUnitsError('');
    try {
      chrome.storage.local.remove(STORAGE_UNITS);
    } catch (err) {
      /* armazenamento indisponível */
    }
    state.units = null;
    state.selectedUnit = null;
    unitPicker.input.value = '';
    renderUnitsDb();
    refreshUnitViews();
  }

  /* ---------- Elementos comuns ---------- */

  function textEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text == null ? '' : String(text);
    if (text) el.title = String(text);
    return el;
  }

  /* Monta o endereço do sistema do cliente: https://{instancia}.vucasolution.com.br/ */
  function systemUrlFor(instance) {
    var value = clean(instance);
    if (!value) return '';
    var url = DEFAULT_SYSTEM_URL.split('{instancia}').join(encodeURIComponent(value.toLowerCase()));
    try {
      var parsed = new URL(url);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (err) {
      return '';
    }
  }

  function buildInstanceLink(instance) {
    var url = systemUrlFor(instance);
    if (!url) return textEl('span', 'vc-instance-none', instance);
    var link = document.createElement('a');
    link.className = 'vc-link vc-instance-link';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = 'Abrir o sistema de ' + instance;
    link.appendChild(document.createTextNode(instance));
    link.appendChild(iconElement('external', 'vc-link-icon'));
    return link;
  }

  var toastTimer = 0;
  function showToast(text) {
    refs.toast.textContent = text;
    refs.toast.classList.add('vc-toast--show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      refs.toast.classList.remove('vc-toast--show');
    }, 1600);
  }

  function copyText(value) {
    var text = clean(value);
    if (!text) return;
    var done = function () { showToast('Copiado: ' + text); };
    var fallback = function () {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      shadow.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      area.remove();
      if (ok) done();
      else showToast('Não foi possível copiar.');
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
        return;
      }
    } catch (err) {
      /* segue para o fallback */
    }
    fallback();
  }

  /* Texto azul que copia o valor ao clicar. */
  function buildCopy(display, value) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'vc-copy';
    button.textContent = display;
    button.title = 'Copiar';
    button.setAttribute('aria-label', 'Copiar ' + display);
    button.addEventListener('click', function () { copyText(value == null ? display : value); });
    return button;
  }

  /* Campo rotulado: rótulo pequeno em cima, valor (texto ou elemento) embaixo. */
  function field(label, value, wide) {
    var box = document.createElement('div');
    box.className = 'vc-field-item' + (wide ? ' vc-field-item--wide' : '');
    box.appendChild(textEl('span', 'vc-field-label', label));
    if (value && typeof value === 'object' && value.nodeType) {
      var holder = document.createElement('div');
      holder.className = 'vc-field-value';
      holder.appendChild(value);
      box.appendChild(holder);
    } else {
      box.appendChild(textEl('span', 'vc-field-value', clean(value) || '—'));
    }
    return box;
  }

  function buildCard(title, options) {
    var card = document.createElement('article');
    card.className = 'vc-card' + (options && options.className ? ' ' + options.className : '');
    if (title) {
      var head = textEl('h3', 'vc-card-title' + (options && options.centered ? ' vc-card-title--center' : ''), title);
      card.appendChild(head);
    }
    var body = document.createElement('div');
    body.className = 'vc-fields' + (options && options.grid ? ' vc-fields--grid' : '');
    card.appendChild(body);
    return { card: card, body: body };
  }

  function formatDate(value) {
    var text = clean(value);
    var match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
    return match ? match[3] + '/' + match[2] + '/' + match[1] : text;
  }

  function formatCep(value) {
    var digits = String(value || '').replace(/\D+/g, '');
    return digits.length === 8 ? digits.slice(0, 5) + '-' + digits.slice(5) : clean(value);
  }

  /* ---------- Seletor de unidade (Unidade e Fiscal) ---------- */

  function createPicker(name, options) {
    var root = app.querySelector('[data-picker="' + name + '"]');
    var input = root.querySelector('input');
    var list = root.querySelector('ul');
    var items = [];
    var active = -1;
    var timer = 0;

    function close() {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      active = -1;
    }

    function highlight(index) {
      var nodes = list.children;
      for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute('aria-selected', i === index ? 'true' : 'false');
      active = index;
      if (nodes[index]) {
        input.setAttribute('aria-activedescendant', nodes[index].id);
        nodes[index].scrollIntoView({ block: 'nearest' });
      }
    }

    function choose(index) {
      var unit = items[index];
      if (!unit) return;
      input.value = options.label(unit);
      close();
      options.onPick(unit);
    }

    function render() {
      var index = getUnitsIndex();
      list.replaceChildren();
      items = [];
      if (!index) {
        close();
        return;
      }
      var query = parser.normalize(input.value);
      var digits = String(input.value || '').replace(/\D+/g, '');
      var source = index.all;
      if (!query && state.instance) {
        var current = parser.normalize(state.instance);
        var mine = source.filter(function (u) { return parser.normalize(u.instance) === current; });
        if (mine.length) source = mine;
      }
      for (var i = 0; i < source.length && items.length < PICKER_LIMIT; i++) {
        var unit = source[i];
        if (options.filter && !options.filter(unit)) continue;
        if (query && unit.search.indexOf(query) === -1 && !(digits.length >= 4 && unit.cnpj.indexOf(digits) !== -1)) continue;
        items.push(unit);
      }
      if (!items.length) {
        close();
        return;
      }
      for (var j = 0; j < items.length; j++) {
        var li = document.createElement('li');
        li.id = 'vc-' + name + '-opt-' + j;
        li.className = 'vc-picker-option';
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        li.appendChild(textEl('span', 'vc-picker-option-name', items[j].name));
        var sub = options.sub(items[j]);
        if (sub) li.appendChild(textEl('span', 'vc-picker-option-sub', sub));
        li.addEventListener('mousedown', function (event) { event.preventDefault(); });
        li.addEventListener('click', choose.bind(null, j));
        list.appendChild(li);
      }
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      active = -1;
    }

    input.addEventListener('focus', render);
    input.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(render, 100);
    });
    input.addEventListener('blur', function () { window.setTimeout(close, 120); });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (list.hidden) render();
        if (!items.length) return;
        var next = event.key === 'ArrowDown' ? active + 1 : active - 1;
        if (next < 0) next = items.length - 1;
        if (next >= items.length) next = 0;
        highlight(next);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (!list.hidden && active >= 0) choose(active);
        else if (options.onEnter && options.onEnter(input.value)) close();
        else if (!list.hidden && items.length === 1) choose(0);
      } else if (event.key === 'Escape') {
        close();
      }
    });

    return { input: input, close: close, render: render };
  }

  /* ---------- Unidade ---------- */

  function unitSub(unit) {
    var parts = [];
    if (unit.id) parts.push('#' + unit.id);
    if (unit.instance) parts.push(unit.instance);
    return parts.join(' · ');
  }

  var unitPicker = createPicker('unit', {
    label: function (unit) { return unit.name; },
    sub: unitSub,
    onPick: function (unit) { showUnit(unit); }
  });

  function noUnitsState(target) {
    if (state.unitsBusy) {
      renderSkeletons(target, 3);
      return;
    }
    var error = clean(refs.unitsError.textContent);
    var actions = [{ label: 'Buscar unidades', onClick: function () { fetchUnitsDb(false); } }];
    if (!refs.unitsLogin.hidden) actions.unshift({ label: 'Abrir VucaADM', href: ADM_UNITS_URL });
    target.replaceChildren(
      buildState({
        icon: 'building',
        title: 'Unidades não carregadas',
        description: error || 'Busque a lista de unidades no VucaADM. É preciso estar logado nele.',
        actions: actions
      })
    );
  }

  function showUnit(unit) {
    state.selectedUnit = unit;
    renderUnit();
  }

  function openUnitDetail(unit) {
    unitPicker.input.value = unit.name;
    showUnit(unit);
    setView('unit', true, false);
  }

  function renderUnit() {
    var index = getUnitsIndex();
    if (!index) {
      state.selectedUnit = null;
      refs.unitPickMeta.textContent = '';
      noUnitsState(refs.unitBody);
      return;
    }
    refs.unitPickMeta.textContent = '';
    var unit = state.selectedUnit;
    if (!unit) {
      refs.unitBody.replaceChildren(
        buildState({
          icon: 'info',
          title: 'Escolha uma unidade',
          description: 'Busque pelo nome, pela instância ou pelo número da unidade.'
        })
      );
      return;
    }

    var unitId = String(unit.id || '').replace(/\D+/g, '');
    var key = unitId + '|' + parser.normalize(unit.instance);
    var cached = state.unitInfoCache.get(key);
    var info = cached && Date.now() - cached.ts < UNIT_INFO_TTL_MS ? cached : null;
    var canQuery = Boolean(unitId && unit.instance);

    var built = buildCard(unit.name, { className: 'vc-unit-detail' });
    var statusBox = document.createElement('div');
    statusBox.className = 'vc-field-item vc-field-item--wide';
    statusBox.appendChild(textEl('span', 'vc-field-label', 'Status'));
    var statusText;
    if (info && info.error) statusText = 'Não consultado';
    else if (info) statusText = info.status || 'Não encontrado';
    else statusText = canQuery ? 'Consultando...' : 'Sem ID ou instância';
    var pill = buildStatus(statusText);
    if (!info || info.error || !info.status) pill.className = 'vc-status vc-status--neutral';
    pill.classList.add('vc-status--block');
    statusBox.appendChild(pill);
    built.body.appendChild(statusBox);
    var squad = info ? (info.error ? '—' : info.squad) : (canQuery ? 'Consultando...' : '');
    built.body.appendChild(field('Squad responsável', squad, true));
    built.body.appendChild(field('Instância', unit.instance ? buildInstanceLink(unit.instance) : '', true));
    built.body.appendChild(field('Unidade', unit.id, true));

    if (info && info.error) {
      var note = document.createElement('div');
      note.className = 'vc-unit-note';
      note.appendChild(textEl('p', 'vc-unit-note-text', info.error));
      var retry = document.createElement('button');
      retry.className = 'vc-btn';
      retry.type = 'button';
      retry.textContent = 'Tentar novamente';
      retry.addEventListener('click', function () {
        state.unitInfoCache.delete(key);
        renderUnit();
      });
      note.appendChild(retry);
      if (info.authRequired) {
        var login = document.createElement('a');
        login.className = 'vc-btn';
        login.href = 'https://crm.vucasolution.com.br/';
        login.target = '_blank';
        login.rel = 'noopener noreferrer';
        login.textContent = 'Abrir CRM';
        note.appendChild(login);
      }
      built.body.appendChild(note);
    }
    refs.unitBody.replaceChildren(built.card);

    if (!info && canQuery) loadUnitInfo(unit, unitId, key);
  }

  /* Status (implantado ou não) e squad da unidade, lidos do pg_cx.php do CRM. */
  function loadUnitInfo(unit, unitId, key) {
    var seq = ++state.unitInfoSeq;
    function done(info) {
      info.ts = Date.now();
      state.unitInfoCache.set(key, info);
      if (seq === state.unitInfoSeq && state.selectedUnit === unit && state.view === 'unit') renderUnit();
    }
    try {
      chrome.runtime.sendMessage({ type: 'vc:fetchUnitInfo', idUnidade: unitId, instancia: unit.instance }, function (response) {
        if (chrome.runtime.lastError || !response) {
          done({ error: 'Não foi possível falar com a extensão. Recarregue a página e tente novamente.' });
          return;
        }
        if (!response.ok) {
          done({ error: response.error || 'Não foi possível consultar o CRM.', authRequired: Boolean(response.authRequired) });
          return;
        }
        var yes = { found: false, squad: '' };
        var no = { found: false, squad: '' };
        try {
          if (response.implantado) yes = parser.parseUnitInfo(response.implantado, unitId);
          if (response.naoImplantado) no = parser.parseUnitInfo(response.naoImplantado, unitId);
        } catch (err) {
          done({ error: 'Falha ao interpretar a resposta do CRM.' });
          return;
        }
        if (yes.found) done({ status: 'Implantado', squad: yes.squad });
        else if (no.found) done({ status: 'Não implantado', squad: no.squad });
        else done({ status: '', squad: '' });
      });
    } catch (err) {
      done({ error: 'Não foi possível falar com a extensão. Recarregue a página e tente novamente.' });
    }
  }

  /* ---------- Fiscal ---------- */

  var fiscalPicker = createPicker('fiscal', {
    label: function (unit) { return unit.name + ' | ' + unit.cnpj; },
    sub: function (unit) { return parser.formatCnpj(unit.cnpj); },
    filter: function (unit) { return Boolean(unit.cnpj); },
    onPick: function (unit) { loadFiscal(unit.cnpj, unit); },
    onEnter: function (value) {
      var digits = parser.cnpjDigits(value);
      if (!digits) return false;
      loadFiscal(digits, null);
      return true;
    }
  });

  function renderFiscalIdle() {
    if (state.fiscalCnpj) return;
    var index = getUnitsIndex();
    refs.fiscalPickMeta.textContent = '';
    refs.fiscalBody.replaceChildren(
      buildState({
        icon: 'receipt',
        title: 'Consultar CNPJ',
        description: index && index.hasCnpj
          ? 'Escolha uma unidade ou digite um CNPJ e pressione Enter.'
          : 'Digite um CNPJ com 14 dígitos e pressione Enter.'
      })
    );
  }

  function loadFiscal(digits, unit) {
    var cnpj = parser.cnpjDigits(digits);
    if (!cnpj) {
      refs.fiscalPickMeta.textContent = 'Informe um CNPJ com 14 dígitos.';
      return;
    }
    state.fiscalCnpj = cnpj;
    state.fiscalUnit = unit || null;
    if (!unit) fiscalPicker.input.value = parser.formatCnpj(cnpj);

    var cached = state.fiscalCache.get(cnpj);
    if (cached && Date.now() - cached.ts < FISCAL_CACHE_TTL_MS) {
      renderFiscal(cached.data);
      return;
    }

    var seq = ++state.fiscalSeq;
    renderSkeletons(refs.fiscalBody, 3);
    refs.fiscalPickMeta.textContent = 'Consultando CNPJ...';

    try {
      chrome.runtime.sendMessage({ type: 'vc:fetchCnpj', cnpj: cnpj }, function (response) {
        if (seq !== state.fiscalSeq) return;
        if (chrome.runtime.lastError || !response) {
          showFiscalError('Não foi possível falar com a extensão. Recarregue a página e tente novamente.');
          return;
        }
        if (!response.ok) {
          showFiscalError(response.error || 'Não foi possível consultar o CNPJ.');
          return;
        }
        state.fiscalCache.set(cnpj, { ts: Date.now(), data: response.data });
        renderFiscal(response.data);
      });
    } catch (err) {
      showFiscalError('Não foi possível falar com a extensão. Recarregue a página e tente novamente.');
    }
  }

  function showFiscalError(message) {
    var cnpj = state.fiscalCnpj;
    var unit = state.fiscalUnit;
    refs.fiscalPickMeta.textContent = 'Falha na consulta.';
    refs.fiscalBody.replaceChildren(
      buildState({
        icon: 'alert',
        title: 'Não foi possível consultar',
        description: message,
        actions: [{ label: 'Tentar novamente', onClick: function () { loadFiscal(cnpj, unit); } }]
      })
    );
  }

  function optionMark(label, info) {
    var box = document.createElement('div');
    box.className = 'vc-regime';
    box.appendChild(textEl('span', 'vc-field-label vc-regime-label', label));
    var mark = iconElement(info.optante ? 'check' : 'x', 'vc-regime-mark vc-regime-mark--' + (info.optante ? 'yes' : 'no'));
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', info.optante ? 'Optante' : 'Não optante');
    mark.title = info.optante ? 'Optante' : 'Não optante';
    box.appendChild(mark);
    box.appendChild(field('Entrada', formatDate(info.entrada)));
    box.appendChild(field('Saída', formatDate(info.saida)));
    return box;
  }

  function renderFiscal(data) {
    refs.fiscalPickMeta.textContent = '';
    var cards = document.createDocumentFragment();

    /* Empresa */
    var title = (state.fiscalUnit && state.fiscalUnit.name) || data.razaoSocial || parser.formatCnpj(data.cnpj);
    var company = buildCard(title);
    company.body.appendChild(field('CNPJ', parser.formatCnpj(data.cnpj || state.fiscalCnpj), true));
    company.body.appendChild(field('Nome fantasia', data.nomeFantasia, true));
    var porte = [data.porte.id, data.porte.descricao].filter(Boolean).join(' | ');
    company.body.appendChild(field('Porte empresa', porte, true));
    company.body.appendChild(field('Data início', formatDate(data.dataInicio), true));
    cards.appendChild(company.card);

    /* Endereço */
    var end = data.endereco;
    var address = buildCard('Endereço', { centered: true });
    address.body.appendChild(field('CEP', end.cep ? buildCopy(formatCep(end.cep), end.cep.replace(/\D+/g, '')) : '', true));
    address.body.appendChild(field('Tipo logradouro', end.tipoLogradouro, true));
    address.body.appendChild(field('Logradouro', end.logradouro, true));
    address.body.appendChild(field('Número', end.numero, true));
    address.body.appendChild(field('Complemento', end.complemento, true));
    var city = [end.cidade, end.uf].filter(Boolean).join(' - ');
    var bairro = document.createElement('span');
    bairro.className = 'vc-field-value vc-field-value--stack';
    bairro.appendChild(textEl('span', '', end.bairro || '—'));
    if (city) bairro.appendChild(textEl('span', '', city));
    address.body.appendChild(field('Bairro', bairro, true));
    cards.appendChild(address.card);

    /* Fiscal */
    var fiscal = buildCard('Fiscal', { centered: true });
    var regimes = document.createElement('div');
    regimes.className = 'vc-regimes';
    regimes.appendChild(optionMark('MEI', data.mei));
    regimes.appendChild(optionMark('Simples Nacional', data.simples));
    fiscal.body.appendChild(regimes);

    if (!data.inscricoes.length) {
      fiscal.body.appendChild(field('Inscrição estadual', 'Nenhuma', true));
    }
    for (var i = 0; i < data.inscricoes.length; i++) {
      var ie = data.inscricoes[i];
      var group = document.createElement('div');
      group.className = 'vc-ie';
      var label = document.createElement('div');
      label.className = 'vc-ie-head';
      label.appendChild(textEl('span', 'vc-field-label', 'Inscrição estadual'));
      var dot = document.createElement('span');
      dot.className = 'vc-dot vc-dot--' + (ie.ativo ? 'on' : 'off');
      dot.title = ie.ativo ? 'Ativa' : 'Inativa';
      dot.setAttribute('role', 'img');
      dot.setAttribute('aria-label', dot.title);
      label.appendChild(dot);
      group.appendChild(label);
      var value = document.createElement('div');
      value.className = 'vc-field-value';
      value.appendChild(ie.numero ? buildCopy(ie.numero) : textEl('span', '', '—'));
      group.appendChild(value);
      group.appendChild(field('Data atualização', formatDate(ie.atualizadoEm)));
      group.appendChild(field('Estado', [ie.estadoNome, ie.estadoUf].filter(Boolean).join(' - ')));
      fiscal.body.appendChild(group);
    }
    cards.appendChild(fiscal.card);

    refs.fiscalBody.replaceChildren(cards);
    refs.fiscalBody.scrollTop = 0;
  }

  function renderSkeletons(target, count) {
    target.replaceChildren();
    for (var i = 0; i < count; i++) {
      var card = document.createElement('div');
      card.className = 'vc-skeleton';
      ['vc-skeleton-line vc-skeleton-line--short', 'vc-skeleton-line', 'vc-skeleton-line vc-skeleton-line--tiny'].forEach(function (cls) {
        var line = document.createElement('div');
        line.className = cls;
        card.appendChild(line);
      });
      target.appendChild(card);
    }
  }

  var contactTimer = 0;
  function scheduleContactCheck() {
    if (contactTimer) return;
    contactTimer = window.setTimeout(function () {
      contactTimer = 0;
      if (isChatRoute()) refreshContact(false);
    }, 400);
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    syncRoute();
    refreshContact(true);

    var observer = new MutationObserver(scheduleContactCheck);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true
    });

    window.addEventListener('focus', function () { refreshContact(false); });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) refreshContact(false);
    });
    window.setInterval(function () {
      syncRoute();
      if (isChatRoute()) refreshContact(false);
    }, 2000);
  }

  refs.searchBtn.addEventListener('click', function () {
    var instance = clean(refs.instance.value);
    if (!instance) {
      refs.instance.focus();
      return;
    }
    fetchTickets(instance, true);
  });

  refs.instance.addEventListener('input', function () {
    var next = clean(refs.instance.value);
    state.instance = next;
    state.instanceDirty = true;

    if (state.loading && state.activeRequestInstance && state.activeRequestInstance !== next) {
      cancelLoading();
    }

    updateSearchState();

    if (state.loadedInstance !== next) {
      updateMeta(next ? 'Instância alterada. Busque os chamados para atualizar.' : 'Informe uma instância para buscar.');
    }
  });

  refs.instance.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      refs.searchBtn.click();
    }
  });

  refs.closeBtn.addEventListener('click', function () {
    setOpen(false, true);
  });

  refs.openBtn.addEventListener('click', function () {
    setOpen(true, true);
  });

  for (var t = 0; t < refs.railTabs.length; t++) {
    refs.railTabs[t].addEventListener('click', function (event) {
      setView(event.currentTarget.dataset.view, true, false);
    });
    refs.railTabs[t].addEventListener('keydown', function (event) {
      var index = VIEWS.indexOf(event.currentTarget.dataset.view);
      var next = -1;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % VIEWS.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + VIEWS.length) % VIEWS.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = VIEWS.length - 1;
      if (next === -1) return;
      event.preventDefault();
      setView(VIEWS[next], true, true);
    });
  }

  for (var r = 0; r < refs.themeInputs.length; r++) {
    refs.themeInputs[r].addEventListener('change', function (event) {
      if (event.currentTarget.checked) applyThemePref(event.currentTarget.value, true);
    });
  }

  refs.unitsFetch.addEventListener('click', function () { fetchUnitsDb(false); });

  refs.unitsClear.addEventListener('click', clearUnitsDb);

  var unitSearchTimer = 0;
  refs.unitSearch.addEventListener('input', function () {
    window.clearTimeout(unitSearchTimer);
    unitSearchTimer = window.setTimeout(renderInstanceList, 120);
  });

  initTheme();
  setOpen(true, false);
  setView('tickets', false, false);
  loadUnitsDb();
  storeSet({ vcSendiOrigin: window.location.origin });

  storeGet([STORAGE_OPEN, STORAGE_VIEW], function (data) {
    if (typeof data[STORAGE_VIEW] === 'string') setView(data[STORAGE_VIEW], false, false);
    if (typeof data[STORAGE_OPEN] === 'boolean') setOpen(data[STORAGE_OPEN], false);
    start();
  });
  window.setTimeout(start, 1200);
})();
