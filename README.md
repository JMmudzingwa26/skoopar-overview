# Skoopar: doorstep pickup for online returns

*In development*

A reverse logistics platform connecting customers, drivers and businesses. I'm a co-founder and the developer on a three-person team.

## Features

- Return scheduling, including same-day pickup windows
- Package tracking
- Driver assignment and routes
- Notifications
- Role-based dashboards for customers, drivers and admins

## Architecture

```mermaid
flowchart LR
  C[Customer app and web<br/>Expo / React Native] --> API
  D[Driver app<br/>Expo / React Native] --> API
  A[Website and admin dashboard<br/>Next.js] --> API
  API[API routes and scheduled jobs<br/>Next.js on Vercel] --> F[(Firebase<br/>Firestore and Storage)]
  API --> S[Stripe<br/>payments and driver payouts]
  API --> N[Resend and Twilio<br/>email and SMS]
```

## Engineering problems I worked on

- **One payment, one order.** Order creation runs in a Firestore transaction with a unique key per order, so repeated or concurrent requests can't create duplicates.
- **Payments that survive failures.** If a Stripe call times out, the system checks with Stripe before recording a result, and a scheduled job reconciles anything left unfinished.
- **Drivers claiming the same route.** Claims, pickups and drop-offs are transactional and idempotent, so a double tap doesn't count twice.
- **Access by role.** The server checks permissions for customers, drivers and staff on each request, backed by Firestore security rules.

## Testing

Unit tests with Vitest, plus separate suites for security rules, concurrency, payments and the full order lifecycle using the Firebase emulator and Stripe test mode.

## Code sample

[`samples/pickupWindows.ts`](samples/pickupWindows.ts) decides whether a pickup window can still be booked, with [tests](samples/pickupWindows.test.ts). The website and server share the same rule.

## Stack

TypeScript, React Native, Expo, Next.js, Firebase/Firestore, Stripe, Vercel, Vitest

I use Claude Code to support implementation, debugging and refactoring.

The full source code is private.
