# Hospedagem e sincronização (referência histórica)

**Alpha.16: integração online adiada; interface de sincronização desativada. Não implantar o protótipo até revisão futura.** Os limites locais de GPS foram ampliados, mas o servidor anterior continua limitado a 1 MB; será necessário rever os limites e o modelo de sincronização antes de reativá-lo.

1. Crie um usuário MongoDB Atlas com `readWrite` limitado a `uaicicloviagem`. Configure rede e TLS conforme o provedor. Gere uma chave aleatória com `openssl rand -hex 32`. Não use `VITE_` para as credenciais.
2. Vercel: importe o novo repositório, projeto `cicloviajante` (sujeito à disponibilidade do nome), preset Vite, raiz do repositório, Node 22. Use `MONGODB_URI`, `MONGODB_DB=uaicicloviagem`, `SYNC_TOKEN` em Environment Variables. A função `/api/sync` está no diretório `api/`.
3. VPS: instale Node 22, execute `npm install` e `npm run build`. Configure as mesmas variáveis em um arquivo de ambiente privado de serviço (`chmod 600`), fora da raiz pública. Inicie `npm start` (ou systemd, reinício automático) como usuário sem privilégios. O processo escuta apenas `127.0.0.1:3000`. Crie o DNS para a VPS e configure Nginx com TLS válido, proxy para `http://127.0.0.1:3000`, `client_max_body_size 1m` e encaminhamento de Host e X-Forwarded-Proto. Não publique os arquivos fonte/env como conteúdo estático. Verifique se `/api/sync` sem chave retorna 401 ou 503.
4. No app, Mais → Sincronização, escolha servidor e informe a chave. Primeiro dispositivo envia revisão zero; os demais baixam antes de editar. Ambos os domínios devem apontar para o mesmo cluster, banco, coleção e chave. Os clientes não recebem a URI MongoDB. A revisão é verificada atomicamente, com HTTP 409 se outro dispositivo gravar primeiro. Exporte o backup antes de baixar. Não há mesclagem automática nem failover automático. Não use esta API como serviço público multiusuário.

O servidor Express e a função Vercel utilizam o mesmo handler. O PWA usa cache da interface, não da API. Backups JSON não são criptografados; guarde em local privado. A chave não é armazenada no banco local. O limite inicial do snapshot é 800 mil caracteres e 20 mil registros por grupo. O MongoDB real e os endpoints ainda precisam ser testados em implantação. O APK deve conseguir operar sem servidor, mas a compatibilidade com WebView e armazenamento precisa ser testada fisicamente.

Alpha.15: atualize a API e os clientes juntos para schema 13; exporte um backup antes de sincronizar. O servidor usa a mesma rotina de migração dos clientes.

GPS e arquivos históricos são incluídos no snapshot de sincronização manual; somente sincronize com sua infraestrutura privada. Nenhum envio automático foi introduzido.

Alpha.17: schema local 14. Integração online continua adiada; não implantar nem ativar sincronização nesta etapa.
