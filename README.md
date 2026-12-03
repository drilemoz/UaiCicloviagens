# Uai Cicloviagem

AL Sistemas · `0.1.0-alpha.3` (versionCode 3)

Central de cicloviagem offline-first. Uma interface Vue 3 / TypeScript / Vite, Android via Capacitor 8 (SDK 36), navegador/PWA, IndexedDB via Dexie. API Node.js, MongoDB Atlas. Identificador `alsistemas.uaicicloviagem`.

## Funcionalidades atuais

- Tela inicial baseada na captura aprovada: saldo, receitas/despesas do dia, autonomia, estoque, atalhos, nove módulos e navegação inferior. Sem saldo fictício.
- Finanças em centavos inteiros, lançamentos BRL, histórico, orçamento diário. Orçamento mensal separado do saldo real.
- Reciclagem: materiais, conversão unidades/peso, meta, estoque, venda parcial e lançamento financeiro pelo dinheiro recebido.
- Compras: listas por nome, quantidade, preço, conclusão e despesa real. Sem frete presumido.
- Combustíveis: gasto de combustível, comparação de gasolina/etanol por eficiência real informada.
- Rotas, viagem, bicicleta, bagagem, energia: registros manuais iniciais, não são sistemas completos.
- Backup JSON local, tema, configuração de sincronização manual privada, tela Sobre e link de releases. Sem atualização automática nesta versão.

Esta é uma primeira migração parcial, não substitui todos os recursos dos cinco apps. Consulte `docs/MIGRACAO.md`. Preserve os repositórios/ZIPs e os backups de dados dos aplicativos anteriores. Não há importador de formatos legados nesta entrega.

## Executar

Node.js 22. Em uma máquina com internet: `npm install`, `npm test`, `npm run dev`. Para web: `npm run build`. O lockfile ainda não foi produzido para o novo conjunto de dependências: execute `npm install` e versione o `package-lock.json` gerado. O workflow disponibiliza uma cópia como artifact. O lockfile original do Eu Reciclo não é compatível com as novas dependências.

## Android

O CI usa o SDK 36 do runner e gera APKs independentes `armeabi-v7a` (32 bits), `arm64-v8a` (64 bits) e `universal`. GitHub Actions → Gerar Uai Cicloviagem APK → Run workflow na branch main/master. Após validar assinatura, identidade e ABIs, publica os três arquivos `.apk` diretamente em GitHub Releases (pré-lançamento). Os artifacts ZIP continuam disponíveis temporariamente para diagnóstico, não são necessários para instalar.

Com os quatro secrets de assinatura (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`), publica release assinado com chave permanente. Sem nenhum secret, publica uma pré-release `v<versão>-debug` com APKs de teste; uma chave efêmera pode impedir atualização sem desinstalar. Exporte backup antes de desinstalar. Se os secrets estiverem incompletos, falha explicitamente. Nunca publique keystore ou secrets. Releases existentes não são sobrescritas; incremente a versão para nova publicação. Pull requests não publicam releases.

Local: `npx cap add android`, `npm run android:prepare`, `cd android && ./gradlew assembleDebug`. Requer JDK 21 e Android SDK 36. Se não houver bibliotecas nativas, os APKs por ABI poderão ter tamanhos praticamente iguais; compatibilidade também depende da versão mínima Android e WebView.

## Online

Domínios solicitados: `https://cicloviajante.iguatama.online` (VPS) e `https://cicloviajante.vercel.app` (alternativa). Nenhum foi provisionado nesta entrega. Ver `docs/DEPLOY.md` para configurar ambos com o mesmo banco. A API piloto é pessoal, de um único usuário, protegida por chave; ainda não há contas individuais nem sincronização automática. Os dados ficam separados por origem web/Android até sincronizar.

## Validação

`npm test` e testes do empacotamento: ver `docs/VALIDACAO.md`. O build real da alpha.3, publicação e instalação em dispositivos ainda precisam ser confirmados.
