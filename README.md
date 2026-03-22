# 💰 My Wallet — Controle Financeiro com Chatbot

App mobile de controle financeiro com chatbot inteligente.
Desenvolvido com React Native + Expo (frontend) e Node.js + Express + PostgreSQL (backend).

---

## 📁 Estrutura do Projeto

```
my-wallet/
├── backend/          ← API Node.js + Express + PostgreSQL
│   ├── src/
│   │   ├── server.js
│   │   ├── database.js
│   │   └── routes/
│   │       ├── gastos.js
│   │       └── mensagens.js
│   ├── init.sql
│   ├── package.json
│   └── .env.example
│
└── my-wallet-app/     ← App React Native + Expo (principal)
    ├── App.js
    ├── app.json
    ├── package.json
    └── src/
        ├── screens/
        │   ├── ChatScreen.js
        │   └── ResumoScreen.js
        ├── contexts/
        │   └── ThemeContext.js
        └── services/
            └── api.js
```

---

## 🗄️ PASSO 1 — Configurar o PostgreSQL

### 1.1 Instalar PostgreSQL
- Windows: https://www.postgresql.org/download/windows/
- Mac: `brew install postgresql`
- Ubuntu: `sudo apt install postgresql`

### 1.2 Criar o banco de dados

Abra o terminal e acesse o PostgreSQL:
```bash
psql -U postgres
```

Crie o banco:
```sql
CREATE DATABASE my_wallet;
\q
```

### 1.3 Executar o script de inicialização
```bash
psql -U postgres -d my_wallet -f backend/init.sql
```

---

## ⚙️ PASSO 2 — Configurar o Backend

### 2.1 Entrar na pasta backend
```bash
cd backend
```

### 2.2 Instalar dependências
```bash
npm install
```

### 2.3 Criar o arquivo .env
```bash
cp .env.example .env
```

Edite o `.env` com suas credenciais do PostgreSQL:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=my_wallet
DB_USER=postgres
DB_PASSWORD=sua_senha_aqui
PORT=3000
```

### 2.4 Rodar o backend
```bash
# Modo produção
npm start

# Modo desenvolvimento (recarrega automático)
npm run dev
```

✅ Você verá:
```
💰 My Wallet API rodando na porta 3000
📡 http://localhost:3000
```

---

## 📱 PASSO 3 — Configurar o App Mobile

### 3.2 Instalar dependências do mobile
```bash
cd my-wallet-app
npm install
```


---

## 🔌 PASSO 4 — Conectar Mobile ao Backend

### 4.1 Descobrir seu IP local

**Windows:**
```bash
ipconfig
# Procure por "Endereço IPv4" — ex: 192.168.1.100
```

**Mac/Linux:**
```bash
ifconfig | grep "inet "
# Ou: hostname -I
```

### 4.2 Editar o arquivo api.js

Abra `mobile/src/services/api.js` e altere a linha:
```javascript
const BASE_URL = 'http://192.168.1.100:3000'; // ← MUDE PARA SEU IP
```

⚠️ **NÃO use `localhost`** — o celular não consegue acessar localhost do computador.

---

## 🚀 PASSO 5 — Rodar o App

### 5.1 Iniciar o Expo
```bash
cd my-wallet-app
npx expo start
```
</xai:function_call >

<xai:function_call name="edit_file">
<parameter name="path">/Users/macbookair/Desktop/Codes/MyWallet/TODO.md

Você verá um **QR Code** no terminal.

### 5.2 Visualizar no celular

**Opção A — Expo Go (mais fácil):**
1. Baixe o app **Expo Go** na App Store ou Google Play
2. Abra o Expo Go e escaneie o QR Code
3. ✅ App abre no celular!

**Opção B — Emulador Android:**
```bash
npx expo start --android
```
(Requer Android Studio instalado)

**Opção C — Simulador iOS (apenas Mac):**
```bash
npx expo start --ios
```
(Requer Xcode instalado)

---

## 💬 Como Usar o Chatbot

Digite no chat e o app detecta automaticamente:

| Você digita | O app detecta |
|-------------|---------------|
| "Gastei 50 no mercado no crédito" | R$50 · Alimentação · Crédito |
| "Paguei 30 de uber no pix" | R$30 · Transporte · Débito |
| "100 reais de farmácia" | R$100 · Saúde · (pergunta débito/crédito) |
| "Netflix 39,90 no cartão" | R$39,90 · Lazer · Crédito |

---

## 🔗 Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /health | Status da API |
| GET | /gastos | Listar gastos |
| GET | /gastos/resumo | Resumo do mês |
| POST | /gastos | Criar gasto |
| DELETE | /gastos/:id | Deletar gasto |
| GET | /mensagens | Histórico do chat |
| POST | /mensagens | Enviar mensagem |

---

## 🐛 Problemas Comuns

### ❌ "Sem conexão com o servidor"
- Verifique se o backend está rodando (`npm start`)
- Confirme o IP no arquivo `api.js`
- Certifique que celular e computador estão na **mesma rede Wi-Fi**

### ❌ Erro ao conectar no PostgreSQL
- Verifique senha no `.env`
- Confirme que o PostgreSQL está rodando
- No Windows: verifique no "Serviços" se o PostgreSQL está ativo

### ❌ QR Code não funciona
- Use a mesma rede Wi-Fi
- Tente: `npx expo start --tunnel` (usa ngrok como túnel)

---

## 🎨 Tecnologias

- **Frontend:** React Native · Expo · @react-navigation
- **Backend:** Node.js · Express · pg (PostgreSQL client)
- **Banco:** PostgreSQL
- **Ícones:** @expo/vector-icons (Ionicons)
