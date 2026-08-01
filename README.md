<img width="1736" height="902" alt="image" src="https://github.com/user-attachments/assets/251d0cc1-45dd-4211-94bc-75f732c2a640" /># Routinob

> **An AI-assisted, deterministic hair-care recommendation platform built with Next.js, TypeScript, Prisma, PostgreSQL, and Python.**

![Routinob Landing Page](docs/images/landing-page.png)

*A personalized hair-care experience powered by explainable business logic, not AI decision-making.*

---

## Overview

Routinob is an AI-assisted hair-care recommendation platform that delivers personalized product recommendations and complete hair-care routines while keeping every recommendation **deterministic, explainable, and reproducible**.

Rather than allowing a Large Language Model (LLM) to recommend products directly, Routinob separates natural language understanding from business logic. AI is responsible only for understanding optional Persian free-text provided by users and converting it into structured facts. Product filtering, ranking, safety validation, and routine construction are performed entirely by deterministic application logic.

This architecture ensures that identical user inputs always produce identical recommendations while remaining transparent, testable, and easy to maintain.

---

## Screenshots

| Landing Page              
| ------------------------- 
| <img width="1736" height="902" alt="image" src="https://github.com/user-attachments/assets/c087fc34-b485-48a8-aac8-9d900c91e9f1" />




| Product Recommendations              | Personalized Routine         |
| ------------------------------------ | ---------------------------- |

<img width="1686" height="886" alt="image" src="https://github.com/user-attachments/assets/875f9dd0-e433-4a8e-bf7a-d252bbdc065f" />


<img width="619" height="907" alt="image" src="https://github.com/user-attachments/assets/e024f380-cac6-4201-98f1-90e579c2e9da" />


<img width="1463" height="884" alt="image" src="https://github.com/user-attachments/assets/a9a5591d-e943-4191-a9b7-cb9cfb32d95e" />


---

# Features

## Personalized Hair Assessment

The adaptive assessment collects comprehensive information about the user's hair profile, including:

* Hair type and texture
* Scalp condition
* Primary and secondary hair concerns
* Hair loss patterns
* Coloring and bleaching history
* Heat styling frequency
* Lifestyle preferences
* Budget per product category
* Fragrance preferences
* Medical safety indicators
* Additional Persian free-text notes

The questionnaire adapts dynamically so users only answer questions relevant to their situation.

---

## AI-Assisted Information Extraction

The internal Python service uses an LLM exclusively for converting optional Persian free-text into structured constraints.

Example:

> "My hair becomes extremely frizzy after showering and I dislike strong fragrances."

becomes

```json
{
  "needs": ["anti_frizz"],
  "avoid": ["strong_fragrance"]
}
```

The LLM **never**:

* recommends products
* ranks products
* builds routines
* performs safety validation
* makes medical decisions

Its sole responsibility is transforming unstructured language into structured data that can be processed by the recommendation engine.

---

## Deterministic Recommendation Engine

Every recommendation is generated using deterministic business rules.

The recommendation engine:

* Filters incompatible products
* Applies hard safety constraints
* Scores eligible products
* Ranks candidates
* Generates recommendation explanations
* Builds complete multi-step routines

No recommendation depends on AI-generated reasoning.

---

## Hair Product Catalog

The MVP includes a curated catalog of products available in the Iranian market.

Each product contains:

* Brand
* Category
* Primary image
* Product size
* Product form
* Hair suitability
* Scalp suitability
* Supported concerns
* Ingredient highlights
* Benefits
* Usage instructions
* Current availability
* Current price
* Price history
* Source URL

Price observations are stored as append-only records in `ProductPriceSnapshot`.

`Product.price` stores the latest denormalized value used by the deterministic ranking engine.

Price observations include:

* observation date
* confidence
* source
* expiration metadata

They represent historical observations rather than guaranteed retailer prices.

---

## Personalized Routine Builder

Instead of recommending isolated products, Routinob builds complete compatible routines.

Depending on user needs, a routine may include:

* Shampoo
* Conditioner
* Hair Mask
* Leave-in Treatment
* Hair Oil
* Scalp Serum

Users can:

* Include or remove products
* Replace products with alternatives
* Compare total routine costs
* Save routines
* Preserve per-item price snapshots
* Preserve usage instruction snapshots

The LLM never selects routine products.

---

## Safety-First Design

Medical safety indicators immediately stop recommendation generation until professional review is appropriate.

Known ingredient conflicts fail closed.

Unknown ingredient interactions remain visible as explicit caveats rather than becoming AI recommendations.

Safety always takes precedence over recommendation quality.

---

# Architecture

![Architecture Diagram](docs/images/architecture.png)

```text
                 User
                  │
                  ▼
        Adaptive Questionnaire
                  │
                  ▼
     Optional Persian Free Text
                  │
                  ▼
       Python Hair Assessment AI
                  │
                  ▼
        Structured User Facts
                  │
                  ▼
            Rule Engine
                  │
                  ▼
        Product Filtering
                  │
                  ▼
         Product Ranking
                  │
                  ▼
         Routine Builder
                  │
                  ▼
      Recommendation Result
```

---

# Technology Stack

| Layer            | Technology             |
| ---------------- | ---------------------- |
| Frontend         | Next.js                |
| Language         | TypeScript             |
| Backend          | Next.js Route Handlers |
| Database         | PostgreSQL             |
| ORM              | Prisma                 |
| Styling          | Tailwind CSS           |
| Validation       | Zod                    |
| AI Service       | Python                 |
| LLM Providers    | Gemini / OpenAI        |
| Containerization | Docker                 |

---

# Project Structure

```text
app/
components/
lib/
prisma/
services/
    hair-assessment-ai/
docker/
public/
```

---

# Prerequisites

* Node.js
* npm
* Python 3.11–3.13
* Docker

---

# Configuration

Copy:

```bash
cp .env.example .env
```

Configure the following variables:

```env
HAIR_AI_SERVICE_URL=http://127.0.0.1:8011

HAIR_AI_SERVICE_TOKEN=<your-random-internal-token>

HAIR_AI_PROVIDER=gemini

GEMINI_API_KEY=<your-api-key>

GEMINI_HAIR_ASSESSMENT_MODEL=gemini-3.5-flash
```

Generate a secure internal service token:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

The API key is consumed **only** by the internal Python service.

Never expose these values using `NEXT_PUBLIC_*`.

OpenAI is supported as an optional fallback provider.

---

# Installation

Install project dependencies:

```bash
npm install
```

Start PostgreSQL:

```bash
docker compose --env-file .env -f docker/compose.yaml up -d postgres
```

Generate Prisma Client:

```bash
npx prisma generate
```

Run database migrations:

```bash
npx prisma migrate dev
```

Seed the product catalog:

```bash
npx prisma db seed
```

---

# Python AI Service

Create a virtual environment:

```bash
cd services/hair-assessment-ai

python -m venv .venv
```

Activate it.

PowerShell

```powershell
.venv\Scripts\Activate.ps1
```

Bash / Zsh

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
python -m pip install -e ".[dev]"
```

---

# Running the Application

Start both Next.js and the Python AI service:

```bash
npm run dev
```

Application:

```
http://localhost:3000
```

Health endpoint:

```
http://localhost:8011/health
```

Alternatively:

Run only the frontend:

```bash
npm run dev:web
```

Run only the AI service:

```bash
npm run ai:dev
```

---

# Validation

Python:

```bash
python -m pytest

python -m ruff check .
```

Frontend:

```bash
npm test

npm run lint

npm run typecheck

npm run build
```

---

# Design Principles

* Deterministic recommendation engine
* Explainable decision making
* AI only for language understanding
* Medical-first safety rules
* Modular architecture
* Separation of concerns
* Testable business logic
* Replaceable AI providers
* Source-backed product catalog
* Transparent recommendation pipeline

---

# Roadmap

* ✅ Adaptive Hair Assessment
* ✅ Persian Free-text Understanding
* ✅ Deterministic Recommendation Engine
* ✅ Personalized Routine Builder
* ✅ Product Catalog
* ✅ Price Snapshot System
* ⏳ Vendor Integration
* ⏳ Authentication
* ⏳ User Profiles
* ⏳ Saved Routines
* ⏳ Purchase Tracking
* ⏳ Routine Analytics
* ⏳ Multi-language Support

---

# License

This project is currently under active development. License information will be added before the first public release.
