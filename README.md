# <div align="center">Kairos Industrial</div>

<div align="center">

  <img src="./public/logo.png" alt="Kairos Industrial" width="240" />

### Engenharia térmica, tecnologia e soluções industriais.

Aplicação web institucional desenvolvida para apresentar soluções, produtos e serviços da Kairos Industrial, com integração entre frontend e backend e sistema próprio de atendimento em tempo real.

  <br />

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

  <br />

**[Website](https://www.kairosindustrial.com.br/)**

</div>

---

## Sobre o projeto

A **Kairos Industrial** é uma aplicação web institucional desenvolvida para apresentar os produtos, soluções e serviços de uma empresa do segmento industrial.

O projeto contempla uma arquitetura separada entre frontend e backend, integração com APIs REST, persistência de dados e comunicação em tempo real.

Além do site institucional, a aplicação possui um painel administrativo para gerenciamento dos atendimentos realizados pelo sistema de chat.

## Funcionalidades

### 🌐 Site institucional

- Interface responsiva para diferentes dispositivos.
- Apresentação institucional da empresa.
- Páginas de produtos e soluções industriais.
- Apresentação de clientes e informações da empresa.
- Formulário de contato com validação de dados.

### 💬 Atendimento em tempo real

- Chat integrado ao site institucional.
- Envio e recebimento de mensagens em tempo real.
- Persistência e histórico de conversas.
- Identificação de conversas e visitantes.
- Comunicação utilizando WebSockets.

### ⚙️ Painel administrativo

- Autenticação de administradores.
- Gerenciamento de conversas.
- Visualização de mensagens.
- Controle de mensagens não lidas.
- Gerenciamento do status dos atendimentos.

## Arquitetura da aplicação

A aplicação utiliza uma arquitetura desacoplada, separando a interface, as regras de negócio, a comunicação e a persistência de dados.

<div align="center">

```text
┌──────────────────────────────┐
│           FRONTEND           │
│        Next.js + React       │
│          TypeScript          │
└──────────────┬───────────────┘
               │
         HTTP / REST API
               │
┌──────────────▼───────────────┐
│           BACKEND            │
│            NestJS            │
│       Regras de negócio      │
│         Autenticação         │
│          Autorização         │
└──────────────┬───────────────┘
               │
        ┌──────┴──────┐
        │             │
┌───────▼───────┐ ┌───▼───────────┐
│  PostgreSQL   │ │    MongoDB    │
│    TypeORM    │ │   Mongoose    │
└───────────────┘ └───────────────┘

          COMUNICAÇÃO
           EM TEMPO REAL

       Socket.IO Client
              ↕
          WebSockets
              ↕
          Socket.IO
```

</div>

## Tecnologias utilizadas

### Frontend

| Tecnologia                 | Finalidade                       |
| -------------------------- | -------------------------------- |
| Next.js                    | Framework da aplicação           |
| React                      | Construção de interfaces         |
| TypeScript                 | Tipagem estática                 |
| Tailwind CSS               | Estilização                      |
| Material UI                | Componentes de interface         |
| Emotion                    | Estilização de componentes       |
| React Hook Form            | Gerenciamento de formulários     |
| Zod                        | Validação de dados               |
| Motion                     | Animações                        |
| Socket.IO Client           | Comunicação em tempo real        |
| Lucide React / React Icons | Ícones                           |
| MUI X Data Grid            | Tabelas e gerenciamento de dados |
| MUI X Charts               | Gráficos                         |
| React Number Format        | Formatação de valores            |

### Backend

| Tecnologia        | Finalidade                     |
| ----------------- | ------------------------------ |
| Node.js           | Ambiente de execução           |
| NestJS            | Framework backend              |
| TypeScript        | Tipagem estática               |
| PostgreSQL        | Banco de dados relacional      |
| TypeORM           | Mapeamento objeto-relacional   |
| MongoDB           | Banco de dados NoSQL           |
| Mongoose          | Modelagem de documentos        |
| JWT               | Autenticação baseada em tokens |
| Socket.IO         | Comunicação em tempo real      |
| Swagger           | Documentação de APIs           |
| Class Validator   | Validação de dados             |
| Class Transformer | Transformação de objetos       |
| Helmet            | Proteção HTTP                  |
| Cookie Parser     | Manipulação de cookies         |
| Throttler         | Controle de requisições        |
| Resend            | Envio de e-mails               |
| RxJS              | Programação reativa            |

### Ferramentas e Qualidade de Código

- **Versionamento e colaboração:** Git e GitHub.
- **Padronização e qualidade:** ESLint e Prettier.
- **Testes de Frontend:** Jest, React Testing Library e Playwright.

## Organização dos projetos

A aplicação está dividida em dois projetos independentes:

```text
kairos/
│
├── projeto-kairos/
│   └── Frontend
│
└── api-kairos/
    └── Backend
```

### Frontend

```bash
# Acesse a pasta do frontend
cd projeto-kairos

# Instale as dependências
npm install

# Inicie o ambiente de desenvolvimento
npm run dev



> Configure as variáveis de ambiente necessárias para cada aplicação antes de iniciar os serviços.

## Objetivo do projeto

O desenvolvimento da Kairos Industrial representa a aplicação prática de conhecimentos em desenvolvimento full stack, abrangendo construção de interfaces, arquitetura backend, integração entre sistemas, gerenciamento de dados, autenticação e comunicação em tempo real.

O projeto também proporciona experiência com desenvolvimento de funcionalidades voltadas a necessidades reais de uma aplicação empresarial.

```
