# Good Hamburger Mobile: Tarefa 2

App mobile (Ionic + Angular + Capacitor) integrado à API própria em .NET e à API pública ViaCEP,
com recursos nativos de câmera, localização e notificações.

**Autor:** Gabriel Medeiros de Mendonça

```
GoodHamburger-Mobile/
├── frontend/   → app mobile (Ionic 8 + Angular 19 + Capacitor 7)  · detalhes em frontend/README.md
└── backend/    → API REST (.NET 8 + EF Core + SQL Server)         · detalhes em backend/README.md
```

## Como executar

Use **dois terminais**: um para a API e outro para o app.

### 1. Backend (API .NET)

Pré-requisitos: [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) e SQL Server (ou SQL Server Express).

1. Confira a connection string em `backend/GoodHamburgerAPI/appsettings.json`. O padrão é `Server=localhost`, com autenticação do Windows.
2. Crie o banco. As migrations já estão no projeto e também cadastram o cardápio:
   ```bash
   cd backend
   dotnet tool install --global dotnet-ef        # só na primeira vez
   dotnet ef database update --project GoodHamburger.Infra.Data --startup-project GoodHamburgerAPI
   ```
3. Rode a API:
   ```bash
   cd GoodHamburgerAPI
   dotnet run --launch-profile mobile
   ```
   A API fica em **http://localhost:5247**. Para conferir se está no ar, abra http://localhost:5247/api/Menu no navegador.

   **Pelo Visual Studio:** abra `backend/GoodHamburgerAPI.slnx` e confira se **GoodHamburger.API** é o projeto de
   inicialização (botão direito no projeto → *Definir como Projeto de Inicialização*). Escolha o perfil **mobile**
   ou **http** ao lado do botão ▶ e rode. Se aparecer *"um projeto com um tipo de saída de biblioteca de classes
   não pode ser iniciado diretamente"*, o projeto de inicialização está errado.

### 2. Frontend (app mobile)

Pré-requisito: [Node.js 20](https://nodejs.org/) ou mais recente.

```bash
cd frontend
npm install
npm start
```

Abra **http://localhost:8100**. Para ver como celular, use F12 e ligue o modo dispositivo (Ctrl+Shift+M).

**Login (mockado):** `demo@goodhamburger.com` / `123456`, ou toque em "Usar conta de demonstração".

## O que demonstrar

| Requisito | Onde ver no app |
|---|---|
| API própria (.NET) | Aba **Painel** (indicadores) e aba **Pedidos** (listar, criar, editar e excluir) |
| API pública (ViaCEP) | **Novo pedido → Entrega**: digite um CEP (ex.: `01001-000`) |
| Localização | **Novo pedido → Entrega → "Usar minha localização"** |
| Notificações | Ao **salvar um pedido**, ou em **Perfil → Notificações → Testar** |
| Câmera | **Perfil → Adicionar foto** |

Para rodar no celular Android (Android Studio), veja a seção "No celular Android" em `frontend/README.md`.
