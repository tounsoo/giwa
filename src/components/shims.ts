const emittedWarnings = new Set<string>();

function isProductionEnv(): boolean {
  return (
    typeof process !== "undefined" &&
    typeof process.env !== "undefined" &&
    process.env.NODE_ENV === "production"
  );
}

export function warnDeprecatedOnce(key: string, message: string): void {
  if (isProductionEnv() || emittedWarnings.has(key)) {
    return;
  }
  emittedWarnings.add(key);
  console.warn(`[@tounsoo/giwa deprecation] ${message}`);
}

export function resetDeprecationWarnings(): void {
  emittedWarnings.clear();
}

export interface DeprecatedPropOptions<T> {
  readonly component: string;
  readonly oldProp: string;
  readonly newProp: string;
  readonly oldValue: T | undefined;
  readonly newValue: T | undefined;
}

export function resolveDeprecatedProp<T>({
  component,
  oldProp,
  newProp,
  oldValue,
  newValue,
}: DeprecatedPropOptions<T>): T | undefined {
  if (oldValue !== undefined) {
    warnDeprecatedOnce(
      `${component}.${oldProp}->${newProp}`,
      `Prop "${oldProp}" on <${component}> is deprecated and will be removed in 0.2.0; use "${newProp}" instead.`,
    );
  }
  return newValue !== undefined ? newValue : oldValue;
}
