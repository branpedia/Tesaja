// src/http.js
import { gotScraping } from 'got-scraping';
import { CookieJar } from 'tough-cookie';

const DEFAULT_BASE = 'https://wibuku.app';
const DEFAULT_NAMESPACE = 'wibuku/v1';
const DEFAULT_UA = 'Wibuku/1.4.9 (Android; OkHttp)';
const DEFAULT_TIMEOUT = 15000;

let config = {
  baseUrl: process.env.WIBUKU_BASE_URL || DEFAULT_BASE,
  namespace: process.env.WIBUKU_NAMESPACE || DEFAULT_NAMESPACE,
  userAgent: process.env.USER_AGENT || DEFAULT_UA,
  cfClearance: process.env.CF_CLEARANCE || null,
  proxyUrl: process.env.PROXY_URL || null,
  timeout: parseInt(process.env.TIMEOUT, 10) || DEFAULT_TIMEOUT,
};

const jar = new CookieJar();

export function configure(opts = {}) {
  config = { ...config, ...opts };
}

export function getConfig() {
  return { ...config };
}

export const APK_UA = DEFAULT_UA;

export async function request(path) {
  const url = `${config.baseUrl}/wp-json/${config.namespace}${path}`;

  const headers = {
    'User-Agent': config.userAgent,
    'Accept': 'application/json',
    'Referer': `${config.baseUrl}/`,
  };

  if (config.cfClearance) {
    headers['Cookie'] = `cf_clearance=${config.cfClearance}`;
  }

  const options = {
    url,
    headers,
    timeout: { request: config.timeout },
    cookieJar: jar,
    followRedirect: true,
    throwHttpErrors: false, // Kunci: jangan lempar error untuk status 4xx/5xx
  };

  if (config.proxyUrl) {
    options.proxyUrl = config.proxyUrl;
  }

  try {
    const response = await gotScraping(options);
    const body = response.body;

    // Jika status bukan 2xx, kembalikan objek error yang terstruktur
    if (response.statusCode < 200 || response.statusCode >= 300) {
      return {
        __error: true,
        statusCode: response.statusCode,
        message: `Upstream merespons dengan status ${response.statusCode}`,
        body: body?.slice(0, 500), // Simpan sebagian body untuk debugging
      };
    }

    // Coba parse JSON; jika gagal, kembalikan body mentah
    try {
      return JSON.parse(body);
    } catch {
      return { __raw: body };
    }
  } catch (err) {
    // Tangkap error jaringan (DNS, timeout, dll.)
    return {
      __error: true,
      statusCode: err.response?.statusCode || 0,
      message: err.message || 'Gagal menghubungi upstream',
      code: err.code,
    };
  }
}