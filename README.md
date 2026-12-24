# FancyFlair

A marketplace for printable cards and planners. Designers open a shop and add
their work; visitors look around, save what they like and write reviews.

University project (TEK-UP, 2024-2025), reworked since: the pages were redesigned,
the backend was added to this repository, and accounts are now real.

![Demo: paper cards open under the pointer, then one is saved](docs/demo.gif)

Every product is a folded paper card, and opens when you point at it.

| Home page | Saved cards |
| --- | --- |
| ![Home page](docs/home.jpg) | ![Saved cards, one of them open](docs/saved.jpg) |

**Built with** Angular, Tailwind CSS, Spring Boot and MySQL.

## Try it

Needs Java 17+, Maven and Node 18+. The demo needs no database.

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=demo
```

```bash
cd frontend
npm install
npm start
```

Open <http://localhost:4200>. To log in, use `demo@example.com` and `demo-demo`,
an account that exists only in the demo. The shops, people and cards are made up,
and the card pictures were drawn for this project.

## Use it with MySQL

Start the backend without the demo profile, and set `DB_URL`, `DB_USER` and
`DB_PASSWORD`. Pictures go to the `uploads` folder, or to the one in `UPLOADS`.
The tables have new names, so data from the first version is not picked up.

## How it is organised

```
backend/   Spring Boot
  account/   registration, login, saved cards, followed shops
  shop/      shops
  product/   products, categories, reviews, pictures
  common/    security and errors
frontend/  Angular
  core/      calls to the backend, session, page guards
  pages/     one file per page
  shared/    header, product tile, paper card, stars
```

- The login is a server session in a cookie that scripts cannot read, with CSRF
  protection.
- The server decides who may change what. A product can only be changed by the
  shop that owns it, and nobody can review their own.
- An uploaded file must really be a PNG or JPEG, and gets a new name.

## Tests

```bash
cd backend && mvn test
cd frontend && npm test
```

## Known limits

- There is no payment, so every download is free.
- There is no password reset, and no page to manage categories.
