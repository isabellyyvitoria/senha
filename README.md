# Chave Forte

![Chave Forte](assets/previa.svg)

**Gerador e analisador de senhas**

## Demonstração

▶ [Acessar o Chave Forte](https://isabellyyvitoria.github.io/senha/)

## Contexto

Senhas previsíveis, reutilizadas ou muito curtas representam riscos para a segurança de contas e sistemas. Além disso, ferramentas de geração de senhas precisam considerar a proteção das informações utilizadas durante o processo.

## Objetivo

Desenvolver uma aplicação web capaz de gerar senhas e frases-senha com aleatoriedade criptográfica, além de analisar características de segurança de senhas informadas pelo usuário.

## Solução desenvolvida

O Chave Forte reúne duas ferramentas: um gerador configurável de senhas e frases-senha e um analisador que identifica padrões previsíveis e apresenta uma avaliação de força.

## Funcionalidades

- Geração de senhas aleatórias.
- Configuração de comprimento e conjuntos de caracteres.
- Geração de frases-senha em português.
- Geração de múltiplas senhas.
- Estimativa de entropia.
- Estimativa de tempo de quebra em diferentes cenários.
- Análise de padrões previsíveis.
- Avaliação de força com pontuação.
- Opção de copiar e ocultar resultados.

## Decisões técnicas

A geração utiliza a Web Crypto API, com `crypto.getRandomValues` e amostragem por rejeição. O processamento acontece localmente no navegador, sem envio ou armazenamento das senhas.

## Tecnologias

- HTML
- CSS
- JavaScript
- Web Crypto API
- Clipboard API
- Git e GitHub

## Testes

24 verificações automatizadas aprovadas, cobrindo comprimento, garantia de tipos, caracteres ambíguos, unicidade das gerações, formato da frase-senha, cálculo de entropia, detecção de padrões fracos e estimativas de tempo de quebra.

```bash
node tests/senha.test.mjs
```

## Limitações

As estimativas de entropia e tempo de quebra são referências matemáticas, não garantias de segurança. A lista de senhas comuns utilizada pelo analisador também é limitada.

## Resultado

Uma aplicação voltada à segurança da informação, com foco na geração de credenciais e na compreensão dos fatores que influenciam a resistência de uma senha.

## Repositório

[https://github.com/isabellyyvitoria/senha](https://github.com/isabellyyvitoria/senha)

## Estrutura

```text
senha/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── previa.svg
└── tests/
    └── senha.test.mjs
```

## Desenvolvedora

Isabelly Santos — técnica em Redes de Computadores e fundadora do TIABC Vagas.

[LinkedIn](https://www.linkedin.com/in/isabellysvantos) · [GitHub](https://github.com/isabellyyvitoria)
