# Correção focada de glob — 10 de dezembro de 2026

## Escopo e procedência

Este projeto é um demo React/Redux de despesas, não uma carteira cripto. A manutenção corrige as dependências minimatch e brace-expansion, sem migrar React/CRA, alterar código de produção, atualizar o requisito Node 16, fazer redeploy ou publicar no GitHub.

- Remoto oficial conferido: https://github.com/imsamuelcovalero/Project-Metawallet.git; branch padrão main, commit `43c14030ceef3c9870d519df160fca43a7f888cf`.
- Clone isolado: `/mnt/dados-linux/outros/Freelances/Project-Metawallet-security`.
- Branch local: `security/minimatch-maintenance-2026-12-10`.
- Os checkouts legados em `/home/samuel/Documentos/Modulo2/Vercel/Project-Metawallet` e `/home/samuel/Documentos/Modulo2/projetos/06-sd-020-a-project-trybewallet` apontam ao antigo holygato/Project-Trybewallet e contêm alterações locais; foram somente inspecionados e preservados. Os backups correspondentes também não foram editados.
- Portfólio, Project-Private-Media e web-scraper não foram alterados.

## Diagnóstico e ajuste mínimo

A cadeia fixa era react-scripts 3.4.3 → react-dev-utils 10.2.1 → recursive-readdir 2.2.2 → **minimatch 3.0.4**. Havia também minimatch **3.1.2** na raiz e brace-expansion **1.1.11**, compartilhado pelas cópias de minimatch. Atualizar apenas a cópia principal não eliminaria o pin transitivo 3.0.4.

Adicionado um único override localizado em package.json:

```json
"overrides": {
  "recursive-readdir": {
    "minimatch": "3.1.5"
  }
}
```

O lockfile v2 mantém as duas cópias de minimatch, agora **3.1.5**, e brace-expansion **1.1.22**. Nenhum pacote foi adicionado ou removido da árvore do lockfile; só esses três registros tiveram versão/integridade atualizadas, tanto em packages quanto na representação dependencies do lock v2. CRA, React, recursive-readdir e dependências diretas permanecem nas versões anteriores. Não há override global ou troca de major de glob.

O npm update no projeto legado tentou remover peers e normalizar metadados não relacionados. Esse resultado foi descartado. Os registros-alvo foram atualizados com tarballs e integridades do registro npm oficial, preservando o restante do lockfile; a consistência foi verificada por npm ci e resolução efetiva dos módulos instalados.

Advisories atuais incluem minimatch <3.0.5, <3.1.3 e <3.1.4, além de avisos de brace-expansion que exigem patches posteriores a 1.1.12. Por isso não se limitou a corrigir minimatch 3.0.4 ou instalar brace-expansion 1.1.12.

## Instalação e validação

Ambiente: Node **22.17.1**, npm **10.9.2**, instalado somente no clone isolado. O projeto declara Node 16 e engine-strict=true; Node 16 não foi instalado nem usado por estar fora de suporte. O npm moderno também encontra conflito de peers preexistente na cadeia de lint/CRA. As exceções foram passadas **apenas nos comandos**, sem mudar .npmrc ou configurações globais:

```sh
npm ci --ignore-scripts --engine-strict=false --legacy-peer-deps --no-audit
CI=true npm test -- --watchAll=false --runInBand
NODE_OPTIONS=--openssl-legacy-provider npm run build
BROWSER=none HOST=127.0.0.1 PORT=3010 NODE_OPTIONS=--openssl-legacy-provider npm start
npm audit --json
```

O npm start deve ser executado com stdin/terminal aberto: CRA 3 encerra o servidor quando stdin fecha. O flag OpenSSL permite a ferramenta Webpack antiga funcionar no Node suportado; é limitado a esse processo de desenvolvimento/build e não foi gravado no projeto. Para honrar overrides, usar npm com suporte a essa funcionalidade (validado com npm 10.9.2).

Resultados:

- **Instalação npm ci passou**, sem executar scripts de instalação das dependências.
- Resolução instalada confirmou minimatch 3.1.5 na raiz e via recursive-readdir, e brace-expansion 1.1.22.
- **2 suites / 2 testes passaram** com o runner CRA existente. O teste funcional usa App real, Redux, rotas e componentes: login sintético, seleção de moedas, inclusão de despesa, conversão para BRL e exclusão. Fetch é substituído por resposta local; nenhuma API de câmbio real foi consultada.
- O smoke de dependências usa arquivos temporários e padrões normais para verificar recursive-readdir, minimatch e brace-expansion. Não contém exploit, padrão malicioso, benchmark de ReDoS ou reprodução de vulnerabilidade.
- **Build de produção compilou com sucesso** e manteve saída em build/. Aviso de Browserslist desatualizado permaneceu, sem atualizar essa cadeia fora do escopo.
- **npm start compilou com sucesso** em 127.0.0.1:3010; HTTP GET retornou 200, elemento root e referências aos scripts do bundle. O servidor foi encerrado ao final.
- O navegador conectado ficou indisponível; não foi confirmada a renderização visual/manual no Chrome. O fluxo funcional foi coberto em jsdom com API simulada.
- git diff --check passou. Não foi feita migração nem execução de deploy.

## Auditoria completa e risco residual

| Estado | Baixos | Moderados | Altos | Críticos | Total de pacotes sinalizados |
|---|---:|---:|---:|---:|---:|
| Antes | 8 | 155 | 59 | 13 | 235 |
| Depois | 8 | 155 | 56 | 13 | 232 |

**minimatch, brace-expansion e recursive-readdir não aparecem mais na auditoria como vulneráveis.** Isso não significa que o aplicativo inteiro esteja sem alertas. Continuam 232 pacotes sinalizados na árvore legada, inclusive 13 críticos, conforme npm audit completo em 2026-12-10. Essas contagens incluem ferramentas que o projeto declara em dependencies; não provam exposição de todos os caminhos no bundle final.

Resolver o conjunto residual exige uma manutenção separada do CRA e demais dependências antigas, fora desta correção focada. Não foi usado npm audit fix --force nem aceito downgrade sugerido pelo audit para fazer a contagem cair artificialmente. Node 16 continua sendo requisito declarado legado, não uma recomendação de ambiente seguro para retomada.

## Estado remoto

As mudanças estão somente em commit local revisável. Não houve push, PR, merge, deploy ou alteração de configuração do GitHub. Portanto esta correção **não encerrou alertas remotos**.

A tentativa de consultar a API Dependabot deste repositório retornou HTTP 403, com mensagem indicando alertas desabilitados e também falta de escopo admin:repo_hook. Não foi possível confirmar o inventário remoto nem concluir apenas dessa resposta se a causa é configuração ou permissão. Nenhuma permissão foi ampliada, nenhum alerta foi dispensado e nenhuma configuração de segurança foi alterada.

## Fontes e evidências

- https://github.com/advisories/GHSA-f8q6-p94x-37v3 — minimatch antigo.
- https://github.com/advisories/GHSA-23c5-xmqv-rm74 — minimatch corrigido a partir de 3.1.4 na série 3; patch 3.1.5 escolhido na mesma série.
- https://github.com/advisories/GHSA-v6h2-p8h4-qcjw — brace-expansion; auditoria consultada inclui outros avisos posteriores.
- Versões, dependências e integridades de minimatch 3.1.5 e brace-expansion 1.1.22 foram consultadas no registro oficial npm.

Logs locais desta sessão: /tmp/metawallet-ci.log, /tmp/metawallet-test.log, /tmp/metawallet-build.log. Auditorias completas em /tmp/metawallet-audit-before.json e /tmp/metawallet-audit-after.json. Esses arquivos temporários não entram no commit; os testes e comandos acima permitem reproduzir a validação.
