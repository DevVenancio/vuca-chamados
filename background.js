'use strict';

const CRM_ORIGIN = 'https://crm.vucasolution.com.br';
const CRM_HOME = `${CRM_ORIGIN}/`;
const ADM_ORIGIN = 'https://vucaadm.vucasolution.com.br';
const ADM_UNITS_PATH = '/pg_contas_unidades.php';
const ADM_UNITS_URL = `${ADM_ORIGIN}${ADM_UNITS_PATH}`;
const UNIT_INFO_PATH = '/pg_cx.php';
const MAX_UNIT_ID_LENGTH = 20;
const SENDI_DEFAULT_ORIGIN = 'https://suportevuca.sendi.chat';
const SENDI_TABS_PATTERN = 'https://*.sendi.chat/*';
const STORAGE_SENDI_ORIGIN = 'vcSendiOrigin';
const MAX_INSTANCE_LENGTH = 120;
const REQUEST_TIMEOUT_MS = 20000;
const CNPJ_API = 'https://publica.cnpj.ws/cnpj/';
const CNPJ_CACHE_TTL_MS = 30 * 60 * 1000;
const cnpjCache = new Map();

function buildListUrl(instancia) {
  return `${CRM_ORIGIN}/pg_chamados.php?instancia=${encodeURIComponent(instancia)}`;
}

function timeoutFetch(url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function fetchViaBackground(url) {
  const response = await timeoutFetch(url, {
    credentials: 'include',
    redirect: 'follow',
    cache: 'no-store',
    headers: {
      Accept: 'text/html,application/xhtml+xml'
    }
  });
  return {
    status: response.status,
    finalUrl: response.url || url,
    html: await response.text()
  };
}

/* Plano B: busca de dentro de uma aba já aberta no mesmo site (usa a sessão daquela aba). */
async function fetchViaTab(url, origin) {
  let tabs = [];
  try {
    tabs = await chrome.tabs.query({ url: `${origin}/*` });
  } catch (err) {
    return null;
  }
  if (!tabs.length) return null;

  const tab = tabs.find((item) => item.active) || tabs[0];
  if (!tab || typeof tab.id !== 'number') return null;

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: async (targetUrl, timeoutMs) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const response = await fetch(targetUrl, {
            credentials: 'include',
            redirect: 'follow',
            cache: 'no-store',
            signal: controller.signal,
            headers: { Accept: 'text/html,application/xhtml+xml' }
          });
          return {
            status: response.status,
            finalUrl: response.url || targetUrl,
            html: await response.text()
          };
        } catch (err) {
          return { error: String((err && err.message) || err) };
        } finally {
          clearTimeout(timer);
        }
      },
      args: [url, REQUEST_TIMEOUT_MS]
    });
    const result = results && results[0] && results[0].result;
    if (!result || result.error) return null;
    return result;
  } catch (err) {
    return null;
  }
}

function classify(result, site) {
  const html = result.html || '';
  const finalUrl = result.finalUrl || '';
  let pathname = '';

  try {
    pathname = new URL(finalUrl, site.origin).pathname;
  } catch (err) {
    pathname = '';
  }

  const loginForm =
    (/name=["']auth_login["']/i.test(html) && /name=["']auth_senha["']/i.test(html)) ||
    (site.passwordMeansLogin && /<input[^>]+type=["']?password/i.test(html));
  /* Quando o site redireciona para outra página (ex.: tela de login), a sessão caiu. */
  const redirected = site.expectPath && pathname && pathname !== site.expectPath;
  const loginUrl = redirected || pathname === '/' || /(?:^|\/)login(?:\.php)?\/?$/i.test(pathname);
  const cloudflare =
    /<title>\s*Just a moment/i.test(html) ||
    /id=["']challenge-form["']/i.test(html) ||
    /window\._cf_chl_opt/.test(html);

  if (loginForm) return { authRequired: true };
  if (cloudflare) return { cloudflare: true };
  if (loginUrl || result.status === 401 || result.status === 403) return { authRequired: true };
  if (result.status >= 500) return { error: `O ${site.name} respondeu com erro ${result.status}.` };
  if (!html.trim()) return { error: `O ${site.name} retornou uma resposta vazia.` };
  return null;
}

const CRM_SITE = { name: 'CRM', origin: CRM_ORIGIN, authMessage: 'Faça login no CRM para consultar os chamados.' };
const ADM_SITE = {
  name: 'VucaADM',
  origin: ADM_ORIGIN,
  expectPath: ADM_UNITS_PATH,
  passwordMeansLogin: true,
  authMessage: 'Faça login no VucaADM para buscar as unidades.'
};

/* Busca uma página com a sessão do navegador; se falhar, tenta por uma aba aberta do mesmo site. */
async function fetchPage(url, site) {
  let lastError = '';
  let sawAuth = false;
  let sawCloudflare = false;

  const loaders = [fetchViaBackground, (target) => fetchViaTab(target, site.origin)];

  for (const loader of loaders) {
    let result = null;
    try {
      result = await loader(url);
    } catch (err) {
      lastError = String((err && err.message) || err);
      continue;
    }
    if (!result) continue;

    const problem = classify(result, site);
    if (!problem) {
      return { ok: true, html: result.html, url: result.finalUrl || url };
    }
    if (problem.authRequired) {
      sawAuth = true;
      continue;
    }
    if (problem.cloudflare) {
      sawCloudflare = true;
      continue;
    }
    if (problem.error) lastError = problem.error;
  }

  if (sawCloudflare) {
    return {
      ok: false,
      cloudflare: true,
      error: `O ${site.name} pediu uma verificação do Cloudflare. Abra o ${site.name} em uma aba, conclua a verificação e tente novamente.`
    };
  }
  if (sawAuth) {
    return { ok: false, authRequired: true, error: site.authMessage };
  }
  return {
    ok: false,
    error: lastError || `Não foi possível consultar o ${site.name}. Verifique se você está conectado.`
  };
}

function fetchTickets(instancia) {
  return fetchPage(buildListUrl(instancia), CRM_SITE);
}

/* Lista completa de unidades do VucaADM. */
function fetchUnits() {
  return fetchPage(ADM_UNITS_URL, ADM_SITE);
}

function buildUnitInfoUrl(tipo, idUnidade, instancia) {
  const params = new URLSearchParams({
    relatorio_tipo: String(tipo),
    id_unidade: idUnidade,
    instancia
  });
  return `${CRM_ORIGIN}${UNIT_INFO_PATH}?${params.toString()}`;
}

/*
 * Situação da unidade no CRM: relatorio_tipo=1 lista as implantadas e 2 as não implantadas.
 * Busca as duas listagens; quem interpreta o HTML é o content script.
 */
async function fetchUnitInfo(idUnidade, instancia) {
  const [implantado, naoImplantado] = await Promise.all([
    fetchPage(buildUnitInfoUrl(1, idUnidade, instancia), CRM_SITE),
    fetchPage(buildUnitInfoUrl(2, idUnidade, instancia), CRM_SITE)
  ]);
  const failed = [implantado, naoImplantado].find((item) => !item.ok);
  if (failed && !implantado.ok && !naoImplantado.ok) {
    return failed.authRequired
      ? { ...failed, error: 'Faça login no CRM para ver o status e o squad da unidade.' }
      : failed;
  }
  return {
    ok: true,
    implantado: implantado.ok ? implantado.html : '',
    naoImplantado: naoImplantado.ok ? naoImplantado.html : ''
  };
}

/* ---------- Consulta de CNPJ (API pública do CNPJ.ws) ---------- */

function text(value) {
  return value == null ? '' : String(value).trim();
}

/* Guarda só os campos que a aba Fiscal mostra. */
function pickCnpj(data) {
  const est = (data && data.estabelecimento) || {};
  const simples = (data && data.simples) || {};
  const porte = (data && data.porte) || {};
  const cidade = est.cidade || {};
  const estado = est.estado || {};
  const inscricoes = Array.isArray(est.inscricoes_estaduais) ? est.inscricoes_estaduais : [];

  return {
    cnpj: text(est.cnpj),
    razaoSocial: text(data && data.razao_social),
    nomeFantasia: text(est.nome_fantasia),
    porte: { id: text(porte.id), descricao: text(porte.descricao) },
    dataInicio: text(est.data_inicio_atividade),
    endereco: {
      cep: text(est.cep),
      tipoLogradouro: text(est.tipo_logradouro),
      logradouro: text(est.logradouro),
      numero: text(est.numero),
      complemento: text(est.complemento),
      bairro: text(est.bairro),
      cidade: text(cidade.nome),
      uf: text(estado.sigla)
    },
    simples: {
      optante: /^sim$/i.test(text(simples.simples)),
      entrada: text(simples.data_opcao_simples),
      saida: text(simples.data_exclusao_simples)
    },
    mei: {
      optante: /^sim$/i.test(text(simples.mei)),
      entrada: text(simples.data_opcao_mei),
      saida: text(simples.data_exclusao_mei)
    },
    inscricoes: inscricoes.map((ie) => ({
      numero: text(ie && ie.inscricao_estadual),
      ativo: Boolean(ie && ie.ativo),
      atualizadoEm: text(ie && ie.atualizado_em),
      estadoNome: text(ie && ie.estado && ie.estado.nome),
      estadoUf: text(ie && ie.estado && ie.estado.sigla)
    }))
  };
}

async function fetchCnpj(digits) {
  const cached = cnpjCache.get(digits);
  if (cached && Date.now() - cached.ts < CNPJ_CACHE_TTL_MS) return { ok: true, data: cached.data };

  let response;
  try {
    response = await timeoutFetch(CNPJ_API + digits, {
      credentials: 'omit',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
  } catch (err) {
    return { ok: false, error: 'Não foi possível consultar o CNPJ. Verifique sua conexão.' };
  }

  if (response.status === 429) {
    return { ok: false, rateLimited: true, error: 'A consulta pública permite 3 CNPJs por minuto. Aguarde um pouco e tente novamente.' };
  }
  if (response.status === 404) return { ok: false, error: 'CNPJ não encontrado na Receita Federal.' };
  if (response.status === 400) return { ok: false, error: 'CNPJ inválido.' };
  if (!response.ok) return { ok: false, error: `A API de CNPJ respondeu com erro ${response.status}.` };

  let json;
  try {
    json = await response.json();
  } catch (err) {
    return { ok: false, error: 'Resposta inválida da API de CNPJ.' };
  }

  const data = pickCnpj(json);
  cnpjCache.set(digits, { ts: Date.now(), data });
  return { ok: true, data };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== 'object') return false;

  if (message.type === 'vc:fetchTickets') {
    const instancia = typeof message.instancia === 'string' ? message.instancia.trim() : '';
    if (!instancia) {
      sendResponse({ ok: false, error: 'Instância não informada.' });
      return false;
    }
    if (instancia.length > MAX_INSTANCE_LENGTH) {
      sendResponse({ ok: false, error: 'Instância inválida.' });
      return false;
    }

    fetchTickets(instancia)
      .then(sendResponse)
      .catch((err) => {
        sendResponse({
          ok: false,
          error: `Falha inesperada ao consultar o CRM: ${(err && err.message) || err}`
        });
      });
    return true;
  }

  if (message.type === 'vc:fetchCnpj') {
    const digits = typeof message.cnpj === 'string' ? message.cnpj.replace(/\D+/g, '') : '';
    if (digits.length !== 14) {
      sendResponse({ ok: false, error: 'Informe um CNPJ com 14 dígitos.' });
      return false;
    }
    fetchCnpj(digits)
      .then(sendResponse)
      .catch((err) => {
        sendResponse({ ok: false, error: `Falha inesperada ao consultar o CNPJ: ${(err && err.message) || err}` });
      });
    return true;
  }

  if (message.type === 'vc:fetchUnits') {
    fetchUnits()
      .then(sendResponse)
      .catch((err) => {
        sendResponse({ ok: false, error: `Falha inesperada ao consultar o VucaADM: ${(err && err.message) || err}` });
      });
    return true;
  }

  if (message.type === 'vc:fetchUnitInfo') {
    const idUnidade = typeof message.idUnidade === 'string' ? message.idUnidade.replace(/\D+/g, '') : '';
    const instancia = typeof message.instancia === 'string' ? message.instancia.trim() : '';
    if (!idUnidade || idUnidade.length > MAX_UNIT_ID_LENGTH || !instancia || instancia.length > MAX_INSTANCE_LENGTH) {
      sendResponse({ ok: false, error: 'Unidade sem ID ou instância.' });
      return false;
    }
    fetchUnitInfo(idUnidade, instancia)
      .then(sendResponse)
      .catch((err) => {
        sendResponse({ ok: false, error: `Falha inesperada ao consultar o CRM: ${(err && err.message) || err}` });
      });
    return true;
  }

  if (message.type === 'vc:openCrm') {
    chrome.tabs.create({ url: CRM_HOME });
    sendResponse({ ok: true });
    return false;
  }

  return false;
});

async function sendiChatUrl() {
  try {
    const data = await chrome.storage.local.get(STORAGE_SENDI_ORIGIN);
    const origin = data && data[STORAGE_SENDI_ORIGIN];
    if (typeof origin === 'string' && /^https:\/\/[a-z0-9-]+\.sendi\.chat$/i.test(origin)) return `${origin}/chat`;
  } catch (err) {
    // storage indisponível: usa o padrão
  }
  return `${SENDI_DEFAULT_ORIGIN}/chat`;
}

chrome.action.onClicked.addListener(async () => {
  try {
    const tabs = await chrome.tabs.query({ url: SENDI_TABS_PATTERN });
    if (tabs.length) {
      const tab = tabs.find((item) => item.active) || tabs[0];
      if (tab && typeof tab.id === 'number') {
        await chrome.tabs.update(tab.id, { active: true });
        if (typeof tab.windowId === 'number') {
          await chrome.windows.update(tab.windowId, { focused: true });
        }
        return;
      }
    }
    await chrome.tabs.create({ url: await sendiChatUrl() });
  } catch (err) {
    chrome.tabs.create({ url: `${SENDI_DEFAULT_ORIGIN}/chat` });
  }
});
