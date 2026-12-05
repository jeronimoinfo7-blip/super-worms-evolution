# Super Worms Evolution — projeto inicial completo

Jogo original de minhocas para Android, com cliente HTML5 em WebView e servidor multiplayer via WebSocket.

## Estrutura

- `android/`: projeto Android (Java + WebView), tela em paisagem e controles por toque.
- `server/`: servidor Node.js/WebSocket com estado compartilhado, comida, pontuação, ranking e colisões.
- `Dockerfile`: imagem para hospedar o servidor.

## 1. Rodar o servidor multiplayer

Requer Node.js 20 ou superior.

```bash
cd server
npm install
npm start
```

O servidor inicia na porta `8080`. A rota `/` informa o estado básico. Para internet pública, hospede em um serviço que aceite aplicações Node/Docker e habilite HTTPS/WSS por proxy TLS (por exemplo, domínio com certificado).

## 2. Apontar o Android para o servidor

Abra `android/app/src/main/assets/index.html` e altere:

```js
const SERVER_URL='wss://SEU-SERVIDOR-AQUI.example';
```

para o endereço WebSocket seguro real, por exemplo `wss://jogo.seudominio.com`. Não use o exemplo literalmente. O cliente entra em modo de demonstração quando o endereço não foi configurado.

## 3. Gerar APK

Requisitos: Android Studio ou JDK 17 + Android SDK (API 35) + Gradle 8.7 ou compatível com Android Gradle Plugin 8.6.1.

Abra a pasta raiz do projeto no Android Studio e aguarde a sincronização Gradle. Depois use **Build > Build Bundle(s) / APK(s) > Build APK(s)**. O APK de debug será gerado em `android/app/build/outputs/apk/debug/app-debug.apk`.

Também é possível compilar por terminal, após instalar Gradle e Android SDK:

```bash
gradle assembleDebug
```

## Controles

- Arraste/toque na arena para direcionar a minhoca.
- Segure o botão BOOST para acelerar (no servidor, boost consome a condição de ter mais de 3 pontos).

## Estado desta entrega e próximos passos

Esta é uma base jogável de desenvolvimento, não um lançamento comercial final. O cliente tem modo de treino local e conexão multiplayer; o servidor mantém a simulação e transmite estado aos clientes conectados. Para publicar de verdade, ainda é necessário hospedar o servidor, configurar o URL WSS no cliente e testar com vários aparelhos. Antes de produção, recomenda-se adicionar autenticação, salas/matchmaking, validação anti-cheat, persistência de contas/moedas, proteção contra abuso, telemetria e testes de carga. O ranking atual é da partida em memória e reinicia quando o servidor reinicia.

O projeto é inspirado no gênero de jogos .io, mas usa nome, interface e implementação próprios; não inclui código, imagens ou marcas extraídos do APK de referência.

## 4. Publicar o servidor no Render (opção simples)

1. Crie uma conta em https://render.com/ e conecte um repositório GitHub contendo esta pasta do projeto.
2. No Render, escolha **New > Blueprint** e selecione o repositório. O arquivo `render.yaml` configura o serviço Docker.
3. Aguarde o deploy. O Render mostrará um endereço como `https://NOME.onrender.com`.
4. O endereço WebSocket correspondente será `wss://NOME.onrender.com`.
5. Copie esse endereço para `SERVER_URL` em `android/app/src/main/assets/index.html`, substituindo o valor de exemplo.
6. Gere novamente o APK pelo Android Studio.

Observação: no plano gratuito, o serviço pode entrar em suspensão quando fica sem uso e demorar a responder ao primeiro acesso. Para partidas contínuas, use um plano que mantenha o servidor ativo. O estado de jogadores, comida e ranking desta versão fica em memória e é reiniciado quando o servidor reinicia.

## 5. Gerar o APK no Android Studio

Abra a pasta `android/` no Android Studio, aguarde a sincronização e escolha **Build > Build Bundle(s) / APK(s) > Build APK(s)**. O arquivo será criado em `android/app/build/outputs/apk/debug/app-debug.apk`.
