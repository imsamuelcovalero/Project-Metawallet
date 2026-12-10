# Manutenção de dependências — 10 de dezembro de 2026

Estado final local: **npm audit completo com zero vulnerabilidades conhecidas**, incluindo desenvolvimento. A remoção do CRA e migração para Vite foi explicitamente autorizada após a primeira correção focada. Este é um demo React/Redux de despesas, não uma carteira cripto nem um serviço de autenticação real.

## Procedência e isolamento

- Remoto oficial: https://github.com/imsamuelcovalero/Project-Metawallet.git. Main original conferida em `43c14030ceef3c9870d519df160fca43a7f888cf`.
- Trabalho: `/mnt/dados-linux/outros/Freelances/Project-Metawallet-security`, branch local `security/minimatch-maintenance-2026-12-10`.
- Os checkouts antigos sob `/home/samuel/Documentos/Modulo2/Vercel/Project-Metawallet` e `/home/samuel/Documentos/Modulo2/projetos/06-sd-020-a-project-trybewallet` apontavam ao nome antigo e continham alterações locais. Foram preservados, assim como os backups.
- Portfólio, Project-Private-Media e web-scraper não foram alterados.
- Apenas commits locais revisáveis; sem push, PR, merge, alteração de configuração do GitHub ou deploy.

## Resultado final

| Etapa | Total de pacotes sinalizados | Críticos |
|---|---:|---:|
| Main original, CRA 3 | 235 | 13 |
| Correção focada local de minimatch/brace-expansion (`87d42ad`) | 232 | 13 |
| Verificação intermediária com CRA 5 | 65 | 0 |
| Migração final para Vite | **0** | **0** |

A primeira etapa corrigia minimatch 3.0.4 fixado por react-scripts → react-dev-utils → recursive-readdir, a cópia principal 3.1.2 e brace-expansion 1.1.11. A etapa intermediária confirmou que CRA 5 ainda fixava bibliotecas antigas. Não foram usados overrides incompatíveis ou react-scripts 0.0.0 para esconder o problema: a cadeia antiga foi removida na migração autorizada.

O lockfile final não contém react-scripts nem recursive-readdir. As bibliotecas de glob presentes nas ferramentas atuais são minimatch **11.0.12** e brace-expansion **5.1.4**, resolvidas normalmente, sem overrides. O audit final está em [maintenance/audit-final.json](maintenance/audit-final.json).

## Alterações e compatibilidade

- **Vite 8.4.2**, **Vitest 5.1.2**, **ESLint 10.16.0** e **jsdom 27.4.0** substituem CRA/Jest/presets antigos. Não há mais dependência de Webpack ou do servidor antigo do CRA.
- **Node >=22.12.0 e npm >=10** substituem o requisito legado Node 16. Validação feita em Node 22.17.1/npm 10.9.2. engine-strict permanece habilitado em .npmrc; os comandos finais não precisam de --engine-strict=false, --legacy-peer-deps ou --openssl-legacy-provider.
- Mantidos React/ReactDOM na série **16** (16.14.0), Redux **4.2.1**, React Redux **7.2.9**, Redux Thunk **2.4.2** e Styled Components **5.3.11**. React Router passou de 5.2.0 para **5.3.4**, preservando Switch, Route e as rotas `/` e `/carteira`.
- Redux DevTools mudou do pacote depreciado redux-devtools-extension para **@redux-devtools/extension 4.0.1**; apenas o import da store mudou.
- Arquivos que contêm JSX foram renomeados de .js para .jsx. O runtime JSX automático é compatível com React 16.14; imports React sem uso foram removidos. A lógica de despesas, conversão, edição e exclusão não foi reescrita.
- A entrada HTML fica em index.html, com referência a src/index.jsx. Os assets públicos continuam em public/. A saída de produção permanece **build/**, com target es2020. O browserslist específico do CRA foi removido.
- Scripts: `npm start` (localhost:3000), `npm run build`, `npm run preview` (conferência do build existente), `npm test`, `npm run test:watch`, `npm run lint`. `eject` foi removido por ser específico do CRA.
- Bootstrap não era importado pela aplicação e foi removido; os estilos continuam em CSS/Styled Components. Ferramentas/configurações antigas de Stylelint/Trybe, shims e mocks desnecessários foram removidos. O lint usa o preset recomendado do ESLint com parsing JSX; regras estilísticas específicas do preset Trybe não foram transportadas.
- Testes usam os matchers jest-dom **6.9.1** para Vitest; 6.10.0 foi evitado por estar depreciado pelo mantenedor como release incompatível. MutationObserver e localStorage nativos do jsdom substituem os shims antigos.
- O helper local de service worker foi adaptado para import.meta.env. Continua sendo chamado somente unregister(); não há geração/ativação de PWA nesta migração.

## Validação final

Comandos executados, sem flags de exceção:

```sh
npm ci --ignore-scripts --no-audit
npm test
npm run build
npm run lint
npm audit --json
npm start -- --port 3010 --strictPort
```

- Instalação limpa: passou; o hash do lockfile permaneceu igual após npm ci e os checks. Scripts de instalação de dependências não foram executados.
- **2 testes funcionais passaram** em Vitest/jsdom. Cobrem login sintético e validação de formulário, navegação para despesas, inclusão, conversão BRL, edição e exclusão. A API de câmbio é substituída por dados locais; nenhum dado ou credencial real foi usado.
- O smoke antigo específico de recursive-readdir foi removido porque a dependência e sua cadeia deixaram de existir. A cobertura funcional do demo foi mantida e ampliada com edição de despesas e entradas inválidas.
- Build de produção: passou, gerando build/. Lint: passou sem erros ou avisos.
- npm start: servidor Vite iniciou em 127.0.0.1:3010. Chrome exibiu a tela de login com título MetaWallet e os assets; entradas sintéticas habilitaram Entrar. Não foi submetido o formulário no navegador para evitar consulta à API real; o restante do fluxo foi testado com mock.
- Auditoria completa: **0 baixas, 0 moderadas, 0 altas, 0 críticas**.
- git diff --check passou. O servidor de teste foi encerrado.

Logs locais desta sessão: /tmp/metawallet-final-ci.log, /tmp/metawallet-final-test.log, /tmp/metawallet-final-build.log e /tmp/metawallet-final-lint.log. Não entram no commit; os comandos acima permitem reproduzir a validação. Só o resultado final compacto do audit é versionado.

## Limites e estado remoto

A validação não cobre a disponibilidade/resposta atual da API de câmbio real, todo comportamento visual em outros navegadores ou um deploy Vercel. Antes de uma futura publicação com deploy, conferir preset, runtime e comando de build da hospedagem; esta rodada não alterou nem acionou essa configuração. O requisito Node antigo, a opção eject e flags específicas de CRA deixaram de fazer parte do fluxo suportado.

Zero no npm audit significa ausência de advisories conhecidos reportados para o lockfile na data da verificação, não uma garantia de segurança de toda a aplicação, do Node instalado, do navegador ou da hospedagem.

O Dependabot remoto não recebeu esta correção, porque nada foi publicado. A consulta anterior da API retornou HTTP 403 com referências a alertas desabilitados e escopo insuficiente; não é possível confirmar o estado remoto por essa resposta. Nenhuma permissão foi ampliada nem alerta dispensado manualmente.

## Referências

- https://vite.dev/guide/
- https://vitest.dev/guide/
- https://github.com/advisories/GHSA-f8q6-p94x-37v3
- https://github.com/advisories/GHSA-23c5-xmqv-rm74
- https://github.com/advisories/GHSA-v6h2-p8h4-qcjw

Versões, engines e peers foram consultados no registro npm oficial antes das escolhas. Os históricos de CRA 3/5 são contexto de manutenção; o estado final relevante para revisão é o lockfile atual com Vite.
