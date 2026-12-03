# Validação — alpha.16

- 107 testes Node aprovados: 100 de regressão + 7 novos (repetição de lotes, GPX XML e pausas, visualização offline, antimeridiano, vazio/ponto único, mais de 1.200 pontos e simplificação visual).
- 3 testes Python de empacotamento simulado aprovados.
- Script de preparação Android: fixture de manifesto, MainActivity, Gradle e recursos; verificação de idempotência e sintaxe.
- `npm install --offline --ignore-scripts --no-audit --no-fund`: ENOTCACHED em @capacitor/android. Não houve build Vite, Gradle, compilação Java contra SDK, teste de runtime, GPS físico, WebView, SAF, permissões ou modo avião. Nenhum APK foi gerado neste ambiente. A fila e a integração foram testadas apenas na camada de regras JS, não em SQLite Android real.
- Versão 0.1.0-alpha.16, versionCode 16, schema 13, Android SDK 36, três variantes ARM/universal, ícone e identidade preservados. A API piloto não foi ampliada, integração online adiada.

## Testes físicos obrigatórios

1. Instalar APK assinado; abrir Rotas → Trajetos GPS; testar permissão negada/aceita, GPS desligado e notificações.
2. Iniciar trajeto com aplicativo aberto, apagar tela por 15 min e pedalar em local seguro. Reabrir tela, conferir fila, distância e lacunas. Pausar pela notificação e retomar; confirmar que o salto da pausa não é contabilizado.
3. Navegar para outros módulos durante o registro; voltar e conferir pontos. Forçar encerramento, reabrir e confirmar que o serviço não reinicia sozinho e pontos já gravados permanecem. Finalizar com e sem hodômetro, exportar GPX/JSON no seletor de arquivos e abrir o GPX externamente.
4. Testar modo avião, GPS com céu aberto, 1.500+ pontos, fila bloqueada, exportação de recuperação, backups, restauração e proteção contra duplicação. Medir bateria e memória. Sem mapas cartográficos ou navegação offline nesta entrega.
