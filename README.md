# Quick Appointment

A UI prototype for a fast, keyboard-first modal that lets veterinary-practice receptionists create appointments in seconds.

Built with **React + TypeScript + Vite** and **Ant Design v6**.

## The flow

A single progressive-disclosure column that reveals each step as the previous one completes:

1. **Patient** — search by pet name, owner surname, postcode or mobile; inline pet picker for multi-pet owners.
2. **Type** — compact, filterable, keyboard-navigable list of appointment types (recognition over recall).
3. **When** — natural-language date/time entry (e.g. "tomorrow 2pm") with dynamic availability shown as **practitioner rows**. The last-seen vet is pinned first for continuity of care; if the requested time is booked, the nearest available slots are surfaced.
4. **Details** — duration, reason/notes, and owner notification.

Press <kbd>N</kbd> to open the modal; the happy path is fully keyboard-driven.

> All patient, availability and practitioner data is mock/generated — this is a front-end prototype only.

## Develop

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
```

## Deploy

Pushing to `main` builds and publishes to GitHub Pages via the workflow in
`.github/workflows/deploy.yml` (Pages source must be set to **GitHub Actions**).
