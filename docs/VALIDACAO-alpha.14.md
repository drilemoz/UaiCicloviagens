# Validação — alpha.14

- 86 testes Node aprovados (74 anteriores e 12 novos: migração, correções e estornos, atomicidade, estoque, carteira, contas, transferências, duplicação e CSV).
- 3 testes Python de empacotamento simulado aprovados.
- Verificação de sintaxe JavaScript (`node --check`).
- SDK 36, versionCode 14, ARM 32/64/universal e publicação em Releases preservados; ícone da alpha.12 mantido.

Pendências: instalação offline npm falhou com ENOTCACHED (Capacitor Android); build Vite/Vue, APK, CSV na WebView, teste visual, modo avião, IndexedDB e MongoDB reais não foram validados. Atualize API/clientes juntos para schema 12. Sem secrets permanentes, workflow publica debug. O histórico de correções é local e sincronizável, não um log inviolável. O estorno corrige erro histórico; não é devolução de dinheiro nem permite estorno parcial. Compras integradas ficam bloqueadas; estornos dependentes de estoque negativo são recusados. Recuperação dos originais é parcial (ver matriz de migração). Próxima etapa: importação de backups e GPS.
