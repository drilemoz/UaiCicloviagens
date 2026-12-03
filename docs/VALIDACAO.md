# Validação

Executado neste ambiente:
- `npm test` (Node.js 22.16.0): 7/7 aprovados; valores em centavos, orçamento/autonomia, estoque, venda, compra, combustível, meta e rejeição de backup inconsistente.
- `node --check`: arquivos JS/MJS, incluindo API, scripts, configuração e módulos de domínio.
- Parse JSON e YAML do workflow.

Não executado: `npm install` (DNS/registry indisponível, EAI_AGAIN), `vite build`, compilação Android, inspeção visual renderizada, testes de navegador, PWA, dispositivos e conexão MongoDB. O arquivo package-lock.json atualizado não foi fabricado; o CI gera com npm install. Os arquivos do workflow não foram executados no GitHub. Sem garantia de equivalência pixel a pixel até teste visual. Sem implantação ou configuração DNS.
