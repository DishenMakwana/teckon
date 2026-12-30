---
name: diagnostics-bench
description: Interactive hydraulic cylinder physics simulator and telemetry lab with machine presets, custom bore/rod/stroke/pressure/flow sliders, SVG pressure gauge, dynamic SVG cylinder blueprint, oil flow arrows, and RAF delta-time auto-cycle animation. Use when modifying cylinder calculations, presets, SVG gauge/blueprint geometry, or `#diagnostics`.
status: Verified
routes: ["/#diagnostics"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Hydraulic Diagnostics Bench (`diagnostics-bench`)

## Scope & Boundaries

- **Use when**: Modifying `DiagnosticsBench.tsx`, `DiagnosticsBenchLoader.tsx`, hydraulic force/volume/cycle-time formulas, preset specs, slider bounds, SVG gauge angle math, or dynamic cylinder blueprint rendering.
- **Do NOT use when**: Modifying general homepage layout (`home-landing`) or product catalog specs (`product-catalog`, `product-detail`).

## A. Feature Overview & Page Docs

- **Purpose:** Interactive B2B engineering tool embedded on the homepage (`/#diagnostics`) and linked from the Navbar mega-menu. Allows buyers and mechanics to estimate push force, pull force, oil displacement volume, and extend cycle time for heavy-equipment hydraulic cylinders.
- **Users:** Equipment operators, hydraulic engineers, maintenance supervisors, and wholesale buyers comparing cylinder specs.
- **Companion Page Doc:** [`project-brain/pages/home.md`](../../pages/home.md)

## B. Complete Functionality

1. **Preset Selection:** 3 machine presets plus `custom` manual mode:
   - `jcb-3dx-lift` (`JCB 3DX / 3CX`): Bore `110 mm`, Rod `70 mm`, Stroke `1025 mm`, Pressure `250 bar`, Flow `80 L/min`
   - `hitachi-ex200-bucket` (`Hitachi EX200 / Zaxis 200`): Bore `120 mm`, Rod `85 mm`, Stroke `1060 mm`, Pressure `343 bar`, Flow `120 L/min`
   - `cat-424-loader` (`CAT 424B / 428E`): Bore `90 mm`, Rod `50 mm`, Stroke `840 mm`, Pressure `200 bar`, Flow `70 L/min`
   - `custom` (`Custom Diagnostics Configuration`): Sliders unlocked (initial defaults: Bore `100`, Rod `60`, Stroke `1000`, Pressure `200`, Flow `80`; selecting a preset copies its values into custom state).
2. **Safety-Constrained Sliders (Custom Mode only):**
   - Bore (`40–200 mm`): `handleBoreChange` clamps `customRod` to `Math.max(20, val - 10)` if `customRod >= val`.
   - Rod (`20–(bore - 10) mm`): `handleRodChange` clamps to `Math.min(val, customBore - 10)`.
   - Stroke (`100–2000 mm`), Pressure (`50–400 bar`), Flow (`20–200 L/min`).
   - "Reset to Factory Preset" button returns to `jcb-3dx-lift`.
3. **Real-Time Telemetry Readouts:** 4 KPI cards (`Cylinder Push Force`, `Cylinder Pull Force`, `Oil Vol. Capacity`, `Extend Cycle Time`) plus SVG Pressure Dial Gauge (`0–400 bar`).
4. **Interactive SVG Cylinder Blueprint Simulator:**
   - Dynamically scales barrel width, barrel height, and rod height with parameter values.
   - Displays dimension lines (`D:<bore>`, `d:<rod>`, `S:<stroke>mm`), clevis mounts, wear rings, ports A & B, oil chamber pressure gradients (`high-press-grad`, `low-press-grad`, `idle-press-grad`), and animated directional flow arrows while running.
   - Supports **Auto-Cycle** (`RUN AUTO-CYCLE` / `STOP AUTO-CYCLE`) driven by `requestAnimationFrame` delta-time loop, and **Manual Pos** slider (`0–100%`, disabled while simulating).

## C. Business Logic & Key Formulas

Computed inside `stats` (`useMemo`) in `src/components/home/DiagnosticsBench.tsx`:

- Unit conversions: `boreCm = values.bore / 10`, `rodCm = values.rod / 10`, `strokeCm = values.stroke / 10`.
- Piston push area: `areaPush = Math.PI * Math.pow(boreCm / 2, 2)` (`cm²`).
- Rod area: `areaRod = Math.PI * Math.pow(rodCm / 2, 2)` (`cm²`).
- Annulus pull area: `areaPull = areaPush - areaRod` (`cm²`).
- Force in kgf (1 bar = 1 kgf/cm² approximation): `pushForceKg = values.pressure * areaPush`, `pullForceKg = values.pressure * areaPull`.
- Force in metric tons: `pushForceTons = pushForceKg / 1000`, `pullForceTons = pullForceKg / 1000`.
- Displacement volume (liters): `volumeLiters = (areaPush * strokeCm) / 1000`.
- Extend cycle time (seconds): `extendTimeSec = (60 * volumeLiters) / values.flow`.
- Rounded display values: `parseFloat(value.toFixed(2))`.

Animation & SVG mappings:

- **Cycle duration guard:** `cycleTime = Math.max(0.3, stats.extendTimeSec)`.
- **Delta-time update:** `nextExtension = prev + (delta / cycleTime) * direction`, reversing `direction` between `1` and `-1` at `>= 1` and `<= 0`.
- **Pressure gauge needle rotation:** `ratio = Math.min(Math.max(values.pressure / 400, 0), 1)`, `gaugeRotation = -97 + ratio * 194` (degrees, `transformOrigin: "0px 0px"` inside `translate(110, 110)`).
  - Normal zone arc (`0–200 bar`): `M 30.6,119.8 A 80,80 0 0,1 110,30`
  - Heavy zone arc (`200–300 bar`): `M 110,30 A 80,80 0 0,1 170,57`
  - Warning zone arc (`300–400 bar`): `M 170,57 A 80,80 0 0,1 189.4,119.8`
- **Cylinder blueprint geometry (`cylinderDims`):**
  - `barrelWidth = 85 + (values.stroke - 100) * (80 / 1900)` (`85–165 px`)
  - `barrelHeight = 20 + (values.bore - 40) * (36 / 160)` (`20–56 px`)
  - `rawRodHeight = 8 + (values.rod - 20) * (32 / 170)` (`8–40 px`)
  - `rodHeight = Math.min(rawRodHeight, barrelHeight - 6)`
  - `barrelX = 35`, `centerY = 65`, `pistonWidth = 10`, `endCapWidth = 6`
  - `pistonMinX = barrelX + 2`, `pistonMaxX = barrelX + barrelWidth - pistonWidth - 2`, `pistonRange = pistonMaxX - pistonMinX`
  - `pistonX = pistonMinX + extension * pistonRange`
  - `rodTipX = barrelX + barrelWidth + endCapWidth + extension * pistonRange`
- **Slider gradient fill:** `getPercent(val, min, max) = ((val - min) / (max - min)) * 100`.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  User["User Preset / Slider Input"] --> State["activePreset + custom* State"]
  State --> Values["values: DiagnosticsPreset (useMemo)"]
  Values --> Stats["stats: SimulationStats (useMemo)<br/>Force / Volume / Time"]
  Values --> Gauge["gaugeRotation (-97° to +97°)"]
  Values --> Dims["cylinderDims (useMemo)"]
  RAF["requestAnimationFrame delta loop<br/>(isSimulating=true)"] --> Ext["extension [0..1] + direction"]
  Ext --> Dims
  Stats --> Readout["4 KPI Readout Cards + Hz Badge"]
  Gauge --> SVG1["SVG Pressure Dial Gauge"]
  Dims --> SVG2["SVG Cylinder Blueprint + Flow Arrows"]
```

## E. Key Types & Interfaces

From `src/types/home.ts`:

```typescript
export interface DiagnosticsPreset {
  id: string;
  name: string;
  machine: string;
  bore: number;
  rod: number;
  stroke: number;
  pressure: number;
  flow: number;
  partName: string;
  partRef: string;
  partSlug: string;
}

export interface SimulationStats {
  pushForceTons: number;
  pullForceTons: number;
  volumeLiters: number;
  extendTimeSec: number;
}

export interface CylinderDims {
  barrelWidth: number;
  barrelHeight: number;
  rodHeight: number;
  barrelX: number;
  centerY: number;
  pistonWidth: number;
  endCapWidth: number;
  pistonX: number;
  rodTipX: number;
  pistonRange: number;
}
```

## F. Frontend & Backend Implementation

- **Lazy client wrapper:** `src/components/home/DiagnosticsBenchLoader.tsx` (`"use client"`, `dynamic(..., { ssr: false })`).
- **Simulator component:** `src/components/home/DiagnosticsBench.tsx` (`"use client"`, 1,359 lines).
- **Backend / Server Actions:** None — pure client-side simulation.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. Presets live as the module-level `PRESETS` constant inside `src/components/home/DiagnosticsBench.tsx`.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** allow `customRod >= customBore` — `handleBoreChange` and `handleRodChange` enforce a minimum `10 mm` radial clearance so `areaPull` stays positive.
- **Do NOT** remove the `Math.max(0.3, stats.extendTimeSec)` floor in the RAF loop — prevents division-by-zero and runaway strobe animation at tiny volume / high flow.
- **Do NOT** switch `DiagnosticsBenchLoader` to `ssr: true` — `performance.now()` and `requestAnimationFrame` are browser-only.
- **Do NOT** alter the `[-97, 97]` degree gauge rotation range without recomputing the SVG arc endpoints on circle center `(110, 110)` with radius `80`.
- **Known limitation (pre-existing remnant):** `PRESETS` defines `partSlug: "jcb-hydraulic-pump"` on all three presets, though the recommended-spares card was removed in an earlier layout cleanup; do not wire UI links to `partSlug` without updating each preset's slug accurately.
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/components/home/DiagnosticsBenchLoader.tsx` | Client boundary using `next/dynamic` with `ssr: false` |
| `src/components/home/DiagnosticsBench.tsx` | Presets, physics formulas, RAF animation loop, gauge SVG, cylinder blueprint SVG, sliders, KPI cards |
| `src/types/home.ts` | `DiagnosticsPreset`, `SimulationStats`, `CylinderDims` interfaces |
