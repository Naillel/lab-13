#!/usr/bin/env node
import { parseArgs, styleText } from "node:util";
import { readFile, writeFile } from "node:fs/promises";
import { argv, exit } from "node:process";

// ── Ayuda ────────────────────────────────────────────────────────────────────
const showHelp = () => {
  console.log(`
${styleText(["bold", "cyan"], "analizar.js")} — Analiza un archivo de texto

${styleText("yellow", "Uso:")}
  node analizar.js --file <ruta>  [--output <ruta>]
  node analizar.js -f <ruta>      [-o <ruta>]

${styleText("yellow", "Opciones:")}
  ${styleText("green", "-f, --file")}    Ruta del archivo de texto a analizar  (obligatorio)
  ${styleText("green", "-o, --output")}  Ruta del archivo donde guardar el resumen (opcional)
  ${styleText("green", "-h, --help")}    Muestra este mensaje y finaliza
`);
};

// ── Parsear argumentos ────────────────────────────────────────────────────────
const { values } = parseArgs({
  args: argv.slice(2),
  options: {
    file:   { type: "string",  short: "f" },
    output: { type: "string",  short: "o" },
    help:   { type: "boolean", short: "h" },
  },
  strict: false,
});

if (values.help || !values.file) {
  showHelp();
  exit(0);
}

// ── Leer archivo ──────────────────────────────────────────────────────────────
let contents;
try {
  contents = await readFile(values.file, { encoding: "utf-8" });
} catch (err) {
  console.error(styleText("red", `Error al leer el archivo: ${err.message}`));
  exit(1);
}

// ── Análisis ──────────────────────────────────────────────────────────────────
const lines = contents.split("\n").length;
const words = contents.trim() === "" ? 0 : contents.trim().split(/\s+/).length;
const chars = contents.length;

// ── Salida en consola ─────────────────────────────────────────────────────────
console.log();
console.log(styleText(["bold", "cyan"], "📄 Resultado del análisis"));
console.log(styleText("cyan", `   Archivo : ${values.file}`));
console.log();
console.log(`   ${styleText("green",   "Líneas    :")} ${styleText(["bold", "white"], String(lines))}`);
console.log(`   ${styleText("yellow",  "Palabras  :")} ${styleText(["bold", "white"], String(words))}`);
console.log(`   ${styleText("magenta", "Caracteres:")} ${styleText(["bold", "white"], String(chars))}`);
console.log();

// ── Guardar resumen (opcional) ────────────────────────────────────────────────
if (values.output) {
  const summary =
    `Análisis de: ${values.file}\n` +
    `Líneas    : ${lines}\n` +
    `Palabras  : ${words}\n` +
    `Caracteres: ${chars}\n`;

  try {
    await writeFile(values.output, summary, { encoding: "utf-8" });
    console.log(styleText(["green", "italic"], `✅ Resumen guardado en: ${values.output}`));
  } catch (err) {
    console.error(styleText("red", `Error al escribir el archivo de salida: ${err.message}`));
    exit(1);
  }
}
