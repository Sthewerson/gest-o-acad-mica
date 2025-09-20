# 🎓 Escola API

API desenvolvida em **Node.js + Express + PostgreSQL** para gestão acadêmica:  
fornece relatórios sobre a **carga horária dos professores** e a **disponibilidade das salas** da escola.

## ✨ Funcionalidades
- [x] Calcular **quantas horas semanais cada professor tem em sala de aula**.  
- [x] Listar **salas com horários ocupados** (qual turma, dia, hora, professor).  
- [x] Listar **salas com horários livres**, considerando intervalo de expediente configurável.

---

## 🏗️ Tecnologias
- Node.js 20+
- Express
- PostgreSQL 16 (via Docker)
- Docker Compose
- Nodemon (ambiente dev)
- dotenv

---

## 🚀 Como rodar o projeto

### 1. Clone o repositório
```bash
git clone https://github.com/<seu-usuario>/escola-api.git
cd escola-api

2. Suba o banco de dados
docker compose up -d

3. Configure variáveis de ambiente

Crie o arquivo .env na raiz:

PORT=3001
DATABASE_URL=postgres://escola:escola@localhost:5432/escola

4. Instale as dependências
npm install

5. Inicie a API

Modo normal:

npm start


Modo dev (com reload automático):

npm run dev


A API estará disponível em:
👉 http://localhost:3001

📡 Endpoints
http://localhost:3001/ping → deve retornar { "ok": true }
http://localhost:3001/api/v1/professores/horas → horas semanais de cada professor
http://localhost:3001/api/v1/salas/ocupados → horários ocupados
http://localhost:3001/api/v1/salas/livres?abre=08:00&fecha=22:00 → horários livres
