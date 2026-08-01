# Routinob

Routinob is a Next.js hair-care recommendation MVP. Its conversational
assessment uses a small internal Python service to turn Persian free text into
validated facts. Product filtering, ranking, explanations, and routine
construction remain deterministic application logic and are never delegated to
the LLM.

The adaptive v2 flow records primary and secondary concerns, scalp symptoms,
color and bleach exposure, heat styling, hair-loss pattern when relevant,
special contexts, fragrance preference, and per-product budget. Medical safety
signals stop recommendation generation until professional review is complete.
Ingredient-review contexts remain visible as explicit caveats on deterministic
product candidates; they do not become product-selection instructions for the
model.

## Hair product catalog

The MVP seed contains a source-backed Iranian-market catalog. Each active
product has a primary image, size, form, suitability fields, concerns,
ingredient highlights, benefits, usage guidance, stock state, a source URL,
and a TOMAN price observation. Price observations are append-only in
`ProductPriceSnapshot`; `Product.price` is the current denormalized value used
by the deterministic filter and ranking engine.

Run the idempotent catalog seed after applying migrations:

```bash
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

Catalog prices are observations with `priceCheckedAt`, source, confidence, and
expiry metadata—not a promise that a retailer will keep the same price. Refresh
the seed evidence before presenting an old snapshot as current. Unsupported
color-safety or fragrance claims remain unknown. Known conflicts fail closed;
unknown claims can appear as lower-scored candidates with an explicit caveat.

## Recommended hair routines

The recommendation result includes both ranked individual products and a
deterministic multi-step routine. The routine builder selects the highest-ranked
compatible option for cleansing and conditioning, then adds treatment,
leave-in, or scalp-care steps only when the assessment makes them relevant.
Users can include or remove each item, see both the full routine cost and their
selected total, and persist the selection with per-item price and instruction
snapshots. The LLM does not choose routine products.

## Prerequisites

- Node.js and npm
- Python 3.11–3.13 (Python 3.12 is used by Docker)
- Docker, for PostgreSQL and optionally the Python service

## Configuration

Copy `.env.example` to `.env`, keep the database settings, and set:

```dotenv
HAIR_AI_SERVICE_URL=http://127.0.0.1:8011
HAIR_AI_SERVICE_TOKEN=<a-long-random-internal-token>
HAIR_AI_PROVIDER=gemini
GEMINI_API_KEY=<your-free-server-side-gemini-api-key>
GEMINI_HAIR_ASSESSMENT_MODEL=gemini-3.5-flash
```

Generate the internal token locally, for example:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

`GEMINI_API_KEY` is consumed only by the Python service. Never prefix any of
these values with `NEXT_PUBLIC_` and never commit the real `.env` file. OpenAI
remains an optional fallback through `HAIR_AI_PROVIDER=openai`.

Create a free Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
The Gemini free tier has provider rate limits and Google marks free-tier content
as usable for product improvement, so do not use real sensitive user data in
development or demos.

## Local development

Install the web application and start PostgreSQL:

```bash
npm install
docker compose --env-file .env -f docker/compose.yaml up -d postgres
npx prisma generate
npx prisma migrate dev
```

Create the Python environment:

```bash
cd services/hair-assessment-ai
python -m venv .venv
```

Activate it, then install the service and its test dependencies:

```bash
# PowerShell
.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"

# bash/zsh
source .venv/bin/activate
python -m pip install -e ".[dev]"
```

Return to the repository root. One command starts Next.js and the Python service;
it automatically uses the project virtual environment and shares an ephemeral
internal service token when one is not configured:

```bash
npm run dev
```

The web application is available at
[http://localhost:3000](http://localhost:3000), and the Python health endpoint
is at [http://localhost:8011/health](http://localhost:8011/health).
Use `npm run dev:web` when you intentionally want to run only Next.js, or
`npm run ai:dev` for only the Python service.

Alternatively, run PostgreSQL and the AI service in Docker:

```bash
docker compose --env-file .env -f docker/compose.yaml up -d postgres hair-assessment-ai
npm run dev:web
```

## Validation

```bash
cd services/hair-assessment-ai
python -m pytest
python -m ruff check .
```

From the repository root:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```
