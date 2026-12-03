# Validação — alpha.12

- 66 testes Node aprovados (58 anteriores, 8 novos de energia/suprimentos e migração).
- 3 testes Python de empacotamento simulado aprovados.
- `node --check` aprovado para domínio, script Android e configuração Vite.
- Ícone adaptativo: os pixels opacos da bicicleta ficam dentro do círculo central de raio 33 dp nas cinco densidades; ícones maskable cabem no círculo de raio 40% do tamanho. Fonte SVG e gerador em `assets/`.
- SDK 36, versionCode 12, geração ARM 32/64/universal e publicação em Releases preservados.

Pendências: compilação real Vite/Vue e Android (dependências npm ausentes), validação do ícone em launcher real, modo avião, IndexedDB e MongoDB reais. Atualize API e clientes juntos para schema 10. Sem os quatro secrets permanentes o workflow gera debug. Energia, consumo de alimentos e água são registros manuais; não há medição automática nem previsão solar meteorológica. Eficiência inicial 85% editável, tensão inicial 3,7 V editável (use tensão nominal real), sem garantia de autonomia. Custos diários usam o último preço de compra, não custo médio ponderado. Movimentos históricos não podem ser estornados ainda. Registros antigos de energia não entram no novo total. A integração automática com Compras permanece pendente.

Próxima etapa agrupada: diário de viagem e integração entre módulos.
