# Slider

Numeric range slider wrapping Todae `Slider.Root` supporting both single-thumb (`onValueChange?: (value: number) => void`) and dual-thumb `mode="range"` selection.

## Import

```tsx
import { Slider } from "@tounsoo/giwa";
```

## Usage

```tsx
<Slider aria-label="Confidence threshold" min={0} max={100} value={threshold} onValueChange={setThreshold} />
<Slider
  mode="range"
  min={0}
  max={100}
  startLabel="Minimum confidence"
  endLabel="Maximum confidence"
  value={band}
  onValueChange={setBand}
/>
```

## Props & Rules

- Single mode (`mode?: "single"`): supports `value`, `defaultValue`, `min`, `max`, `step`, `onChange`, and convenience `onValueChange?: (value: number) => void` (single-thumb accessible name via `aria-label` / `aria-labelledby`).
- Range mode (`mode="range"`): requires `startLabel: string` and `endLabel: string`, uses `Readonly<SliderRangeValue>` (`readonly [start: number, end: number]`), and calls `onValueChange?: (value: SliderRangeValue) => void`.
