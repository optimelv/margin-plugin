# Margin

Margin is a free, open-source plugin for evidence-led English and German CV, cover-letter, and short application writing. It works with text or files that you choose to share in chat. Chat-only review does not need a Margin account.

Margin ist ein kostenloses Open-Source-Plugin für beleggestützte Lebensläufe, Anschreiben und kurze Bewerbungsantworten auf Deutsch und Englisch. Es arbeitet mit Texten oder Dateien, die du selbst im Chat teilst. Für die Prüfung im Chat brauchst du kein Margin-Konto.

[See a CV review, line by line](https://getmargin.si/cv-review) &nbsp;&nbsp; [Beispiel für einen CV-Check](https://getmargin.si/de/lebenslauf-check)

## Install in Codex / In Codex installieren

```sh
codex plugin marketplace add optimelv/margin-plugin
codex plugin add margin --marketplace margin-open-source
```

In the desktop app you can also select **Margin** in the **Margin** marketplace after the first command. Start a new chat and ask for a CV review. For a saved document, follow the sign-in prompt.

In der Desktop-App kannst du nach dem ersten Befehl auch im Marketplace **Margin** das Plugin **Margin** auswählen. Öffne einen neuen Chat und bitte um eine CV-Review. Für gespeicherte Dokumente führt dich das Plugin zur Anmeldung.

The [release ZIP](https://github.com/optimelv/margin-plugin/releases/latest) contains the same skills and the OpenAI portal settings. Die ZIP-Datei enthält dieselben Skills und die Einstellungen für das OpenAI-Portal.

## What it helps with / Wobei es hilft

- Reviews wording against the evidence you provide.
- Preserves dates, quantities, ownership, and uncertainty rather than inventing stronger claims.
- Adapts English and German register to the recipient.
- Separates content feedback from visual PDF checks.
- Supports early-career, graduate, technical-project, and experienced applications.

- Prüft Formulierungen anhand der Belege, die du teilst.
- Erhält Daten, Zahlen, Zuständigkeit und Unsicherheit, statt stärkere Behauptungen zu erfinden.
- Passt englischen und deutschen Ton an den Empfänger an.
- Trennt Inhaltshinweise von visuellen PDF-Prüfungen.
- Unterstützt Bewerbungen vom ersten Praktikum bis zur Berufserfahrung, auch mit technischen Projekten.

## Start in chat / Im Chat starten

Share the relevant CV excerpt and, if available, the job description. Say what you want to improve. For a letter, include the role, organisation, language, and any length limit.

Example: “I reconciled the monthly figures and flagged discrepancies for the finance lead. How can I make this bullet clearer without adding an outcome?”

Teile den relevanten CV-Ausschnitt und, wenn vorhanden, die Stellenanzeige. Beschreibe kurz dein Ziel. Für ein Anschreiben nenne Rolle, Organisation, Sprache und ein mögliches Längenlimit.

Beispiel: „Ich habe die Monatszahlen abgestimmt und Abweichungen für die Finanzleitung markiert. Wie kann ich diesen Stichpunkt klarer formulieren, ohne ein Ergebnis zu erfinden?“

If an outcome is unknown, use the contribution, method, scope, or collaboration you can support. Do not add a metric simply to make a bullet sound stronger.

Wenn ein Ergebnis unbekannt ist, nutze den belegbaren Beitrag, die Methode, den Umfang oder die Zusammenarbeit. Ergänze keine Kennzahl, nur damit ein Stichpunkt stärker klingt.

## Optional saved documents / Optionale gespeicherte Dokumente

To work on a saved Margin document, connect your own account through OAuth. The connection can read documents and prepare proposed or requested edits when you ask. You can revoke it in workspace settings. It does not submit applications, upload to application portals, or confirm a submission.

Um mit einem gespeicherten Margin-Dokument zu arbeiten, verbindest du dein eigenes Konto über OAuth. Die Verbindung kann Dokumente lesen und auf deine Anfrage Änderungen vorschlagen oder vornehmen. Du kannst sie in den Workspace-Einstellungen widerrufen. Sie versendet keine Bewerbungen, lädt nichts in Bewerbungsportale hoch und bestätigt keine Einreichung.

The hosted MCP endpoint is `https://getmargin.si/api/mcp`. Use it only in a client that supports OAuth. Chat-only review does not use this connection and does not require a Margin account.

Der gehostete MCP-Endpunkt ist `https://getmargin.si/api/mcp`. Nutze ihn nur in einem Client mit OAuth-Unterstützung. Für die Prüfung im Chat wird diese Verbindung nicht verwendet und kein Margin-Konto benötigt.

## Privacy and limits / Datenschutz und Grenzen

The two no-account tools return general writing guidance and an editable document schema. Their tool inputs contain no user CV or document text. If you share CV material in chat, your chat service handles it under its own terms. Do not share passwords, session cookies, or reusable tokens.

Die zwei Tools ohne Konto liefern allgemeine Schreibhinweise und das Schema für bearbeitbare Dokumente. Ihre Tool-Eingaben enthalten keinen CV oder Dokumenttext von dir. Wenn du CV-Material im Chat teilst, verarbeitet dein Chatdienst es nach seinen eigenen Bedingungen. Teile keine Passwörter, Session-Cookies oder wiederverwendbaren Tokens.

Suggestions are drafts, not proof of qualifications, legal advice, an ATS score, or a hiring prediction. Check suggested edits and your finished application before sending it.

Vorschläge sind Entwürfe, kein Nachweis von Qualifikationen, keine Rechtsberatung, kein ATS-Score und keine Einstellungsprognose. Prüfe vorgeschlagene Änderungen und deine fertige Bewerbung vor dem Versand.

## PDF preflight / PDF-Preflight

For a visually designed CV, share the rendered PDF or screenshots of every page. Check headings, date wrapping, clipped or overlapping text, page breaks, links, symbols, and selectable text. Ask for a layout result only after the document is actually inspected.

Für einen gestalteten Lebenslauf teile das gerenderte PDF oder Screenshots aller Seiten. Prüfe Überschriften, umbrochene Daten, abgeschnittenen oder überlappenden Text, Seitenumbrüche, Links, Symbole und auswählbaren Text. Bitte erst nach tatsächlicher Sichtprüfung um ein Layout-Ergebnis.

## Run locally / Lokal starten

From the package root, use Node.js 24 or newer:

```sh
npm ci
npm start
```

This starts the public no-account plugin over standard input and output. It provides general guidance only. It does not start a local Margin workspace or datastore, sign into a hosted account, or change a saved document.

Im Paket-Root brauchst du Node.js 24 oder neuer:

```sh
npm ci
npm start
```

Damit startet das öffentliche Plugin ohne Konto über die Standard-Ein- und Ausgabe. Es stellt nur allgemeine Hinweise bereit. Es startet keinen lokalen Margin-Workspace oder Datenspeicher, meldet sich nicht bei einem gehosteten Konto an und verändert kein gespeichertes Dokument.

Run the package checks with:

```sh
npm test
```

Die Paketprüfungen startest du mit:

```sh
npm test
```
