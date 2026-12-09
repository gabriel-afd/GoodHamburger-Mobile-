# Good Hamburger Mobile

App mobile do sistema Good Hamburger, feito com **Ionic 8 + Angular 19 (standalone) + Capacitor 7**.

**Tarefa 2:** integração com APIs externas e recursos nativos.

| Requisito | Onde está no app |
|---|---|
| **API própria (.NET)** | Painel (indicadores), Pedidos (listar, criar, editar e excluir) e cardápio, via `/api/Orders` e `/api/Menu` |
| **API pública (ViaCEP)** | Endereço de entrega no pedido e endereço padrão no Perfil: digite o CEP e rua, bairro, cidade e UF são preenchidos |
| **Câmera** | Foto de perfil (tirar foto ou escolher da galeria) |
| **Localização** | "Usar minha localização" na entrega: mostra a distância até a loja e um link para o mapa |
| **Notificações** | Notificação local quando um pedido é confirmado ou atualizado, mais um botão de teste no Perfil |

## Como executar

Os comandos abaixo partem da pasta raiz `GoodHamburger-Mobile/`.

### 1. API .NET (backend)

O código da API está em `../backend`. A configuração do banco está no [README da raiz](../README.md).

```bash
cd backend/GoodHamburgerAPI
dotnet run --launch-profile mobile     # escuta em http://0.0.0.0:5247 (acessível pela rede)
```

> O perfil `http` (`http://localhost:5247`) também serve se você for usar só o navegador.

### 2. App

Pré-requisito: **Node.js 20** ou mais recente.

```bash
cd frontend
npm install
npm start
```

Abra http://localhost:8100. Para ver como celular, use o DevTools (F12) com o modo dispositivo ligado (Ctrl+Shift+M).

**Conta de demonstração (login mockado):** `demo@goodhamburger.com` / `123456`, ou use o botão
"Usar conta de demonstração". A API não tem autenticação, então o login continua mockado.

### 3. No celular Android (opcional)

Requer o Android Studio.

1. Descubra o IP do computador na rede Wi-Fi (`ipconfig`, campo "Endereço IPv4"), por exemplo `192.168.0.10`.
2. Rode a API com `--launch-profile mobile`. Se o Firewall do Windows perguntar, permita o acesso na rede privada.
3. Gere e abra o projeto Android:
   ```bash
   npm run build
   npx cap sync android
   npx cap open android
   ```
4. No Android Studio, rode o app no celular ou no emulador.
5. No app, vá em **Perfil → Servidor da API**, digite `http://192.168.0.10:5247/api` e toque em **Salvar e testar**.
   No emulador do Android Studio, use `http://10.0.2.2:5247/api`.

O celular e o PC precisam estar na mesma rede Wi-Fi.

## Navegação

```
/login ⇄ /cadastro
   │ login / cadastro ok
   ▼
/app  (abas)
 ├── Painel   → indicadores da API + pedidos recentes ──┐
 ├── Pedidos  → lista ── (+) ──▶ /app/pedidos/novo       │
 │              └─ toque ─────▶ /app/pedidos/:id ◀───────┘
 └── Perfil   → foto, endereço, notificações, servidor da API, sair
```

- **Guards:** a área `/app` só abre para quem está logado. Quem já está logado é levado de `/login` direto para o painel.
- **Pull-to-refresh** no Painel e em Pedidos. **Deslize para a esquerda** um pedido para excluí-lo.

## Regras de negócio (vindas da API)

O pedido aceita no máximo um item de cada tipo (sanduíche, acompanhamento, bebida). O desconto é automático:

| Combinação | Desconto |
|---|---|
| Sanduíche + batata + refrigerante | 20% |
| Sanduíche + refrigerante | 15% |
| Sanduíche + batata | 10% |

O app mostra uma **prévia** do desconto (`core/services/discount.ts`, com o mesmo arredondamento do C#).
O valor oficial é sempre o que a API devolve.

## Estrutura

```
src/app/
├── app.routes.ts                    # rotas, abas e guards
├── core/
│   ├── auth/                        # login/cadastro mockados + guards
│   ├── config/api-config.service.ts # endereço da API (configurável no Perfil)
│   ├── models/                      # MenuItem, Order, Address
│   └── services/
│       ├── order.service.ts         # API .NET: CRUD de pedidos
│       ├── menu.service.ts          # API .NET: cardápio
│       ├── viacep.service.ts        # API pública ViaCEP
│       ├── location.service.ts      # nativo: GPS (Capacitor Geolocation)
│       ├── notification.service.ts  # nativo: notificações (Capacitor Local Notifications)
│       ├── profile.service.ts       # nativo: câmera (Capacitor Camera) + dados do perfil
│       └── order-address.service.ts # endereço de entrega por pedido (salvo no aparelho)
├── shared/
│   ├── address-form/                # formulário de endereço (CEP → ViaCEP + GPS)
│   ├── order-card/                  # cartão de pedido (Painel e Pedidos)
│   └── brand-logo/
└── pages/
    ├── login/  cadastro/
    ├── tabs/                        # barra de abas
    ├── painel/                      # indicadores + recentes
    ├── pedidos/                     # lista de pedidos
    ├── pedido-form/                 # novo/editar pedido
    └── perfil/                      # foto, endereço, notificações, API, sair
```

## Observações

- A API ainda não tem campo de endereço no pedido. Por isso o endereço de entrega fica salvo no aparelho,
  ligado ao id do pedido (`order-address.service.ts`).
- A API grava as datas em UTC (`DateTime.UtcNow`) sem o sufixo `Z`. O app converte para o horário local.
- A localização da loja usada no cálculo de distância é fictícia (centro de Campina Grande).
- No navegador, a câmera abre um seletor de arquivo/webcam (`@ionic/pwa-elements`), e as notificações usam
  a Notification API do navegador. No celular, os recursos são nativos.

## Autor

- Gabriel Medeiros de Mendonça
