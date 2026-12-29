# 1. Subaccount structure

Status: Proposed

## Context
Teams in Europe, the US and Nigeria will use the hub.
Changes must be tested before they reach real users.

## Options
1. One subaccount for everything
2. Development, test and production, shared by all regions
3. Development, test and production for every region (nine in total)

## Decision
Option 2.

## Why
- Testing cannot affect live data.
- Three subaccounts are cheaper and easier to run than nine.
- The app can separate regional data with access rules.

## Consequences
- The hub needs a region field and a rule for who sees which cases.
- All regions depend on one production environment.
- We add a regional production if law, speed or business needs require it.