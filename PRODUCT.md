# WebXR starter

Written from the README on 2026-12-31; no new requirements were added.

## The need

Every new VR app needs the same comfort rules, controls and headset checks. Starting from nothing repeats that work and its mistakes.

## Who it is for

Whoever starts a VR app in the `bookchaowalit-vr` organisation.

## What it must do

- Grab, teleport and snap turn in a small reference scene
- Comfort settings kept on the device
- A 3D preview without a headset, and a clear reason when VR is unavailable
- An emulated headset session checked in CI

## What it does not do

- Product features
- Native headset apps

## Limits today

CI checks an emulated Quest 3; it does not replace a try on a real headset.
