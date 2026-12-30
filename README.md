# Chave Forte

**Senha forte não se inventa de cabeça: se gera com aleatoriedade de verdade.**

Gerador e analisador de senhas que roda inteiramente no navegador — nada é armazenado, enviado ou registrado.

![Chave Forte](assets/previa.svg)

## Demonstração

▶ [Acessar o Chave Forte](https://isabellyyvitoria.github.io/senha/)

## 01 · O problema

A maioria das contas invadidas não cai por falha do sistema: cai por senha curta, reutilizada ou previsível — nome, aniversário, `senha123`. Ao mesmo tempo, muita gente tem medo de usar geradores online porque não sabe para onde a senha gerada vai. Eu queria uma ferramenta que resolvesse os dois lados: gerar senhas realmente fortes e deixar claro, no código e na interface, que nada sai do aparelho da pessoa.

## 02 · O que eu construí

Uma aplicação web com duas ferramentas:

- **Gerador** de senhas aleatórias (8 a 64 caracteres, tipos configuráveis, opção de evitar caracteres ambíguos) e de **frases-senha** com palavras em português, separador, capitalização, número e símbolo opcionais.
- **Analisador** que estima a força de uma senha digitada, aponta padrões fracos e sugere correções — sem guardar a senha em lugar nenhum.

A geração usa a aleatoriedade segura do navegador (Web Crypto, `crypto.getRandomValues`) com amostragem por rejeição, para nenhum caractere sair favorecido. Cada tipo selecionado aparece pelo menos uma vez, e o resultado é embaralhado com a mesma fonte segura.

## Funcionalidades

- Senhas aleatórias com comprimento e conjuntos de caracteres configuráveis.
- Frases-senha com 3 a 10 palavras de uma lista em português.
- Geração em lote (até 20) com botão de copiar e opção de ocultar.
- Entropia estimada em bits, com nível de força.
- Tempo estimado de quebra por força bruta em três cenários declarados: ataque online com limite de tentativas, offline com hash lento (bcrypt) e offline com hash rápido em GPU.
- Analisador com pontuação de 0 a 100 e detecção de: senhas comuns, padrão de teclado, sequência previsível, repetição, ano, senha só de números e palavra única.
- Regras práticas de proteção (comprimento, senha única por serviço, gerenciador, verificação em duas etapas).
- Tema claro e escuro, interface responsiva e acessível por teclado.

## Como funciona, parte por parte

1. A pessoa escolhe senha aleatória ou frase-senha e ajusta as opções.
2. O navegador gera o resultado localmente, com aleatoriedade criptográfica.
3. A entropia é calculada a partir do tamanho do conjunto de caracteres (ou da lista de palavras) e do comprimento.
4. Os tempos de quebra são estimativas matemáticas — metade das combinações dividida pela taxa de tentativas de cada cenário.
5. No analisador, regras explicáveis penalizam padrões conhecidos; a senha digitada existe só na memória da página e some ao limpar ou fechar a aba.

## Limitações honestas

- Entropia e tempo de quebra são **estimativas**: a proteção real depende de como cada serviço armazena a senha (hash lento ou rápido) e dos limites de tentativa que ele impõe.
- A lista de senhas comuns do analisador é enxuta e ilustrativa; ela não substitui bases completas de vazamentos, que exigiriam consulta a um serviço externo — algo que este projeto evita de propósito para não enviar a senha a ninguém.
- Gerar uma senha forte não adianta se ela for reutilizada ou digitada em página falsa; por isso a interface reforça senha única, gerenciador e verificação em duas etapas.

## Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| HTML | Estrutura e conteúdo da interface |
| CSS | Identidade visual vinho e dourado, temas e responsividade |
| JavaScript | Geração, análise de entropia e comportamento da interface |
| Web Crypto API | Aleatoriedade segura para gerar as senhas |
| Clipboard API | Copiar a senha gerada |
| Git e GitHub | Controle de versão e organização do código |

Sem frameworks e sem etapa de build: `index.html`, `style.css` e `script.js` separados, cada arquivo com sua responsabilidade. Nenhum dado é salvo em `localStorage` ou enviado pela rede.

## Estrutura do projeto

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura e conteúdo da interface |
| `style.css` | Estilização, temas e adaptação ao celular |
| `script.js` | Núcleo de geração/análise e comportamento da interface |
| `tests/senha.test.mjs` | Testes automatizados do núcleo |
| `assets/previa.svg` | Faixa de apresentação do projeto |
| `README.md` | Documentação do projeto |

## Testes

Os testes automatizados foram executados com sucesso: **24 verificações aprovadas**, cobrindo comprimento, garantia de tipos, caracteres ambíguos, unicidade das gerações, formato da frase-senha, cálculo de entropia, detecção de padrões fracos e estimativas de tempo de quebra.

```bash
node tests/senha.test.mjs
```

## Minha participação

O projeto faz parte de uma coleção independente de aplicações úteis ligadas a Redes de Computadores e Segurança da Informação. Depois de monitorar serviços e interpretar registros, o Chave Forte cuida da porta de entrada de tudo isso: a credencial. A decisão central foi privacidade por construção — se a ferramenta promete proteger senhas, ela não pode ser mais um lugar onde a senha fica guardada.

## Desenvolvedora

**Isabelly Santos**

Técnica em Redes de Computadores e fundadora do TIABC Vagas, com interesse em infraestrutura, Segurança da Informação, Cloud Computing e Ciência de Dados.

[LinkedIn](https://www.linkedin.com/in/isabellysvantos) · [GitHub](https://github.com/isabellyyvitoria)

---

Projeto independente desenvolvido por Isabelly Santos.
