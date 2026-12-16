# FitVale (app mobile)

App React Native / Expo para academias. Três tipos de usuário, cada um com as suas abas:

| Tipo | Abas | O que faz |
|---|---|---|
| Aluno | Início, Treinos, Chat, Mensalidade, Perfil | monta o próprio treino, pede treino a um instrutor, usa treinos prontos, conversa, vê a mensalidade |
| Instrutor | Início, Treinos, Chat, Perfil | assume pedidos de treino, monta e edita treinos de qualquer aluno, conversa |
| Admin | Painel, Pagamentos, Chat, Feedbacks, Perfil | confirma mensalidades, responde o chat "FitVale", envia avisos, modera feedbacks |

## Configuração do servidor (um único arquivo)

Edite apenas **`src/Services/apiConfig.js`**:

- Servidor no Render: `MODO = 'nuvem'` e cole o link em `URL_NUVEM`.
- Servidor no seu PC: `MODO = 'local'` e coloque o IP do PC em `IP_LOCAL` (celular e PC na mesma rede Wi-Fi).

## Rodando

```
npm install
npx expo start
```

Esta versão adicionou `@expo/vector-icons` e `expo-font` ao `package.json` (os ícones das abas agora vêm da biblioteca do Expo e aparecem em qualquer aparelho). Rode `npm install` de novo. Se aparecer aviso de versão, `npx expo install --check` ajusta.

## Para testar

Senha de todos: `1234`.

- **Aluno:** `vg` (já tem treino de instrutor e conversa) ou `af` (tem um pedido de treino aberto).
- **Instrutor:** `kr` ou `ml`. Em Treinos > Pedidos, assuma o pedido de `af` e monte o treino.
- **Admin:** `admin`. Em Pagamentos, busque `FV0009` (o usuário `gp`, vencido) e confirme: o login dela passa a funcionar.
- `gp` e `ak` estão com mensalidade vencida e não conseguem entrar até o admin confirmar.

## Estrutura de `src`

- `theme/`: cores do tema escuro (padrão) e claro, e o `ThemeContext`
- `components/`: peças visuais reaproveitadas (botão, cartão, cabeçalho, ícone, miniatura de exercício...)
- `Services/`: `apiConfig` (endereço do servidor), `api` (fetch com token) e um serviço por área
- `Screens/`: `Home`, `Login`, `Chat/`, `Treinos/`, `Instrutor/`, `Pagamentos/`, `Admin/`, `Perfil/`
- `Routes/`: navegação (pilha + abas por tipo de usuário)
- `hooks/`, `utils/`: carregamento de dados, sessão, formatação de datas, envio de fotos

## Observações

- O chat agora é guardado no servidor (histórico completo) e a tela busca mensagens novas a cada 3 segundos. O PubNub não é mais usado.
- `axios`, `pubnub`, `pubnub-react`, `react-native-paper`, `react-native-emoji-selector` e `react-native-vector-icons` não são mais usados pelo código. Estão no `package.json` só para não mexer no `package-lock.json`; pode removê-los com `npm uninstall`.
