#!/usr/bin/env node

/**
 * Validação estática mínima do SIGAA MAIS.
 * Não instala dependências e não substitui testes funcionais no navegador.
 * Uso: node scripts/validate-project.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const scriptPath = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(scriptPath), '..');
const errors = [];
const warnings = [];

const IGNORED_DIRS = new Set(['node_modules', '.git', 'videos']);

function listFiles(directory) {
  const result = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && IGNORED_DIRS.has(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...listFiles(absolute));
    else if (entry.isFile()) result.push(absolute);
  }
  return result;
}

function relativeToRoot(absolutePath) {
  return path.relative(root, absolutePath).split(path.sep).join('/');
}

function checkManifest() {
  const manifestPath = path.join(root, 'manifest.json');
  let manifest;

  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    errors.push(`manifest.json inválido: ${error.message}`);
    return [];
  }

  if (manifest.manifest_version !== 3) {
    warnings.push(`manifest_version esperado como 3; encontrado: ${manifest.manifest_version}`);
  }

  const references = [];
  function checkManifestAsset(relativePath, label, kind = null) {
    if (!relativePath) return;
    const absolutePath = path.resolve(root, relativePath);
    const relative = path.relative(root, absolutePath);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      errors.push(`Caminho fora da raiz no manifesto (${label}): ${relativePath}`);
      return;
    }
    if (!statSafe(absolutePath)) {
      errors.push(`Arquivo do manifesto não encontrado (${label}): ${relativePath}`);
      return;
    }
    if (kind) references.push({ kind, path: absolutePath });
  }

  for (const contentScript of manifest.content_scripts ?? []) {
    for (const kind of ['js', 'css']) {
      for (const relativePath of contentScript[kind] ?? []) {
        checkManifestAsset(relativePath, `content_scripts.${kind}`, kind);
      }
    }
  }

  for (const iconPath of Object.values(manifest.icons ?? {})) {
    checkManifestAsset(iconPath, 'icons');
  }
  if (manifest.action?.default_popup) {
    checkManifestAsset(manifest.action.default_popup, 'action.default_popup');
    const popupDir = path.dirname(manifest.action.default_popup);
    const popupJs = path.join(popupDir, 'popup.js').split(path.sep).join('/');
    const popupCss = path.join(popupDir, 'popup.css').split(path.sep).join('/');
    if (statSafe(path.resolve(root, popupJs))) references.push({ kind: 'js', path: path.resolve(root, popupJs) });
    if (statSafe(path.resolve(root, popupCss))) references.push({ kind: 'css', path: path.resolve(root, popupCss) });
  }
  const actionIcons = manifest.action?.default_icon;
  if (typeof actionIcons === 'string') {
    checkManifestAsset(actionIcons, 'action.default_icon');
  } else if (actionIcons && typeof actionIcons === 'object') {
    for (const iconPath of Object.values(actionIcons)) {
      checkManifestAsset(iconPath, 'action.default_icon');
    }
  }

  console.log(`Manifesto: válido; ${references.length} referências JS/CSS verificadas.`);
  return references;
}

function statSafe(filePath) {
  try {
    return statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function checkJavaScript(references) {
  const jsFiles = [...new Set(references.filter((item) => item.kind === 'js').map((item) => item.path))];
  let failed = 0;

  for (const filePath of jsFiles) {
    const result = spawnSync(process.execPath, ['--check', filePath], {
      cwd: root,
      encoding: 'utf8',
    });
    if (result.status !== 0) {
      failed += 1;
      errors.push(`Sintaxe JavaScript inválida em ${relativeToRoot(filePath)}: ${(result.stderr || result.stdout).trim()}`);
    }
  }

  console.log(`JavaScript: ${jsFiles.length - failed}/${jsFiles.length} arquivos passaram em node --check.`);
}

function checkMarkdownLinks() {
  const markdownFiles = listFiles(root).filter((filePath) => filePath.endsWith('.md'));
  const linkPattern = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let checked = 0;

  for (const markdownPath of markdownFiles) {
    const content = readFileSync(markdownPath, 'utf8');
    for (const match of content.matchAll(linkPattern)) {
      const rawTarget = match[1].trim().split(/\s+/)[0].replace(/^<|>$/g, '');
      if (!rawTarget || /^(?:https?:|mailto:|#)/i.test(rawTarget)) continue;

      const targetPath = decodeURIComponent(rawTarget.split('#', 1)[0]);
      if (!targetPath) continue;

      checked += 1;
      const resolved = path.resolve(path.dirname(markdownPath), targetPath);
      const relative = path.relative(root, resolved);
      if (relative.startsWith('..') || path.isAbsolute(relative)) {
        errors.push(`Link local sai da raiz: ${relativeToRoot(markdownPath)} -> ${rawTarget}`);
      } else if (!statSafe(resolved) && !directorySafe(resolved)) {
        errors.push(`Link local não encontrado: ${relativeToRoot(markdownPath)} -> ${rawTarget}`);
      }
    }
  }

  console.log(`Markdown: ${checked} links locais verificados em ${markdownFiles.length} arquivos.`);
}

function directorySafe(directoryPath) {
  try {
    return statSync(directoryPath).isDirectory();
  } catch {
    return false;
  }
}

function checkTypography(references) {
  const cssFiles = [...new Set(references.filter((item) => item.kind === 'css').map((item) => item.path))];
  const familyPattern = /font-family\s*:\s*([^;!}]+)/gi;
  const badWeight = /font-weight\s*:\s*(300|500|650|750|800|900)\b/gi;
  let checked = 0;

  for (const filePath of cssFiles) {
    if (relativeToRoot(filePath) === 'src/styles/tokens.css') continue;
    checked += 1;
    const content = readFileSync(filePath, 'utf8');
    for (const match of content.matchAll(familyPattern)) {
      const value = match[1].trim();
      if (value !== 'var(--sigaa-ux-font)' && value !== 'inherit') {
        errors.push(`Fonte fora do padrão em ${relativeToRoot(filePath)}: ${match[0].trim()}`);
      }
    }
    for (const match of content.matchAll(badWeight)) {
      errors.push(`Peso de fonte fora do padrão (use 400/600/700) em ${relativeToRoot(filePath)}: ${match[0].trim()}`);
    }
  }

  console.log(`Tipografia: ${checked} arquivos CSS verificados.`);
}

function checkIcons() {
  const iconsPath = path.join(root, 'src/shared/icons.js');
  if (!statSafe(iconsPath)) return;
  const lines = readFileSync(iconsPath, 'utf8').split(/\r?\n/);
  const seen = new Map();
  let totalKeys = 0;

  lines.forEach((line, idx) => {
    const match = /^\s{4}([a-zA-Z0-9_]+)\s*:/.exec(line);
    if (!match) return;
    totalKeys += 1;
    const key = match[1];
    if (seen.has(key)) {
      errors.push(`Chave duplicada em src/shared/icons.js: "${key}" (linhas ${seen.get(key)} e ${idx + 1})`);
    } else {
      seen.set(key, idx + 1);
    }
  });

  console.log(`Ícones SVG: ${totalKeys} chaves verificadas em src/shared/icons.js.`);
}

function checkDesignSystem(references) {
  const designMdPath = path.join(root, '.stitch/DESIGN.md');
  if (!statSafe(designMdPath)) {
    warnings.push('Especificação .stitch/DESIGN.md não encontrada.');
  }

  const cssFiles = [...new Set(references.filter((item) => item.kind === 'css').map((item) => item.path))];
  const offTokenHex = /#(?:15803d|166534|173b32|cbd5d1|e2e8f0|f0f7f6|111827|374151)\b/gi;
  const rawRadius = /border-radius\s*:\s*(6px|10px|14px|20px)\b/gi;
  let checked = 0;

  for (const filePath of cssFiles) {
    const rel = relativeToRoot(filePath);
    if (rel === 'src/styles/tokens.css' || rel === 'src/styles/themes.css') continue;
    checked += 1;
    const content = readFileSync(filePath, 'utf8');
    for (const match of content.matchAll(offTokenHex)) {
      errors.push(`Cor legada fora dos tokens (ver .stitch/DESIGN.md) em ${rel}: ${match[0]}`);
    }
    for (const match of content.matchAll(rawRadius)) {
      errors.push(`border-radius sem token (--sigaa-ux-radius-*) em ${rel}: ${match[0]}`);
    }
  }

  console.log(`Design System: ${checked} arquivos CSS verificados contra tokens de .stitch/DESIGN.md.`);
}

const manifestReferences = checkManifest();
if (manifestReferences.length > 0) {
  checkJavaScript(manifestReferences);
  checkTypography(manifestReferences);
  checkDesignSystem(manifestReferences);
}
checkIcons();
checkMarkdownLinks();

for (const warning of warnings) console.warn(`AVISO: ${warning}`);
for (const error of errors) console.error(`ERRO: ${error}`);

if (errors.length > 0) {
  console.error(`\nValidação concluída com ${errors.length} erro(s).`);
  process.exitCode = 1;
} else {
  console.log('\nValidação estática concluída sem erros. Testes funcionais no navegador continuam necessários.');
}
