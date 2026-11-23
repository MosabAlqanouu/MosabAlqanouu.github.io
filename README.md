# Mosab Alqanou — Portfolio · مصعب القانوع

🌐 **Live:** https://mosabalqanouu.github.io

Personal portfolio of **Mosab Muhannad Alqanou**, Full Stack Developer from Gaza.
Bilingual (Arabic / English), responsive, and built with plain HTML, CSS and JavaScript.

## ✨ Sections
- **Hero & About** — profile, role and contact buttons
- **Skills** — Web development, Java & OOP, Databases (MySQL), Meta Ads, Video editing
- **Projects**
  - **Al-Muhannad Pharmacy (صيدلية المهند)** — case study of an e-commerce storefront for a real 24/7 pharmacy in North Gaza
  - **Equipment Checkout System** — React app for lending and tracking equipment
  - Latest public repositories, loaded live from the GitHub API
- **Fingerprint Wall (حائط البصمات)** — every visitor can leave a unique, name-generated SVG fingerprint and a short note
- **Contact** — Email, WhatsApp, LinkedIn, X and GitHub

## 🛠 Tech
HTML5 · CSS3 · Vanilla JavaScript · SVG · Supabase (PostgreSQL + REST + Row Level Security) · GitHub Pages · GitHub Actions

## 🧬 Fingerprint Wall — how it works
- Prints are stored in a Supabase table (`fingerprints`) through its REST API.
- Row Level Security allows anyone to **read** and **add** prints, but nobody can edit or delete them from the site.
- A database trigger blocks duplicates and limits the wall to 10 new prints per minute; links and offensive words are rejected.
- Each fingerprint is generated deterministically from the visitor's name and print number, so no two look the same.
- [`supabase/setup.sql`](supabase/setup.sql) creates the table, policies and trigger.
- [`.github/workflows/keep-supabase-alive.yml`](.github/workflows/keep-supabase-alive.yml) pings the database every 3 days so the free Supabase project is not paused. It needs two repository secrets: `SUPABASE_URL` and `SUPABASE_KEY` (publishable key).

> The publishable key in `index.html` is meant to be public — access is controlled by the RLS policies.

## 📬 Contact
- Email: mosabalqanou@icloud.com
- LinkedIn: [mosab-alqanou](https://www.linkedin.com/in/mosab-alqanou-16427541b)
- X: [@MosabDeve](https://x.com/MosabDeve)
