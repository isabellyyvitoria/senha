"use strict";

/* Chave Forte — núcleo puro (testável) + interface.
   Nenhuma senha é armazenada: sem localStorage, sem rede, sem histórico. */

const CONJUNTOS = {
  minusculas: "abcdefghijklmnopqrstuvwxyz",
  maiusculas: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numeros: "0123456789",
  simbolos: "!@#$%^&*()-_=+[]{};:,.<>?",
};
const AMBIGUOS = "Il1O0|`'\"";
const PALAVRAS = [
  "rio","mar","sol","lua","vento","pedra","flor","casa","livro","ponte","nuvem","campo",
  "estrela","caminho","jardim","montanha","oceano","floresta","deserto","ilha","vale","lago",
  "fogo","terra","chuva","neve","aurora","horizonte","farol","porto","torre","praia","serra",
  "brisa","coral","duna","fonte","gelo","harpa","iris","jade","lima","manga","noite","oliva",
  "palma","quartzo","rosa","seda","tigre","uva","vela","zebra","ambar","bambu","cedro","delta",
  "eco","fada","garoa","hera","indigo","jasmim","kiwi","lirio","menta","nardo","onix","perola",
];
const COMUNS = [
  "123456","123456789","12345","12345678","senha","password","qwerty","abc123","111111",
  "123123","admin","letmein","welcome","monkey","dragon","football","iloveyou","sunshine",
  "princesa","futebol","brasil","mudar123","senha123","123mudar","deus","amor","feliz",
];
const TECLADO = ["qwertyuiop","asdfghjkl","zxcvbnm","1234567890","qazwsx","1q2w3e","q1w2e3"];

/* inteiro aleatório uniforme via Web Crypto (rejeição p/ não enviesar) */
function inteiroAleatorio(max, fonte) {
  const gerar = fonte || ((arr) => crypto.getRandomValues(arr));
  const limite = Math.floor(0xffffffff / max) * max;
  const arr = new Uint32Array(1);
  let valor;
  do { gerar(arr); valor = arr[0]; } while (valor >= limite);
  return valor % max;
}

function montarPool(opcoes) {
  let pool = "";
  for (const chave of Object.keys(CONJUNTOS)) {
    if (opcoes[chave]) pool += CONJUNTOS[chave];
  }
  if (opcoes.evitarAmbiguos) {
    pool = [...pool].filter((c) => !AMBIGUOS.includes(c)).join("");
  }
  return pool;
}

function gerarSenha(opcoes, fonte) {
  const comprimento = Math.max(4, Math.min(128, opcoes.comprimento || 16));
  const ativos = Object.keys(CONJUNTOS).filter((k) => opcoes[k]);
  if (!ativos.length) throw new Error("Selecione ao menos um tipo de caractere.");
  if (comprimento < ativos.length) throw new Error("Comprimento menor que os tipos selecionados.");
  const filtrar = (s) => (opcoes.evitarAmbiguos ? [...s].filter((c) => !AMBIGUOS.includes(c)).join("") : s);
  const pool = montarPool(opcoes);
  const chars = [];
  // garante ao menos um de cada tipo selecionado
  for (const chave of ativos) {
    const conjunto = filtrar(CONJUNTOS[chave]);
    chars.push(conjunto[inteiroAleatorio(conjunto.length, fonte)]);
  }
  while (chars.length < comprimento) {
    chars.push(pool[inteiroAleatorio(pool.length, fonte)]);
  }
  // embaralha (Fisher-Yates com a mesma fonte segura)
  for (let i = chars.length - 1; i > 0; i--) {
    const j = inteiroAleatorio(i + 1, fonte);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function gerarFrase(opcoes, fonte) {
  const qtd = Math.max(3, Math.min(10, opcoes.palavras || 5));
  const separador = opcoes.separador ?? "-";
  const partes = [];
  for (let i = 0; i < qtd; i++) {
    let palavra = PALAVRAS[inteiroAleatorio(PALAVRAS.length, fonte)];
    if (opcoes.capitalizar) palavra = palavra[0].toUpperCase() + palavra.slice(1);
    partes.push(palavra);
  }
  let frase = partes.join(separador);
  if (opcoes.numero) frase += separador + inteiroAleatorio(100, fonte);
  if (opcoes.simbolo) frase += "!@#$%&*?"[inteiroAleatorio(8, fonte)];
  return frase;
}

function entropiaGerador(opcoes) {
  if (opcoes.modo === "frase") {
    const qtd = Math.max(3, Math.min(10, opcoes.palavras || 5));
    let bits = qtd * Math.log2(PALAVRAS.length);
    if (opcoes.numero) bits += Math.log2(100);
    if (opcoes.simbolo) bits += Math.log2(8);
    return bits;
  }
  const pool = montarPool(opcoes);
  if (!pool) return 0;
  return (opcoes.comprimento || 16) * Math.log2(pool.length);
}

function classesPresentes(senha) {
  return {
    minusculas: /[a-zà-ÿ]/.test(senha),
    maiusculas: /[A-ZÀ-Þ]/.test(senha),
    numeros: /[0-9]/.test(senha),
    simbolos: /[^A-Za-zÀ-ÿ0-9\s]/.test(senha),
    espacos: /\s/.test(senha),
  };
}

function tamanhoPool(senha) {
  const c = classesPresentes(senha);
  let pool = 0;
  if (c.minusculas) pool += 26;
  if (c.maiusculas) pool += 26;
  if (c.numeros) pool += 10;
  if (c.simbolos) pool += 32;
  if (c.espacos) pool += 1;
  return pool;
}

function temSequencia(senha) {
  const s = senha.toLowerCase();
  for (let i = 0; i + 2 < s.length; i++) {
    const a = s.charCodeAt(i), b = s.charCodeAt(i + 1), c = s.charCodeAt(i + 2);
    if ((b === a + 1 && c === b + 1) || (b === a - 1 && c === b - 1)) return true;
  }
  return false;
}

function temPadraoTeclado(senha) {
  const s = senha.toLowerCase();
  return TECLADO.some((linha) => {
    for (let i = 0; i + 3 <= linha.length; i++) {
      if (s.includes(linha.slice(i, i + 4))) return true;
    }
    return false;
  });
}

function analisarSenha(senha) {
  const problemas = [];
  const acertos = [];
  if (!senha) return { pontos: 0, nivel: "—", entropia: 0, problemas, acertos, classes: classesPresentes("") };
  const classes = classesPresentes(senha);
  const qtdClasses = [classes.minusculas, classes.maiusculas, classes.numeros, classes.simbolos].filter(Boolean).length;
  const pool = tamanhoPool(senha);
  let entropia = pool ? senha.length * Math.log2(pool) : 0;

  const minuscula = senha.toLowerCase();
  const comum = COMUNS.some((c) => minuscula === c || minuscula.startsWith(c));
  const repeticao = /(.)\1\1/.test(senha);
  const sequencia = temSequencia(senha);
  const teclado = temPadraoTeclado(senha);
  const ano = /(19|20)\d{2}/.test(senha);
  const soNumeros = /^\d+$/.test(senha);
  const palavraUnica = /^[A-Za-zÀ-ÿ]+$/.test(senha) && senha.length < 16;

  if (comum) { problemas.push("Começa com uma senha muito comum e conhecida."); entropia = Math.min(entropia, 12); }
  if (senha.length < 8) problemas.push("Curta demais: menos de 8 caracteres.");
  else if (senha.length < 12) problemas.push("Comprimento razoável, mas 12+ caracteres protege bem mais.");
  else acertos.push("Bom comprimento (12 ou mais caracteres).");
  if (qtdClasses >= 3) acertos.push("Mistura três ou mais tipos de caractere.");
  else problemas.push("Pouca variedade de caracteres (misture letras, números e símbolos).");
  if (repeticao) { problemas.push("Tem caractere repetido três ou mais vezes seguidas."); entropia *= 0.85; }
  if (sequencia) { problemas.push("Tem sequência previsível (ex.: abc ou 321)."); entropia *= 0.8; }
  if (teclado) { problemas.push("Tem padrão de teclado (ex.: qwerty ou asdf)."); entropia *= 0.7; }
  if (ano) { problemas.push("Contém um ano, que é fácil de adivinhar."); entropia *= 0.9; }
  if (soNumeros) problemas.push("Só números: o espaço de combinações é pequeno.");
  if (palavraUnica) problemas.push("Parece uma palavra única; frases com várias palavras são mais fortes.");

  let pontos = Math.round(Math.max(0, Math.min(100, entropia * 1.1)));
  if (comum) pontos = Math.min(pontos, 10);
  const nivel = pontos < 30 ? "Fraca" : pontos < 55 ? "Razoável" : pontos < 80 ? "Forte" : "Excelente";
  return { pontos, nivel, entropia: Math.round(entropia), problemas, acertos, classes };
}

/* tempo estimado p/ testar metade das combinações, em cenários declarados */
function tempoEstimado(entropiaBits, tentativasPorSegundo) {
  if (!entropiaBits) return "instantâneo";
  const segundos = Math.pow(2, entropiaBits - 1) / tentativasPorSegundo;
  if (segundos < 1) return "menos de 1 segundo";
  const unidades = [
    ["ano", 365.25 * 24 * 3600], ["dia", 24 * 3600], ["hora", 3600], ["minuto", 60], ["segundo", 1],
  ];
  for (const [nome, tamanho] of unidades) {
    if (segundos >= tamanho) {
      const valor = segundos / tamanho;
      if (nome === "ano" && valor > 1e6) return "milhões de anos";
      const texto = valor >= 100 ? Math.round(valor).toLocaleString("pt-BR") : valor.toFixed(1).replace(".", ",");
      return `${texto} ${nome}${valor >= 2 ? "s" : ""}`;
    }
  }
  return "menos de 1 segundo";
}

const CENARIOS = [
  { rotulo: "Ataque online com limite de tentativas", taxa: 100 },
  { rotulo: "Ataque offline com hash lento (bcrypt)", taxa: 1e4 },
  { rotulo: "Ataque offline com hash rápido (GPU)", taxa: 1e10 },
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { gerarSenha, gerarFrase, entropiaGerador, analisarSenha, tempoEstimado, montarPool, inteiroAleatorio, PALAVRAS, CENARIOS };
}

/* ---------------- interface ---------------- */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  let modo = "senha";
  let visivel = true;

  function opcoesAtuais() {
    return {
      modo,
      comprimento: Number($("comprimento").value),
      minusculas: $("opt-minusculas").checked,
      maiusculas: $("opt-maiusculas").checked,
      numeros: $("opt-numeros").checked,
      simbolos: $("opt-simbolos").checked,
      evitarAmbiguos: $("opt-ambiguos").checked,
      palavras: Number($("palavras").value),
      separador: $("separador").value,
      capitalizar: $("opt-capitalizar").checked,
      numero: $("opt-numero-frase").checked,
      simbolo: $("opt-simbolo-frase").checked,
    };
  }

  function gerar() {
    const opcoes = opcoesAtuais();
    const quantidade = Math.max(1, Math.min(20, Number($("quantidade").value) || 1));
    const lista = $("lista-geradas");
    lista.innerHTML = "";
    try {
      for (let i = 0; i < quantidade; i++) {
        const valor = modo === "frase" ? gerarFrase(opcoes) : gerarSenha(opcoes);
        const item = document.createElement("li");
        const codigo = document.createElement("code");
        codigo.textContent = visivel ? valor : "•".repeat(Math.min(valor.length, 40));
        codigo.dataset.valor = valor;
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "botao-copiar";
        botao.textContent = "Copiar";
        botao.setAttribute("aria-label", "Copiar senha gerada " + (i + 1));
        botao.addEventListener("click", async () => {
          try { await navigator.clipboard.writeText(valor); botao.textContent = "Copiada ✓"; }
          catch { botao.textContent = "Selecione e copie"; }
          setTimeout(() => (botao.textContent = "Copiar"), 2000);
        });
        item.append(codigo, botao);
        lista.appendChild(item);
      }
      $("aviso-gerador").textContent = "";
    } catch (erro) {
      $("aviso-gerador").textContent = erro.message;
    }
    atualizarEntropia(opcoes);
  }

  function atualizarEntropia(opcoes) {
    const bits = Math.round(entropiaGerador(opcoes));
    $("entropia-valor").textContent = bits + " bits";
    $("entropia-nivel").textContent = bits < 50 ? "Fraca" : bits < 75 ? "Razoável" : bits < 100 ? "Forte" : "Excelente";
    $("barra-entropia").style.width = Math.min(100, bits) + "%";
    $("cenarios").innerHTML = CENARIOS.map(
      (c) => `<li><span>${c.rotulo}</span><strong>${tempoEstimado(bits, c.taxa)}</strong></li>`
    ).join("");
  }

  function analisar() {
    const senha = $("campo-analise").value;
    const r = analisarSenha(senha);
    $("pontos").textContent = senha ? r.pontos + "/100" : "—";
    $("nivel-analise").textContent = r.nivel;
    $("entropia-analise").textContent = senha ? r.entropia + " bits (estimativa)" : "—";
    $("barra-analise").style.width = r.pontos + "%";
    $("barra-analise").dataset.nivel = r.nivel;
    const lista = $("lista-analise");
    lista.innerHTML = "";
    for (const texto of r.acertos) {
      const li = document.createElement("li"); li.className = "acerto"; li.textContent = "✓ " + texto; lista.appendChild(li);
    }
    for (const texto of r.problemas) {
      const li = document.createElement("li"); li.className = "problema"; li.textContent = "⚠ " + texto; lista.appendChild(li);
    }
    if (senha && !r.problemas.length) {
      const li = document.createElement("li"); li.className = "acerto";
      li.textContent = "✓ Nenhum padrão fraco conhecido foi encontrado.";
      lista.appendChild(li);
    }
  }

  function trocarModo(novo) {
    modo = novo;
    $("aba-senha").setAttribute("aria-selected", String(modo === "senha"));
    $("aba-frase").setAttribute("aria-selected", String(modo === "frase"));
    $("opcoes-senha").hidden = modo !== "senha";
    $("opcoes-frase").hidden = modo !== "frase";
    gerar();
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("aba-senha").addEventListener("click", () => trocarModo("senha"));
    $("aba-frase").addEventListener("click", () => trocarModo("frase"));
    $("botao-gerar").addEventListener("click", gerar);
    $("botao-visibilidade").addEventListener("click", () => {
      visivel = !visivel;
      $("botao-visibilidade").textContent = visivel ? "Ocultar" : "Mostrar";
      document.querySelectorAll("#lista-geradas code").forEach((c) => {
        c.textContent = visivel ? c.dataset.valor : "•".repeat(Math.min(c.dataset.valor.length, 40));
      });
    });
    for (const id of ["comprimento","palavras","quantidade","separador","opt-minusculas","opt-maiusculas","opt-numeros","opt-simbolos","opt-ambiguos","opt-capitalizar","opt-numero-frase","opt-simbolo-frase"]) {
      $(id).addEventListener("input", () => {
        $("comprimento-valor").textContent = $("comprimento").value;
        $("palavras-valor").textContent = $("palavras").value;
        gerar();
      });
    }
    $("campo-analise").addEventListener("input", analisar);
    $("botao-limpar-analise").addEventListener("click", () => { $("campo-analise").value = ""; analisar(); $("campo-analise").focus(); });
    $("botao-mostrar-analise").addEventListener("click", () => {
      const campo = $("campo-analise");
      campo.type = campo.type === "password" ? "text" : "password";
      $("botao-mostrar-analise").textContent = campo.type === "password" ? "Mostrar" : "Ocultar";
    });
    $("botao-tema").addEventListener("click", () => {
      const atual = document.documentElement.dataset.tema;
      document.documentElement.dataset.tema = atual === "escuro" ? "claro" : "escuro";
    });
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.dataset.tema = "escuro";
    gerar();
    analisar();
  });
}
