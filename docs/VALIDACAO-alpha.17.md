# Validação — alpha.17

- 114 testes Node aprovados: 107 casos anteriores (expectativas de schema atualizadas) e 7 novos para backup, integridade, proteção de GPS, fotos, lembretes, releases e importação de orçamento.
- 3 testes Python simulados de empacotamento aprovados; não são APKs reais.
- A instalação npm offline não disponibilizou as dependências; build web, Android, teste real da restauração Dexie, seleção/download de arquivos, fotos, consulta GitHub e GPS no aparelho continuam pendentes.
- Versão 0.1.0-alpha.17, versionCode 17, schema 14, SDK 36. Não houve alteração de assinatura, ícone, domínios ou ABI.
- Pendências funcionais: cartografia offline, conversão integral dos backups antigos, avisos Android em segundo plano, instalação automática do APK e refatoração. Backup com trajeto aberto recusado; não inclui fila GPS pendente. Foto por entrada limitada a 240 mil caracteres; limite global de base mantido em 8 milhões de caracteres. A central de updates precisa de conexão e repositório público acessível.
- Próxima: alpha.18 — modularizar App.vue e domínio, revisar interface e regressões; não ativar sincronização online.
