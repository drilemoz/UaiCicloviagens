# Histórico

## 0.1.0-alpha.12 (versionCode 12)

- Energia: baterias, painéis, consumo, capacidade Wh/mAh, carga, perdas e autonomia estimada.
- Alimentação e água: estoque, consumo, compras e reposições, projeção de custo diário e despesa vinculada sem duplicação.
- Novo ícone vetorial de bicicleta, camada adaptativa transparente, fundo separado, PNGs Android e PWA maskable.
- Novo componente Resources.vue, migração schema 10 e testes adicionais.
- Próxima etapa agrupada: diário de viagem e integração entre módulos.

## 0.1.0-alpha.11 (versionCode 11)

Bagagem: inventário editável com quantidades, peso unitário conhecido ou desconhecido, categorias, compartimentos, limites configuráveis, distribuição de carga e checklist reiniciável. Pesos planejados e embalados separados. Migração schema 9 com preservação dos registros antigos. 58 testes funcionais e três de empacotamento simulado.

## 0.1.0-alpha.10 (versionCode 10)

Bicicleta: hodômetro manual acumulado, componentes, revisões por km e dias, histórico de trocas e manutenção, lançamento financeiro opcional sem duplicação quando já registrado. Migração schema 8, anotações antigas preservadas.

## 0.1.0-alpha.9 (versionCode 9)

Planejamento de viagens offline: várias viagens, etapas ordenáveis, origem/destino, distância, ritmo, duração manual ou estimada, descanso, orçamento por trecho, data de chegada, conclusão e reabertura, previsão restante comparada com saldo disponível. Rotas antigas preservadas. Migração para schema 7.

## 0.1.0-alpha.8 (versionCode 8)

Fogareiro: estoque de gás e álcool, entradas por compra ou já adquirido, consumo, preço da última compra, estimativa diária, autonomia, média de sete dias e histórico. Gasto único integrado às carteiras. Correção da data de lançamentos de combustível, migração schema 6 e validação de vínculos.

## 0.1.0-alpha.7 (versionCode 7)

Compras: listas com limite e estabelecimento, filtros, edição de pendências, catálogo com favoritos, unidades, preço-alvo e código manual; histórico e comparação de preços por estabelecimento, quantidade comprada distinta da planejada, despesa única. Migração para schema 5.

## 0.1.0-alpha.6 (versionCode 6)

Orçamento: edição de itens, categorias, renda com descontos manuais, VA/VR separados de dinheiro, despesas recorrentes por dia e dias trabalhados, reserva planejada, projeções de 3/6/12 meses e migração para schema 4. Preserva os módulos anteriores e o saldo efetivo.

## 0.1.0-alpha.5 (versionCode 5)

Reciclagem: edição de materiais, compradores, histórico de preços, metas persistentes vinculáveis às vendas, relatório mensal, valor estimado do estoque e datas de coleta/venda. Migração automática para schema 3; pesos e valores históricos preservados.

## 0.1.0-alpha.4 (versionCode 4)

Carteiras e reservas, transferência sem receita/despesa artificial, contas a pagar com pagamento vinculado, categorias, extrato filtrável e relatório mensal. Seleção de carteira nas operações integradas. Migração automática schema 1 → 2. Workflow de APK preservado.

## 0.1.0-alpha.3 (versionCode 3)

Geração de APKs independentes por ABI ARM e universal, validação de assinatura/identidade e publicação direta em GitHub Releases. Sem alterações nos dados ou módulos.

## 0.1.0-alpha.2 (versionCode 2)

Correção do workflow: usa sdkmanager pré-instalado, aceita licenças e instala apenas platform-tools, Android 36 e build-tools 36.0.0. Usa npm ci quando existe lockfile. Corrigido endereço das releases para o repositório observado no log (drilemoz/UaiCicloviagens). Sem mudança de esquema ou funcionalidades.

## 0.1.0-alpha.1 (versionCode 1)

Primeira base unificada de Android/web, visual aprovado, funcionalidades locais iniciais dos cinco projetos, integração financeira, backup e API privada piloto. Migração parcial; veja matriz e validação.
