# Validação — alpha.7

- 30 testes Node aprovados (24 anteriores, 6 novos sobre compras, catálogo, limites, comparação, migração e integridade).
- 3 testes Python de empacotamento simulado aprovados. Scripts de domínio e Android passaram em `node --check`.
- SDK 36, versionCode 7, APKs ARM 32/64 e universal, publicação em Releases e configuração de assinatura preservados.

Pendências: compilação real Vite/Vue e Android, teste visual, modo avião, IndexedDB e MongoDB reais. Dependências npm e lockfile não disponíveis localmente. Atualize API e clientes juntos para schema 5. Sem secrets permanentes o workflow continua em debug. Não há importador direto dos cinco apps, scanner de código de barras, fotos, parcelamento, promoções, recorrência ou mapas de mercado nesta versão. Valores de referência e histórico não são preços consultados online.

Próxima etapa: aprofundar Uai Combustíveis, com custos de cocção, estoques de combustíveis e consumo/abastecimentos detalhados.
