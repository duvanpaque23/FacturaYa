// Calcula indicadores de mantenibilidad con la API de ESLint.
// Uso: node scripts/metricas.mjs src
import { ESLint } from 'eslint';
import fs from 'node:fs';
import path from 'node:path';

const carpeta = process.argv[2] || 'src';

// 1) Incumplimientos de las reglas del proyecto (eslint.config.js)
const eslint = new ESLint();
const resultados = await eslint.lintFiles([carpeta]);
const porRegla = {};
let total = 0;
for (const r of resultados) {
  for (const m of r.messages) {
    porRegla[m.ruleId] = (porRegla[m.ruleId] || 0) + 1;
    total++;
  }
}

// 2) Complejidad ciclomática y longitud de CADA función (umbral mínimo para listarlas todas)
const medidor = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [{
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs' },
    rules: {
      complexity: ['warn', 0],
      'max-lines-per-function': ['warn', { max: 1, skipBlankLines: true, skipComments: true }]
    }
  }]
});
const med = await medidor.lintFiles([carpeta]);
const funciones = new Map();
for (const r of med) {
  for (const m of r.messages) {
    const clave = `${path.relative(process.cwd(), r.filePath)}:${m.line}`;
    const f = funciones.get(clave) || { archivo: path.basename(r.filePath), linea: m.line };
    let x;
    if ((x = /Function '?([^']*)'? has a complexity of (\d+)/.exec(m.message))) { f.nombre = x[1] || '(anónima)'; f.cc = Number(x[2]); }
    else if ((x = /has a complexity of (\d+)/.exec(m.message))) { f.cc = Number(x[1]); }
    if ((x = /too many lines \((\d+)\)/.exec(m.message))) { f.lineas = Number(x[1]); }
    funciones.set(clave, f);
  }
}
const lista = [...funciones.values()].filter((f) => f.cc !== undefined);

// 3) Líneas de código (sin vacías ni comentarios de línea)
function archivosJs(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? archivosJs(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []);
}
const archivos = archivosJs(carpeta);
const loc = archivos.reduce((s, a) =>
  s + fs.readFileSync(a, 'utf8').split('\n').filter((l) => l.trim() && !l.trim().startsWith('//')).length, 0);

const maxCC = Math.max(...lista.map((f) => f.cc));
const maxLin = Math.max(...lista.map((f) => f.lineas || 0));
const media = (lista.reduce((s, f) => s + f.cc, 0) / lista.length).toFixed(1);
const peor = lista.find((f) => f.cc === maxCC);

console.log('=== Indicadores de mantenibilidad ===');
console.log(`Carpeta analizada ............ ${carpeta}`);
console.log(`Archivos .js ................. ${archivos.length}`);
console.log(`Líneas de código (LOC) ....... ${loc}`);
console.log(`Funciones medidas ............ ${lista.length}`);
console.log(`Complejidad ciclomática máx .. ${maxCC}  (${peor.nombre || '(anónima)'} en ${peor.archivo})`);
console.log(`Complejidad ciclomática media  ${media}`);
console.log(`Función más larga (líneas) ... ${maxLin}`);
console.log(`Advertencias ESLint (total) .. ${total}`);
for (const [regla, n] of Object.entries(porRegla).sort((a, b) => b[1] - a[1])) {
  console.log(`  - ${regla.padEnd(22)} ${n}`);
}
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ loc, funciones: lista.length, maxCC, media, maxLin, total, porRegla, archivos: archivos.length }));
}
