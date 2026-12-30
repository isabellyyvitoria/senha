import assert from "node:assert";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { gerarSenha, gerarFrase, entropiaGerador, analisarSenha, tempoEstimado, montarPool, PALAVRAS } = require("../script.js");

let total = 0;
function ok(cond, nome) { assert.ok(cond, nome); total++; console.log("✓", nome); }

const padrao = { comprimento: 16, minusculas: true, maiusculas: true, numeros: true, simbolos: true };
const senha = gerarSenha(padrao);
ok(senha.length === 16, "gera no comprimento pedido");
ok(/[a-z]/.test(senha) && /[A-Z]/.test(senha) && /[0-9]/.test(senha) && /[^A-Za-z0-9]/.test(senha), "garante um de cada tipo selecionado");
ok(gerarSenha({ comprimento: 64, minusculas: true }).length === 64, "respeita comprimento máximo da interface");
ok(/^[0-9]+$/.test(gerarSenha({ comprimento: 12, numeros: true })), "só números quando só números está ativo");
const semAmbiguos = gerarSenha({ ...padrao, comprimento: 48, evitarAmbiguos: true });
ok(!/[Il1O0]/.test(semAmbiguos), "evita caracteres ambíguos quando pedido");
assert.throws(() => gerarSenha({ comprimento: 16 }), /ao menos um tipo/); total++; console.log("✓ recusa gerar sem nenhum tipo selecionado");
ok(new Set(Array.from({ length: 50 }, () => gerarSenha(padrao))).size === 50, "50 gerações sem repetição");

const frase = gerarFrase({ palavras: 5, separador: "-", capitalizar: true, numero: true, simbolo: true });
ok(/^[A-Z][a-z]+(-[A-Z][a-z]+){4}-\d{1,2}[!@#$%&*?]$/.test(frase), "frase-senha no formato capitalizado com número e símbolo");
ok(gerarFrase({ palavras: 4, separador: "." }).split(".").length === 4, "frase-senha respeita quantidade e separador");
ok(PALAVRAS.length >= 60, "lista de palavras com tamanho útil");

ok(Math.round(entropiaGerador(padrao)) > 100, "entropia de senha 16 completa acima de 100 bits");
ok(entropiaGerador({ modo: "frase", palavras: 6, numero: true }) > entropiaGerador({ modo: "frase", palavras: 4 }), "mais palavras = mais entropia");
ok(montarPool({ minusculas: true, numeros: true }).length === 36, "pool soma os conjuntos ativos");

const fraca = analisarSenha("senha123");
ok(fraca.pontos <= 10 && fraca.nivel === "Fraca", "senha comum recebe pontuação mínima");
ok(analisarSenha("qwerty2024!").problemas.some((p) => p.includes("teclado")), "detecta padrão de teclado");
ok(analisarSenha("Abcdefgh1!").problemas.some((p) => p.includes("sequência")), "detecta sequência previsível");
ok(analisarSenha("aaaaBBBB1111").problemas.some((p) => p.includes("repetido")), "detecta repetição");
ok(analisarSenha("12345678").problemas.some((p) => p.includes("Só números")), "detecta senha só de números");
const forte = analisarSenha("Xk9#mQ2$vL8!pR4&");
ok(forte.pontos >= 80 && forte.nivel === "Excelente", "senha longa e variada é excelente");
ok(analisarSenha("").pontos === 0, "senha vazia pontua zero");
ok(analisarSenha("cavalo").problemas.some((p) => p.includes("palavra única")), "detecta palavra única curta");

ok(tempoEstimado(20, 1e10) === "menos de 1 segundo", "entropia baixa quebra instantâneo em GPU");
ok(tempoEstimado(110, 1e10).includes("anos"), "entropia alta leva anos mesmo em GPU");
ok(tempoEstimado(60, 100).includes("anos"), "online com limite demora muito mais");

console.log(`\n${total} verificações aprovadas.`);
