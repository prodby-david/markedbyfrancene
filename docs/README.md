# Project Documentation Index

Single source of truth for the `marked-byfrancene` Home-Service Makeup Reservation System (`apps/web` + `apps/api`).

## Context

- [Product Vision and Scope](context/product-vision-and-scope.md)
- [Product Backlog](context/product-backlog.md)
- [Actors and Roles](context/actors-and-roles.md)
- [System Context](context/system-context.md)
- [Domain Glossary](context/domain-glossary.md)

## Requirements

### Functional

- [Authentication and Accounts](requirements/functional/authentication-and-accounts.md)
- [Service Catalog and Pricing](requirements/functional/service-catalog-and-pricing.md)
- [Availability and Scheduling](requirements/functional/availability-and-scheduling.md)
- [Reservations and Slot Locking](requirements/functional/reservations-and-slot-locking.md)
- [Deposit Verification](requirements/functional/deposit-verification.md)
- [Cancellations and Rescheduling](requirements/functional/cancellations-and-rescheduling.md)
- [Inspo Media](requirements/functional/inspo-media.md)
- [Notifications and Reminders](requirements/functional/notifications-and-reminders.md)

### Non-Functional

- [Security and Privacy](requirements/non-functional/security-and-privacy.md)
- [Concurrency and Data Integrity](requirements/non-functional/concurrency-and-data-integrity.md)
- [Performance and Scalability](requirements/non-functional/performance-and-scalability.md)
- [Reliability and Observability](requirements/non-functional/reliability-and-observability.md)
- [Usability and Accessibility](requirements/non-functional/usability-and-accessibility.md)

## Architecture

- [System Architecture](architecture/system-architecture.md)
- [Frontend Architecture (`apps/web`)](architecture/frontend-architecture.md)
- [Backend Architecture (`apps/api`)](architecture/backend-architecture.md)
- [Authentication and Session Flow](architecture/authentication-and-session-flow.md)
- [Storage Architecture](architecture/storage-architecture.md)
- [Environments and Deployment](architecture/environments-and-deployment.md)

## Design and Contracts

- [Database Schema](design/database-schema.md)
- [Booking State Machine](design/booking-state-machine.md)
- [Slot Calculation Algorithm](design/slot-calculation-algorithm.md)
- [API Contract](design/api-contract.md)
- [Frontend Routes and Screens](design/frontend-routes-and-screens.md)
- [UI Design System](design/ui-design-system.md)

## Workflows

- [Client Booking Workflow](workflows/client-booking-workflow.md)
- [Deposit Verification Workflow](workflows/deposit-verification-workflow.md)
- [Cancellation and Reschedule Workflow](workflows/cancellation-and-reschedule-workflow.md)
- [Hold Expiration Workflow](workflows/hold-expiration-workflow.md)
- [Artist Schedule Management Workflow](workflows/artist-schedule-management-workflow.md)

## Architecture Decision Records

- [ADR 0001: Home-Service Only Model, Post-Session Travel Buffer, and Schedule Summary](adr/0001-home-service-only-and-travel-buffer.md)
- [ADR 0002: Server-Authoritative Pricing, Verified Presigned Uploads, and Scope Pruning](adr/0002-server-authoritative-deposit-and-upload-verification.md)
- [ADR 0003: Lean v1 Scope Cut (MoSCoW) and Unified 15-Minute Checkout Flow](adr/0003-lean-v1-moscow-scope-cut.md)
- [ADR 0004: PostgreSQL-Only Runtime and Test Suite](adr/0004-postgresql-only-runtime-and-test-suite.md)
