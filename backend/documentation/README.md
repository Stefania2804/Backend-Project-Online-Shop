# SoftPrim Backend Technical Exercise

Acest proiect reprezinta o aplicatie backend dezvoltata in Node.js si Express pentru gestionarea unui catalog de produse si plasarea comenzilor.

Aplicatia foloseste o baza de date MySQL si expune un API REST care intoarce raspunsuri in format JSON.

---

# Functionalitati implementate

- listare produse
- filtrare produse dupa categorie
- afisare produs dupa id
- creare comenzi
- actualizare stock produse
- validare date de intrare
- gestionare erori
- tranzactii SQL pentru consistenta datelor

---

# Tehnologii folosite

- Node.js 18+
- Express.js
- MySQL 8
- mysql2
- dotenv
- nodemon

---

# Structura proiectului

```txt
src/
├── controllers/
│   ├── productsController.js
│   └── ordersController.js
│
├── routes/
│   ├── products.js
│   └── orders.js
│
├── db.js
└── server.js
```

---

# Instalare

Clone repository-ul sau descarca arhiva ZIP.

Instaleaza dependintele:

```bash
npm install
```

---

# Configurare baza de date

Creeaza baza de date:

```bash
mysql -u root -p -e "CREATE DATABASE softprim_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Importa fisierul `setup.sql`:

```bash
mysql -u root -p softprim_test < setup.sql
```

Fisierul `setup.sql`:
- creeaza tabelele necesare
- adauga categoriile
- adauga produsele initiale

Tabele folosite:
- categories
- products
- orders

---

# Configurare aplicatie

Creeaza fisierul `.env` in directorul principal al proiectului.

Exemplu:

```env
DB_HOST=localhost
DB_USER=backend_user
DB_PASSWORD=parola
DB_NAME=softprim_test
PORT=3000
```

Fisierul `.env` este ignorat prin `.gitignore`.

Fisierul `.env.example` contine un exemplu de configurare pentru conectarea la baza de date.

Exemplu `.env.example`:

```env
DB_HOST=localhost
DB_USER=
DB_PASSWORD=
DB_NAME=softprim_test
PORT=3000
```

---

# Pornire server

Pentru development:

```bash
npm run dev
```

Pentru rulare normala:

```bash
npm start
```

Serverul porneste implicit pe:

```txt
http://localhost:3000
```

---

# Endpoint-uri implementate

## GET /api/products

Intoarce toate produsele impreuna cu denumirea categoriei.

### Exemplu request

```bash
curl http://localhost:3000/api/products
```

### Filtrare dupa categorie

```bash
curl "http://localhost:3000/api/products?category_id=1"
```

### Exemplu raspuns

```json
[
  {
    "id": 1,
    "name": "Siguranta automata 1P+N 16A curba C",
    "price": 45.5,
    "stock": 120,
    "category_id": 1,
    "category_name": "Intrerupatoare automate"
  }
]
```

### Logica implementata

- JOIN intre products si categories
- validare category_id
- query parametrizat pentru evitarea SQL injection
- returneaza array gol daca nu exista produse

### Situatii gestionate

- category_id invalid -> 400 Bad Request

---

## GET /api/products/:id

Intoarce detaliile unui produs dupa id.

### Exemplu request

```bash
curl http://localhost:3000/api/products/1
```

### Exemplu raspuns

```json
{
  "id": 1,
  "name": "Siguranta automata 1P+N 16A curba C",
  "price": 45.5,
  "stock": 120,
  "category_id": 1,
  "category_name": "Intrerupatoare automate",
  "created_at": "2026-04-15 12:34:56"
}
```

### Logica implementata

- validare id
- cautare produs dupa id
- JOIN cu tabela categories
- returnare produs individual

### Situatii gestionate

- id invalid -> 400 Bad Request
- produs inexistent -> 404 Not Found

---

## POST /api/orders

Creeaza o comanda noua si actualizeaza stock-ul produsului.

### Exemplu request

```bash
curl -X POST http://localhost:3000/api/orders \
-H "Content-Type: application/json" \
-d '{
  "product_id": 1,
  "quantity": 2,
  "customer_email": "test@test.com"
}'
```

### Exemplu raspuns

```json
{
  "order_id": 1,
  "product_id": 1,
  "quantity": 2,
  "total": 91,
  "created_at": "2026-05-09T15:08:14.266Z"
}
```

### Logica implementata

- validare body request
- verificare existenta produsului
- verificare stock disponibil
- calcul total pe server folosind pretul din baza de date
- inserare comanda
- actualizare stock produs

Pentru acest endpoint am folosit tranzactii SQL:
- beginTransaction
- commit
- rollback

Astfel:
- inserarea comenzii
- actualizarea stock-ului

sunt realizate ca o singura operatie.

In cazul unei erori, toate modificarile sunt anulate.

### Situatii gestionate

- product_id invalid -> 400 Bad Request
- quantity invalid -> 400 Bad Request
- email invalid -> 400 Bad Request
- produs inexistent -> 404 Not Found
- stock insuficient -> 400 Bad Request

---

# Gestionare erori

Aplicatia returneaza raspunsuri JSON si coduri HTTP corespunzatoare:
- 200 OK
- 201 Created
- 400 Bad Request
- 404 Not Found
- 500 Internal Server Error

---

# Testare

Aplicatia a fost testata folosind:
- browser
- curl
- MySQL console

Teste realizate:
- listare produse
- filtrare dupa categorie
- produs existent
- produs inexistent
- id invalid
- creare comanda
- stock insuficient
- email invalid
- verificarea actualizarii stock-ului dupa plasarea unei comenzi

---

# Fisiere importante

- `setup.sql` -> schema bazei de date si date initiale
- `.env` -> configurare locala
- `.env.example` -> exemplu configurare
- `package.json` -> dependinte si scripturi
- `.gitignore` -> fisiere ignorate de git

---

# Observatii

Aplicatia a fost dezvoltata folosind o structura separata pe:
- routes
- controllers
- configurare baza de date

pentru o organizare mai clara a codului si separarea responsabilitatilor.
