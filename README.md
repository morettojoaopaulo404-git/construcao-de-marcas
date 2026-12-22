# Construção de marcas

Skill para o Claude que planeja, idealiza e constrói marcas, empresas, produtos e designs novos, do diagnóstico à apresentação final.

## O que ela faz

| Fase | Resultado |
|---|---|
| 1. Verdade e mercado | Dor, desejo, sinais de demanda e códigos da categoria |
| 2. Estratégia | Posicionamento, palavra dona, oferta e arquitetura |
| 3. Plataforma | Promessa, personalidade e história |
| 4. Identidade verbal | Nome, voz, slogan |
| 5. Identidade visual | Logo em SVG, cor, tipografia, sistema |
| 6. Experiência | Pontos de contato e ritual |
| 7. Lançamento | Plano de 90 dias |
| 8. Entrega | Testes, apresentação e manual |

Há um **modo rápido**, para uma primeira versão em uma conversa, e um **modo completo**, com um portão de qualidade em cada fase.

## Como usar

Peça normalmente:

- "Tive uma ideia de negócio, me ajuda a criar a marca."
- "Vamos lançar uma linha nova. Como posicionar e chamar?"
- "Quero renovar o logo sem perder o que os clientes já conhecem."

## Instalar

**No claude.ai:** compacte a pasta `skills/construcao-de-marcas` em zip e envie na área de Skills.

**No Claude Code**:

```
/plugin marketplace add morettojoaopaulo404-git/construcao-de-marcas
```

```
/plugin install construcao-de-marcas@construcao-de-marcas
```

## Estrutura

```
skills/construcao-de-marcas/
├── SKILL.md        o método e os portões
├── references/     guias lidos só quando a fase pede
│   └── pesquisa/   quatro dossiês com as fontes
├── scripts/        medidor de contraste de cores
└── evals/          três casos de teste
```

## Limites

- Registro no INPI, domínio, redes, impostos e licenças saem marcados como "a checar". A skill não substitui advogado, agente de marcas ou contador.
- Imagens e vídeos dependem de ferramentas conectadas, algumas com custo.
