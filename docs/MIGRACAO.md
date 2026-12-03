# Matriz de migração — alpha.3 (escopo funcional mantido)

Originais analisados (preservados em pacote separado):

| Origem | Arquivo/rotina de referência | Implementado | Pendente |
|---|---|---|---|
| Eu Reciclo | `src/utils/recycling.js`, `number.js`, `sales.js` | funções de peso, valor e meta reutilizadas diretamente; cálculo e venda integrados | importação do backup antigo, editar materiais, múltiplos itens por venda, compradores, metas persistentes, relatórios |
| Finanças da Viagem | `core/FinanceMath.kt`, `RecyclingMath.kt`, `TripPlanningMath.kt` | centavos, saldo, autonomia (decimal na interface), coleta sem receita, venda com receita efetiva | carteiras, transferências, multimoeda, contas, relatórios, ajustes/estornos, planejamento completo |
| Quanto Sobra | `domain/Budget.kt` (`IncomeMath.sourceMonthly`) | receitas/despesas previstas mensais, semanais e anuais; sobra estimada | assistente, escalas, impostos, VA/VR, transporte, renda detalhada, produtos essenciais |
| Lista de Compras | README, `ShoppingRepository.kt`, `ShoppingFieldsJson.kt` | lista por nome, preço unitário, quantidade, pendência e despesa na conclusão | catálogo, mercado, código de barras, fotos, promoções, parcelamento, histórico de preço, backup ZIP legado |
| Uai Combustíveis alpha.13 | `lib/economy.dart`, `backend/README.md`, `backend/src/handler.mjs` | fórmula de custo comparativo e gasto integrado; API pessoal Node/Mongo inspirada na anterior, com revisões | cadastro e mapas de postos, garagem, abastecimentos detalhados, análise de preços, importação e exportações |

As funções JS legadas de número e venda foram preservadas para referência; a nova integração usa validação central e um único snapshot local. Não há compatibilidade automática de dados. A venda registra o peso efetivamente vendido; coleta por unidades produz estimativa em gramas. Sem ajuste de divergências de estoque por enquanto. As transações vinculadas não podem ser excluídas isoladamente. Orçamento diário inicial de R$ 20 editável, saldo inicial zero. A interface não contém os controles do ChatGPT da captura.

Decisões de implementação: versão alpha.1; chave privada única de sessão em vez de login multiusuário; sincronização manual por revisão; módulos de viagem/equipamentos são registros simples; manutenção de código original por arquivos ZIP separados, sem duplicar os antigos apps no novo build. Sem importação de dados reais.
