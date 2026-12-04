#!/usr/bin/env node
/*
 * Tarja Conector — liga o site do Tarja à impressora de etiquetas deste computador.
 *
 * Roda só neste computador (127.0.0.1) e recebe do navegador o ZPL da etiqueta,
 * enviando-o direto (RAW) para a impressora instalada no Windows (USB) ou para
 * uma impressora de rede na porta 9100. Não precisa de nenhuma biblioteca: só Node.js 18+.
 */
'use strict';
const http = require('http');
const net = require('net');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const VERSION = '1.2.0';
const DIR = __dirname;
const IS_WIN = process.platform === 'win32';

/* ---------- configuração ---------- */
const DEFAULTS = {
  port: 9123,
  host: '127.0.0.1',
  allowedOrigins: ['https://tarja-web.vercel.app', 'https://tarja.vercel.app', 'http://localhost:*', 'http://127.0.0.1:*', 'null'],
  maxBytes: 20 * 1024 * 1024
};
function loadConfig() {
  const p = path.join(DIR, 'config.json');
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(p, 'utf8')) }; }
  catch (e) {
    if (e.code !== 'ENOENT') log('config.json inválido, usando padrão: ' + e.message);
    return { ...DEFAULTS };
  }
}

/* ---------- log ---------- */
const LOG = path.join(DIR, 'conector.log');
function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  process.stdout.write(line);
  try {
    if (fs.existsSync(LOG) && fs.statSync(LOG).size > 1024 * 1024) fs.renameSync(LOG, LOG + '.1');
    fs.appendFileSync(LOG, line);
  } catch (e) { /* sem log em disco */ }
}

const cfg = loadConfig();

/* ---------- origens permitidas (quais sites podem mandar imprimir) ---------- */
const escRe = s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
const originRes = cfg.allowedOrigins.map(p => p === '*' ? /.*/ : new RegExp('^' + p.split('*').map(escRe).join('[^/]*') + '$', 'i'));
const originOk = o => !o || originRes.some(re => re.test(o));

/* ---------- impressoras ---------- */
function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { timeout: 30000, windowsHide: true, maxBuffer: 4 * 1024 * 1024, ...opts }, (err, stdout, stderr) => {
      if (err) { err.message = (stderr || '').toString().trim() || err.message; return reject(err); }
      resolve(stdout.toString());
    });
  });
}

let cache = { at: 0, list: [] };
async function listPrinters(force) {
  if (!force && Date.now() - cache.at < 10000) return cache.list;
  let list = [];
  try {
    if (IS_WIN) {
      const out = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command',
        '[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-CimInstance Win32_Printer | Select-Object Name,Default,PortName,DriverName,WorkOffline | ConvertTo-Json -Compress']);
      let j = out.trim() ? JSON.parse(out) : [];
      if (!Array.isArray(j)) j = [j];
      list = j.map(p => ({ name: p.Name, default: !!p.Default, port: p.PortName, driver: p.DriverName, offline: !!p.WorkOffline }));
    } else {
      const out = await run('lpstat', ['-p', '-d']).catch(() => '');
      const def = (out.match(/system default destination:\s*(\S+)/) || [])[1];
      for (const m of out.matchAll(/^printer\s+(\S+)/gm)) list.push({ name: m[1], default: m[1] === def });
    }
  } catch (e) { log('Erro ao listar impressoras: ' + e.message); }
  cache = { at: Date.now(), list };
  return list;
}

function tmpFile(buf) {
  const f = path.join(os.tmpdir(), `tarja-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.zpl`);
  fs.writeFileSync(f, buf);
  return f;
}

async function printToPrinter(name, buf, job) {
  const printers = await listPrinters();
  if (!printers.some(p => p.name === name)) {
    const fresh = await listPrinters(true);
    if (!fresh.some(p => p.name === name)) throw new Error(`Impressora "${name}" não encontrada neste computador`);
  }
  const f = tmpFile(buf);
  try {
    if (IS_WIN) {
      await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
        '-File', path.join(DIR, 'raw-print.ps1'), '-PrinterName', name, '-FilePath', f, '-DocName', String(job || 'Tarja').slice(0, 60)]);
    } else {
      await run('lp', ['-d', name, '-o', 'raw', '-t', String(job || 'Tarja').slice(0, 60), f]);
    }
  } finally { fs.unlink(f, () => {}); }
}

/* Impressão pelo driver do Windows: cada etiqueta vai como imagem (PNG) no tamanho exato do papel */
async function printImages(name, images, job) {
  const printers = await listPrinters(true);
  if (!printers.some(p => p.name === name)) throw new Error(`Impressora "${name}" não encontrada neste computador`);
  const files = [], pages = [];
  try {
    for (const im of images) {
      const buf = Buffer.from(String(im.data || ''), 'base64');
      if (!buf.length || buf.slice(1, 4).toString() !== 'PNG') throw new Error('Imagem inválida');
      const f = path.join(os.tmpdir(), `tarja-${process.pid}-${Date.now()}-${files.length}.png`); fs.writeFileSync(f, buf); files.push(f);
      pages.push({ file: f, copies: Math.min(999, Math.max(1, parseInt(im.copies, 10) || 1)),
        widthMm: Number(im.widthMm) || 105, heightMm: Number(im.heightMm) || 30 });
    }
    const manifest = path.join(os.tmpdir(), `tarja-${process.pid}-${Date.now()}.json`);
    fs.writeFileSync(manifest, JSON.stringify({ printer: name, doc: String(job || 'Tarja').slice(0, 60), pages }));
    files.push(manifest);
    if (IS_WIN) {
      await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-STA',
        '-File', path.join(DIR, 'print-image.ps1'), '-Manifest', manifest], { timeout: 120000 });
    } else {
      for (const pg of pages) await run('lp', ['-d', name, '-n', String(pg.copies), '-o', `media=Custom.${pg.widthMm}x${pg.heightMm}mm`, '-o', 'fit-to-page', pg.file]);
    }
    return pages.reduce((a, p) => a + p.copies, 0);
  } finally { for (const f of files) fs.unlink(f, () => {}); }
}

const isPrivate = ip => /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(ip) || ip === '::1' || /^f[cd]/i.test(ip);
function printToTcp(host, port, buf) {
  return new Promise((resolve, reject) => {
    if (!net.isIP(host)) return reject(new Error('Informe o IP da impressora (ex.: 192.168.0.50)'));
    if (!isPrivate(host)) return reject(new Error('Por segurança, só aceito IPs da rede local'));
    const sock = net.createConnection({ host, port: port || 9100 });
    sock.setTimeout(8000);
    sock.on('connect', () => sock.end(buf));
    sock.on('timeout', () => { sock.destroy(); reject(new Error(`A impressora ${host}:${port} não respondeu`)); });
    sock.on('error', e => reject(new Error(`Não conectou em ${host}:${port} (${e.code || e.message})`)));
    sock.on('close', hadErr => { if (!hadErr) resolve(); });
  });
}

/* ---------- servidor HTTP ---------- */
function send(res, code, obj, origin) {
  const body = JSON.stringify(obj);
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Vary': 'Origin' };
  if (origin && originOk(origin)) h['Access-Control-Allow-Origin'] = origin;
  res.writeHead(code, h); res.end(body);
}

const PAGE = () => `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tarja Conector</title>
<body style="font:16px/1.5 system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 16px">
<h1 style="background:#141414;color:#ffd400;display:inline-block;padding:2px 14px;border-radius:6px">Tarja Conector</h1>
<p><b>Funcionando</b> — versão ${VERSION}, porta ${cfg.port}. Pode fechar esta página: o site do Tarja já consegue imprimir por aqui.</p>
<p>Impressoras encontradas:</p><ul id="l"><li>carregando…</li></ul>
<script>fetch('/status').then(r=>r.json()).then(j=>{const l=document.getElementById('l');l.innerHTML='';(j.printers||[]).forEach(p=>{const li=document.createElement('li');li.textContent=p.name+(p.default?' (padrão)':'');l.appendChild(li)});if(!j.printers.length)l.innerHTML='<li>nenhuma</li>'})</script>`;

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  const url = new URL(req.url, 'http://localhost');

  const host = String(req.headers.host || '').toLowerCase();
  if (!/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host)) { // proteção contra DNS rebinding
    res.writeHead(421); return res.end();
  }
  if (origin && !originOk(origin)) {
    log(`Bloqueado: pedido vindo de ${origin} (não está em allowedOrigins)`);
    return send(res, 403, { ok: false, error: `Site não autorizado: ${origin}. Adicione-o em config.json → allowedOrigins.` });
  }

  if (req.method === 'OPTIONS') { // preflight (CORS + Private Network Access do Chrome)
    res.writeHead(204, {
      'Access-Control-Allow-Origin': origin || '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Private-Network': 'true',
      'Access-Control-Max-Age': '600',
      'Vary': 'Origin'
    });
    return res.end();
  }

  try {
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(PAGE());
    }
    if (req.method === 'GET' && url.pathname === '/status') {
      const printers = await listPrinters(url.searchParams.has('refresh'));
      return send(res, 200, { ok: true, app: 'tarja-conector', version: VERSION, platform: process.platform, hostname: os.hostname(), printers }, origin);
    }
    if (req.method === 'POST' && url.pathname === '/print') {
      const chunks = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > cfg.maxBytes) return send(res, 413, { ok: false, error: 'Etiqueta grande demais' }, origin); chunks.push(c); }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { return send(res, 400, { ok: false, error: 'Pedido inválido' }, origin); }
      const data = body && body.data, tg = (body && body.target) || {};
      if (typeof data !== 'string' || !data.length) return send(res, 400, { ok: false, error: 'Nada para imprimir' }, origin);
      const buf = Buffer.from(data, body.encoding === 'base64' ? 'base64' : 'utf8'), t0 = Date.now();
      if (!buf.length) return send(res, 400, { ok: false, error: 'Nada para imprimir' }, origin);
      if (tg.type === 'tcp') await printToTcp(String(tg.host || '').trim(), parseInt(tg.port, 10) || 9100, buf);
      else if (tg.type === 'printer' && tg.name) await printToPrinter(String(tg.name), buf, body.job);
      else return send(res, 400, { ok: false, error: 'Escolha a impressora' }, origin);
      const where = tg.type === 'tcp' ? `${tg.host}:${tg.port || 9100}` : tg.name;
      log(`Impresso: ${buf.length} bytes → ${where} (${body.job || 'Tarja'}) de ${origin || 'local'}`);
      return send(res, 200, { ok: true, bytes: buf.length, ms: Date.now() - t0 }, origin);
    }
    if (req.method === 'POST' && url.pathname === '/print-image') {
      const chunks = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > cfg.maxBytes * 3) return send(res, 413, { ok: false, error: 'Etiquetas demais de uma vez' }, origin); chunks.push(c); }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { return send(res, 400, { ok: false, error: 'Pedido inválido' }, origin); }
      const tg = (body && body.target) || {}, images = Array.isArray(body && body.images) ? body.images : [];
      if (!images.length) return send(res, 400, { ok: false, error: 'Nada para imprimir' }, origin);
      if (tg.type !== 'printer' || !tg.name) return send(res, 400, { ok: false, error: 'Escolha a impressora' }, origin);
      const t0 = Date.now(), n = await printImages(String(tg.name), images, body.job);
      log(`Impresso pelo driver: ${n} etiqueta(s) → ${tg.name} (${body.job || 'Tarja'}) de ${origin || 'local'}`);
      return send(res, 200, { ok: true, labels: n, ms: Date.now() - t0 }, origin);
    }
    send(res, 404, { ok: false, error: 'Não encontrado' }, origin);
  } catch (e) {
    log('Erro: ' + e.message);
    send(res, 500, { ok: false, error: e.message }, origin);
  }
});

server.on('error', e => {
  if (e.code === 'EADDRINUSE') log(`A porta ${cfg.port} já está em uso — o Tarja Conector provavelmente já está aberto.`);
  else log('Erro no servidor: ' + e.message);
  process.exit(1);
});
server.listen(cfg.port, cfg.host, () => {
  log(`Tarja Conector ${VERSION} ouvindo em http://${cfg.host}:${cfg.port} — sites autorizados: ${cfg.allowedOrigins.join(', ')}`);
  listPrinters(true).then(l => log(`Impressoras: ${l.map(p => p.name).join(', ') || 'nenhuma'}`));
});
