# Validação — 0.1.0-beta.1

Base exclusiva: `UaiCicloviagem-v0.1.0-alpha.18-source.zip`. Schema 14 preservado; versão 0.1.0-beta.1, versionCode 19, SDK 36. Sem ativar serviços online. A validação anterior foi preservada em `VALIDACAO-alpha.18.md`.

- Base: 119 testes Node e 3 Python aprovados. Entrega: 123 testes Node (4 novos) e 3 Python de empacotamento simulado aprovados. Um dos novos testes simula a preparação Android duas vezes para verificar versionCode, versão, ABIs, SDK e ausência de duplicação do serviço GPS.
- Exportações locais unificadas, limite de 32 MB em bytes UTF-8 e envelope de backup validado antes de exportar. O Android usa o seletor nativo já existente no plugin UaiGps; navegador usa Blob e download convencional. Nenhuma validação física foi realizada, especialmente para arquivos grandes e cancelamento do seletor.
- Abertura do banco: falhas não são tratadas como base vazia; a tela de erro permite nova tentativa. As operações normais só aparecem após o carregamento bem-sucedido. Não foram executados testes reais de IndexedDB.
- `npm install --offline --ignore-scripts --no-audit --no-fund` falhou com ENOTCACHED para @capacitor/android. Sem dependências disponíveis, não foi possível gerar lockfile, compilar Vue/Vite ou Android/Gradle, verificar os APKs reais ou medir desempenho. A beta.1 é candidata para testes, não versão estável.

## Checklist obrigatório no dispositivo

- [ ] Compilar e publicar APKs armeabi-v7a, arm64-v8a e universal; verificar assinatura, versão e SDK.
- [ ] Instalar atualização sobre alpha.18 com a mesma assinatura, sem perda de dados.
- [ ] Abrir e cadastrar registros em modo avião, reiniciar e verificar persistência.
- [ ] Exportar backup e CSV, cancelar o seletor, escolher destino e conferir arquivo.
- [ ] Restaurar backup e recuperar o checkpoint anterior; verificar fotos e integridade.
- [ ] Testar GPS com tela apagada, pausa, retorno, exportação GPX e hodômetro.
- [ ] Testar tema, ícone, telas pequenas, atualização pelo GitHub e navegação web offline após primeiro acesso.

Pendências preexistentes: mapas cartográficos offline, importação integral de backups antigos, avisos nativos agendados, instalação automática do APK, assinatura permanente e limites finitos de armazenamento. Backups não são criptografados. Não ativar MongoDB nem autenticação nesta fase.
