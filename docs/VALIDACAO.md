# Validação — alpha.10

- 51 testes Node aprovados: 44 anteriores e sete novos de hodômetro, prazos, revisões, troca paga, custo já registrado, integridade e migração. Testes antigos de migração verificam schema 8.
- Três testes Python de empacotamento simulado aprovados. `node --check` nos scripts de domínio, sincronização e Android.
- SDK 36, versionCode 10, APKs ARM 32/64 e universal, publicação em Releases e configuração de assinatura preservados.

Pendências: compilação real Vite/Vue e Android, teste visual, modo avião, IndexedDB e MongoDB reais. Dependências npm e lockfile não disponíveis localmente. Atualize API e clientes juntos para schema 8. Sem secrets permanentes o workflow continua em debug. O módulo registra uma bicicleta; leituras de hodômetro e serviços são manuais e não possuem edição/estorno nesta entrega. A mesma data pode conter várias leituras em ordem de quilometragem. Prazos são informados pelo usuário; não são recomendações técnicas nem notificações em segundo plano. A integração financeira é opcional; pagamentos já registrados devem ser anotados sem nova despesa. Não há vínculo automático com catálogo/estoque de peças. Limitações anteriores permanecem: sem GPS, mapas baixados, importador direto dos cinco apps originais e sincronização automática.

Próxima etapa proposta: inventário de bagagem, peso por compartimento, quantidade, checklist e equipamentos.
