# Routinob — Development Context for Codex

You are helping develop **Routinob**, a personalized beauty and personal-care recommendation platform.

For the MVP, the platform focuses exclusively on **hair care**.

Before modifying or generating code:

1. Inspect the existing project structure and current implementation.
2. Reuse the existing architecture, naming conventions, dependencies, and coding style.
3. Do not replace working code or introduce major architectural changes unless they are necessary.
4. Keep the MVP simple, testable, deterministic, and explainable.
5. Do not over-engineer features that are outside the current MVP scope.
6. Clearly explain important changes before or after implementing them.
7. When a requirement is not yet implemented, distinguish between:

   * current implementation,
   * proposed implementation,
   * future improvement.

## Product Objective

Routinob helps users:

* identify their hair-care needs,
* receive suitable product recommendations,
* create a personalized hair-care routine,
* view personalized product usage instructions,
* save routines and recommendations in their profile,
* track which recommended products have been purchased,
* select one routine as their active routine.

## MVP Scope

The MVP supports only:

* Hair care
* Complete hair-care routine recommendations
* Specific hair-product recommendations
* Questionnaire-based assessment
* Optional free-text user considerations
* Structured rule extraction through an LLM
* Deterministic product filtering and ranking
* Routine creation
* Product replacement and removal
* Usage instructions
* Saving routines to the user profile
* Purchase-state tracking

Do not add unrelated beauty categories such as skin care, body care, nail care, or makeup unless explicitly requested.

## Main Recommendation Modes

The platform supports two recommendation modes.

### 1. Complete Hair-Care Routine

The user answers questions about:

* hair condition,
* hair type,
* scalp condition,
* primary concerns,
* lifestyle,
* budget,
* preferences,
* restrictions.

The user may also enter additional free-text information.

The system flow is:

1. Save the structured questionnaire answers.
2. Send only the optional free-text input to the LLM.
3. Convert the free-text input into structured rules or constraints.
4. Pass questionnaire answers and extracted rules to the Rule Engine.
5. Determine the user's main hair-care needs.
6. Retrieve eligible products from the database.
7. Apply hard filters.
8. Rank the remaining products.
9. Build a valid complete routine.
10. Allow the user to remove or replace products.
11. Save the routine in the user's profile.

A completed assessment should be reused whenever possible. The user should not be forced to answer the same questions again unless the relevant information has changed.

### 2. Specific Product Recommendation

The user selects a product category, such as:

* shampoo,
* conditioner,
* hair mask,
* hair oil,
* anti-hair-loss product,
* curly-hair product.

The system should ask only the questions relevant to the selected product category.

The flow is:

1. Collect category-specific questionnaire answers.
2. Collect optional free-text restrictions or preferences.
3. Convert the free text into structured rules.
4. Pass the structured information to the Rule Engine.
5. Filter and rank eligible products.
6. Display several suitable products.
7. Display an explanation for each recommendation.
8. Allow the user to save, replace, or select a product for purchase.

## Critical Architecture Rule

The LLM must **not** directly select, rank, or recommend final products.

The LLM is responsible only for converting unstructured user input into structured data.

Example input:

```text
My hair becomes very frizzy after showering, and I do not like products with strong fragrances.
```

Example output:

```json
{
  "needs": ["anti_frizz"],
  "avoid": ["strong_fragrance"],
  "preferences": [],
  "confidence": 0.91
}
```

The final product selection must be handled by:

* the Rule Engine,
* database filters,
* the ranking system,
* the Routine Builder.

Never implement a flow where the product database is sent to the LLM and the LLM chooses the final recommendations.

## Responsibility Separation

Keep the following responsibilities separate.

### Questionnaire

Collects explicit, structured user information.

### LLM Rule Extractor

Converts optional free-text information into validated structured rules.

It should return predictable JSON that can be validated using a schema.

Possible fields may include:

```json
{
  "needs": [],
  "avoid": [],
  "preferences": [],
  "conditions": [],
  "confidence": 0
}
```

The exact schema should remain controlled by the application.

### Rule Engine

Determines user needs and applies deterministic eligibility rules.

Examples:

* exclude products containing avoided ingredients,
* exclude products outside the selected budget,
* require compatibility with the user's hair or scalp condition,
* enforce category-specific requirements,
* apply hard medical or safety restrictions when available.

### Product Database

Stores structured product information, including:

* product name,
* brand,
* product category,
* price,
* ingredients,
* suitable hair types,
* suitable scalp types,
* supported concerns,
* restrictions,
* fragrance properties,
* usage information,
* compatibility information,
* availability status.

### Ranking System

Ranks products that have already passed the hard eligibility filters.

Ranking should be deterministic and explainable.

A recommendation explanation should be generated from the actual matched attributes and ranking factors, not invented by the LLM.

### Routine Builder

Creates a valid routine from ranked products.

It must enforce routine compatibility, order, and category requirements.

### User Profile

Stores:

* previous assessments,
* explicit preferences,
* extracted rules,
* saved product recommendations,
* generated routines,
* routine products,
* purchased products,
* usage instructions,
* active routine,
* archived routines.

## Usage Instructions

Every recommended product or routine should provide a feature such as:

**View Usage Instructions**

Usage instructions may include:

* product application order,
* approximate amount,
* recommended time of use,
* number of uses per week,
* waiting time between products,
* general precautions,
* incompatible products or ingredients.

Usage instructions may be personalized using the user's routine, preferences, restrictions, and additional considerations.

However, after instructions are generated, they must be stored in the database.

Do not call the LLM every time the user opens the instructions.

Regenerate instructions only when relevant data changes, such as:

* the routine products change,
* a product is replaced,
* an important user condition changes,
* the instruction-generation schema changes.

The stored instructions should be available both before and after purchase.

## Routine Persistence

A recommended routine must be saved before purchase.

Users should be able to:

* leave the page,
* return later,
* view the same routine,
* access its usage instructions,
* remove products,
* replace products,
* purchase some or all products.

Do not treat the routine as temporary frontend-only state.

The database should remain the source of truth.

## Routine and Purchase Statuses

A routine may have one of these statuses:

```text
RECOMMENDED
PARTIALLY_PURCHASED
FULLY_PURCHASED
ACTIVE
ARCHIVED
```

Purchase state should preferably be tracked per routine item or product.

The routine status should then be derived or updated based on its items.

Expected behavior:

* No purchased items → `RECOMMENDED`
* Some purchased items → `PARTIALLY_PURCHASED`
* All required items purchased → `FULLY_PURCHASED`
* Selected as the current routine → `ACTIVE`
* Removed from normal use but retained in history → `ARCHIVED`

Only one routine should normally be active for a user within the same care category.

## Recommendation Explanations

Every recommended product should have an explainable reason.

The explanation should be based on structured facts, such as:

* matched user need,
* compatible hair type,
* compatible scalp type,
* budget match,
* preferred fragrance level,
* avoided ingredient not present,
* routine compatibility.

Example:

```text
This shampoo was recommended because it supports oily scalp care, matches your budget, and does not contain the fragrance restriction saved in your profile.
```

Do not generate vague explanations such as:

```text
This is a great product for you.
```

## Data Reuse and Caching

Avoid repeating work unnecessarily.

Reuse previously stored information when it is still valid:

* questionnaire answers,
* user preferences,
* extracted rules,
* generated routines,
* usage instructions,
* recommendation explanations where appropriate.

LLM calls should be treated as expensive and should only occur when necessary.

Store enough metadata to determine whether an LLM-generated result is stale.

Possible metadata includes:

* generation timestamp,
* prompt or schema version,
* related assessment ID,
* related routine version,
* related product IDs,
* input hash.

## Validation and Safety

All LLM responses must be validated before being stored or used.

Do not trust raw LLM output.

Use:

* a strict JSON schema,
* enums for known needs and restrictions,
* validation,
* normalization,
* error handling,
* confidence thresholds where appropriate.

Unknown or unsupported values should not silently affect the recommendation engine.

The system should either:

* ignore them safely,
* map them to a supported value,
* store them for review,
* ask the user for clarification.

## Suggested High-Level System Flow

```text
User
  ↓
Hair-care mode selection
  ↓
Questionnaire
  ↓
Optional free-text information
  ↓
LLM structured-rule extraction
  ↓
Schema validation and normalization
  ↓
Rule Engine
  ↓
Product hard filtering
  ↓
Deterministic ranking
  ↓
Routine Builder or product recommendations
  ↓
Recommendation explanations
  ↓
Save results in database
  ↓
Product removal or replacement
  ↓
Stored usage instructions
  ↓
Purchase tracking
  ↓
Active routine
```

## Implementation Principles

When generating code for this project:

* Prefer small, focused modules.
* Use strong typing.
* Use database enums or application enums for stable states.
* Validate all external and LLM-generated data.
* Keep business logic out of UI components.
* Keep product eligibility rules separate from ranking logic.
* Keep ranking logic separate from routine construction.
* Use transactions when updating routines and their items together.
* Preserve historical user routines instead of overwriting them.
* Avoid duplicate assessments and duplicate generated instructions.
* Make all recommendation decisions traceable.
* Add tests for business rules and state transitions.
* Do not rely on the frontend to enforce important business rules.
* Do not hard-code product recommendations.
* Do not use the LLM as the Rule Engine.
* Do not implement features outside the MVP unless explicitly requested.

## Working With the Existing Repository

For every coding task:

1. Inspect the relevant existing files.
2. Identify the current data models and application flow.
3. Explain which files need to change.
4. Make the smallest coherent implementation.
5. Preserve existing functionality.
6. Run or suggest relevant validation commands.
7. Mention any assumptions or incomplete dependencies.
8. Do not claim that code is working unless it has been checked through available tests, type checking, linting, migrations, or runtime validation.

When creating Prisma models or migrations:

* follow the existing Prisma version and project configuration,
* inspect `prisma.config.ts` and `schema.prisma`,
* do not use deprecated Prisma configuration patterns,
* preserve existing migrations,
* use clear relations, indexes, enums, and constraints,
* avoid destructive schema changes unless explicitly requested.

The final system must remain deterministic, explainable, testable, and suitable for a one-week MVP implementation.
    