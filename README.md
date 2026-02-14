# Web-Tech — Recipe Finder (TheMealDB SPA)

A lightweight single-page web app that lets you search meals by name and view full recipe details using **TheMealDB** public API. :contentReference[oaicite:1]{index=1}

## Features
- 🔎 **Search recipes by meal name** (calls TheMealDB search endpoint) :contentReference[oaicite:2]{index=2}
- 🧾 **Recipe details view** with:
  - Category + Area
  - Ingredients + measurements (parsed from `strIngredient1..20` / `strMeasure1..20`)
  - Instructions :contentReference[oaicite:3]{index=3}
- ▶️ **YouTube link when available** (shows a “no video” message if missing) :contentReference[oaicite:4]{index=4}
- ↩️ **Back to Results** keeps your previous search results without re-fetching :contentReference[oaicite:5]{index=5}
- ⌨️ Basic keyboard accessibility (cards behave like buttons and open on Enter/Space) :contentReference[oaicite:6]{index=6}

## Tech Stack
- HTML + CSS + Vanilla JavaScript :contentReference[oaicite:7]{index=7}
- External API: [TheMealDB](https://www.themealdb.com/)

## Project Structure
```text
.
├── main.html     # UI layout (search + results + detail sections)
├── app.js        # SPA logic + API calls + rendering
└── style.css     # Styling
