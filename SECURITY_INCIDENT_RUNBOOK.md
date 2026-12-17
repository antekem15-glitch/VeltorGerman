# Security Incident Runbook — DACH 48h Firmen-Website (VeltorWeb)

Gültig für: `veltorweb.com`, `/api/lead-capture`, `/api/consent-state`, `/api/webhook-status`, Supabase (`public.dach_48h_leads`), Upstash Redis und Telegram-Alert-Routing.

---

## 1. Erkennung & Alarmierung (Detection)

1. **Ops-Alert-Webhook (`ALERT_WEBHOOK_URL`):** Automatische, PII-freie Alarme bei:
   - `supabase_insert_failed` / `supabase_exception`
   - `lead_persistence_unconfigured` / `lead_delivery_both_failed`
   - `webhook_status_db_failed`
2. **Serverless- & Error-Monitoring (Vercel Function Logs):**
   - Überwache strukturierte Events: `[dach48h-ratelimit-local-fallback]`, `[dach48h-no-persistence-configured]`, `[dach48h-supabase-error]`, `[dach48h-webhook-db-error]`, `[dach48h-consent-legacy-migration]`, `[48h-Funnel-ErrorBoundary]`.
3. **Sofort-Triage (erste 30 Minuten):**
   - Umfang bestimmen (betroffene Routen, Zeitraum, Datensätze in `public.dach_48h_leads`, unautorisierte Zugriffe in Supabase Auth/Postgres Logs).
   - Beweise sichern (Vercel Logs, Supabase Audit Logs, Upstash Metriken) **ohne** Klartext-PII in ungeschützte Chat-Kanäle zu kopieren.

---

## 2. 72-Stunden-Meldepfade (Multi-Jurisdiction Breach Notification)

Bei einer Verletzung des Schutzes personenbezogener Daten (Art. 33 DSGVO bzw. nationale Äquivalente) beginnt die **72-Stunden-Frist** ab Kenntniserlangung.

| Jurisdiktion | Zuständige Aufsichtsbehörde | Meldeweg & Besonderheiten |
|---|---|---|
| **Österreich (AT)** | **Österreichische Datenschutzbehörde (DSB)**, Barichgasse 40–42, 1030 Wien | Online-Meldung über `dsb.gv.at` / Formular nach Art. 33 DSGVO (72 h). |
| **Deutschland (DE) — Privatunternehmen** | **Zuständige Landesdatenschutzbeauftragte (LDI / LfDI / BayLDA / BlnBDI etc.)** nach Bundesland des Sitzes | Meldung über das jeweilige Landesportal (72 h). *(Hinweis: Der **BfDI** ist ausschließlich für Bundesbehörden und bestimmte Telekommunikations-/Postdienste zuständig, nicht für reguläre Privatunternehmen.)* |
| **Deutschland (DE) — Bundesstellen** | **Der Bundesbeauftragte für den Datenschutz und die Informationsfreiheit (BfDI)**, Graurheindorfer Str. 153, 53117 Bonn | Online-Portal `bfdi.bund.de` (72 h, nur bei Bundesstellen/Sonderzuständigkeit). |
| **Schweiz (CH)** | **Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter (EDÖB)**, Feldeggweg 1, 3003 Bern | Meldung „so rasch als möglich“ über das EDÖB-Meldeportal (`edoeb.admin.ch`) bei hohem Risiko (Art. 24 revDSG). |
| **Vereinigtes Königreich (UK)** *(falls künftig UK-Betroffene)* | **Information Commissioner’s Office (ICO)**, Wycliffe House, Wilmslow | UK GDPR Art. 33 / DPA 2018 Meldung binnen 72 h über `ico.org.uk`. |
| **Irland (IE)** *(falls künftig IE-Betroffene)* | **Data Protection Commission (DPC)**, 21 Fitzwilliam Square South, Dublin 2 | EU GDPR Art. 33 / Irish DPA 2018 Meldung binnen 72 h über `dataprotection.ie`. |

### Benachrichtigung betroffener Personen (Art. 34 DSGVO)
Eine unverzügliche direkte Benachrichtigung der betroffenen Personen ist erforderlich, wenn die Verletzung voraussichtlich ein **hohes Risiko** für deren persönliche Rechte und Freiheiten zur Folge hat (z. B. Abfluss unverschlüsselter Kontakt-, Zahlungs- oder vertraulicher Geschäftsdaten ohne wirksame Verschlüsselung/Gegenmaßnahmen). Inhalt: Art der Verletzung in klarer Sprache, Ansprechpartner (`info@veltorweb.com`), wahrscheinliche Folgen und ergriffene Schutzmaßnahmen.

---

## 3. Kompromittierung eines LLM-Anbieters & Zero-Downtime Secret-Rotation

*(Gilt vorbeugend sowohl für bestehende Services als auch für künftige LLM-/KI-Erweiterungen.)*

### Schrittfolge bei Verdacht auf Key-Leak oder Provider-Kompromittierung
1. **Sofortige Sperrung & Rotation in der Provider-Konsole** (innerhalb von 15 Minuten): Kompromittierten Key sofort widerrufen und neuen Key erzeugen.
2. **30-Tage-Audit-Log-Prüfung:** Provider-Usage-Logs, IP-Zugriffe, Supabase Postgres/API Logs und Vercel Deployment Logs der letzten **30 Tage** auf anomale Abrufe, Datenabfluss oder Prompt-/Log-Offenlegung prüfen.
3. **Verbindliche Rotationsreihenfolge nachgelagerter Secrets** (wenn Prompts, Logs oder Env-Snapshots betroffen sein könnten):
   1. **LLM-Provider-Keys** (falls aktiv: OpenAI / Anthropic / Groq / Google AI)
   2. **E-Mail-/Transactional-Keys** (z. B. Resend / SMTP-Passwörter)
   3. **`SUPABASE_SERVICE_ROLE_KEY`** (in Supabase regenerieren → in Vercel Env setzen → sofort neu deployen)
   4. **`TELEGRAM_BOT_TOKEN`** (via `@BotFather` `/revoke` → neuen Token in Vercel setzen)
   5. **`UPSTASH_REDIS_REST_TOKEN`** (in Upstash rotieren → Vercel aktualisieren)
   6. **`WEBHOOK_SIGNING_SECRET`** (neuen ≥ 32-Byte-Key erzeugen, im Webhook-Sender & Vercel synchron aktualisieren)
   7. **`CONSENT_SIGNING_SECRET` ohne Downtime rotieren:**
      - Schritt A: Bisherigen Wert von `CONSENT_SIGNING_SECRET` nach `CONSENT_SIGNING_SECRET_PREVIOUS` kopieren.
      - Schritt B: Neuen ≥ 32-Byte-Zufallswert als `CONSENT_SIGNING_SECRET` setzen und deployen (`GET /api/consent-state` signiert bestehende Cookies automatisch auf den neuen Key um).
      - Schritt C: Nach Ablauf der Übergangsfrist `CONSENT_SIGNING_SECRET_PREVIOUS` wieder entfernen.

### Downtime-Vermeidung
- Neue Secrets immer vor dem Widerruf des alten Keys (wo Dual-Key-Support besteht, wie bei `CONSENT_SIGNING_SECRET_PREVIOUS`) oder unmittelbar vor dem Vercel-Redeploy eintragen.
- Nach jeder Rotation Smoke-Test über `npm run test:api` sowie einen echten Test-Submit gegen Staging/Production durchführen.

---

## 4. Dauerhafter Hinweis zu HSTS Preload (`hstspreload.org`)

In `vercel.json` ist der Header `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` gesetzt.

> **WICHTIG:** Eine Eintragung der Domain auf **hstspreload.org** ist faktisch **dauerhaft (permanent)**. Sobald Browser die Domain in ihre eingebaute Preload-Liste übernehmen, **verweigern sie jegliche unverschlüsselte HTTP-Verbindung** für die Hauptdomain **und sämtliche Subdomains** (auch interne oder ältere Test-Subdomains). Die Entfernung aus der Preload-Liste kann Monate bis Jahre dauern. Reiche die Domain erst dann bei `hstspreload.org` ein, wenn HTTPS für alle Subdomains dauerhaft garantiert ist.
