# StudyAFX

**StudyAFX** é um gerenciador de estudos de código aberto, feito para concurseiros e estudantes que precisam organizar rotina de estudo, ciclos, revisões e editais verticalizados.

Hoje o projeto roda 100% no navegador (dados salvos localmente, sem backend), mas foi estruturado desde o início para evoluir para um **SaaS** completo, com contas de usuário e sincronização em nuvem.

## ✨ Funcionalidades

- **Home** — visão geral do dia: tempo estudado, meta diária, sessões recentes e sequência de dias estudados (streak).
- **Ciclo de Estudos** — organize suas matérias em um ciclo rotativo e acompanhe o progresso.
- **Cronômetro** — cronômetro livre por matéria, com alarme sonoro ao final, e Pomodoro configurável (duração do ciclo, descanso e número de ciclos).
- **Matérias** — cadastro de matérias com área, cor e meta semanal de horas.
- **Edital** — crie editais de concursos com cargos por nível de escolaridade e um brasão/logo do órgão (ex: PRF, PF, INSS) via upload de imagem.
- **Revisões** — sistema de revisão espaçada **programada**: você agenda a matéria, o tempo de revisão e, opcionalmente, uma data. A revisão fica salva na lista de programadas até você decidir iniciar — na hora ou quando quiser. Ao iniciar, uma barra de progresso preenche até completar o tempo definido.
- **Histórico** — todas as sessões de estudo registradas, com gráfico mensal por matéria.

Todos os dados ficam salvos apenas no navegador (`localStorage`) — nada é enviado para nenhum servidor nesta versão.

## 🚀 Como rodar localmente

Não há build, dependências ou instalação — é um site estático puro (HTML, CSS e JavaScript).

1. Clone o repositório:
   ```bash
   git clone https://github.com/SEU-USUARIO/studyafx.git
   cd studyafx
   ```
2. Abra `index.html` diretamente no navegador, **ou** sirva a pasta com qualquer servidor estático (recomendado, para evitar restrições de `file://`):
   ```bash
   npx serve .
   # ou
   python3 -m http.server 8080
   ```
3. Acesse `http://localhost:8080` (ou a porta indicada).

## 📁 Estrutura do projeto

```
studyafx/
├── index.html            # Marcação da aplicação (todas as páginas/telas)
├── css/
│   └── styles.css        # Todo o estilo visual (tema escuro, componentes, grid)
└── js/
    ├── storage.js         # Camada de persistência — ver "Arquitetura" abaixo
    ├── state.js            # Estado global da aplicação e inicialização por usuário
    ├── utils.js            # Funções utilitárias (formatação de tempo/data, som de alarme)
    ├── nav.js              # Navegação entre páginas
    ├── dashboard.js        # Página Home
    ├── ciclo.js            # Página Ciclo de Estudos
    ├── cronometro.js       # Cronômetro livre + Pomodoro
    ├── materias.js         # Cadastro de matérias
    ├── edital.js           # Editais, cargos e upload de logo
    ├── revisoes.js         # Sistema de revisões programadas
    ├── historico.js        # Histórico de sessões e gráfico mensal
    ├── streak.js           # Cálculo da sequência de dias estudados
    ├── modals.js           # Controle de modais e seletor de cor
    └── main.js             # Ponto de entrada (boot da aplicação)
```

Cada arquivo `.js` corresponde a um domínio/funcionalidade específica, o que facilita localizar o que precisa ser alterado e evoluir cada parte de forma independente.

## 🏗️ Arquitetura pensada para virar SaaS

O ponto central da arquitetura é `js/storage.js`. **Todo** o app lê e grava dados através das funções `save()` e `load()` definidas ali — nenhum outro módulo acessa `localStorage` diretamente.

Isso significa que, para transformar o StudyAFX em um SaaS multiusuário com backend:

1. Implemente uma API (Node/Express, Django, Laravel, Supabase, Firebase, etc.) com autenticação de usuários.
2. Troque a implementação de `save()`/`load()` em `js/storage.js` por chamadas `fetch()` à sua API, mantendo a mesma assinatura de função.
3. Substitua o `currentUser` fixo (hoje `'local'`) pelo ID do usuário autenticado (ex: obtido de um JWT ou sessão).
4. Nenhum outro arquivo do projeto precisa mudar — dashboard, ciclo, cronômetro, matérias, edital, revisões e histórico continuam funcionando exatamente como estão, pois todos dependem apenas da interface `save/load`.

Esse desenho permite migrar de "app local" para "SaaS" sem reescrever a lógica de produto, apenas a camada de persistência e uma tela de autenticação.

## 🗺️ Roadmap sugerido

- [ ] Autenticação de usuários (login/cadastro) e sincronização em nuvem
- [ ] Backend com API REST/GraphQL substituindo o `localStorage`
- [ ] Exportação/importação de dados (JSON/CSV)
- [ ] Notificações/lembretes de revisões programadas
- [ ] Modo claro (light theme)
- [ ] Testes automatizados (unitários e end-to-end)
- [ ] Internacionalização (i18n)

Contribuições e sugestões são bem-vindas via issues e pull requests.

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua alteração (`git checkout -b minha-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona minha feature'`)
4. Envie para o seu fork (`git push origin minha-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a licença MIT — veja o arquivo [LICENSE](LICENSE) para mais detalhes.
