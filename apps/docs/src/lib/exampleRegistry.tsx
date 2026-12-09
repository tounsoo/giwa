"use client";

import type { GiwaLocale } from "@tounsoo/giwa";
import { DataTablesAndListsExample } from "@giwa-examples/data-tables-and-lists";
import { DialogsAndConfirmationExample } from "@giwa-examples/dialogs-and-confirmation";
import { EmptyLoadingErrorExample } from "@giwa-examples/empty-loading-error";
import { FormsAndValidationExample } from "@giwa-examples/forms-and-validation";
import { NavigationAndAppShellExample } from "@giwa-examples/navigation-and-app-shell";
import { NotificationsAndToastsExample } from "@giwa-examples/notifications-and-toasts";
import { OnboardingExample } from "@giwa-examples/onboarding";
import { SearchAndFilterExample } from "@giwa-examples/search-and-filter";
import { SettingsExample } from "@giwa-examples/settings";
import type { ReactElement } from "react";

export type ExampleId =
  | "forms-and-validation"
  | "empty-loading-error"
  | "navigation-and-app-shell"
  | "data-tables-and-lists"
  | "dialogs-and-confirmation"
  | "notifications-and-toasts"
  | "search-and-filter"
  | "settings"
  | "onboarding";

export interface ExampleEntry {
  readonly id: ExampleId;
  readonly tier: "v0" | "v1";
  readonly title: {
    readonly en: string;
    readonly ko: string;
  };
  readonly summary: string;
  readonly filePath: string;
  readonly code: string;
}

export function renderExampleById(id: ExampleId, locale: GiwaLocale): ReactElement {
  switch (id) {
    case "forms-and-validation":
      return <FormsAndValidationExample locale={locale} />;
    case "empty-loading-error":
      return <EmptyLoadingErrorExample locale={locale} />;
    case "navigation-and-app-shell":
      return <NavigationAndAppShellExample locale={locale} />;
    case "data-tables-and-lists":
      return <DataTablesAndListsExample locale={locale} />;
    case "dialogs-and-confirmation":
      return <DialogsAndConfirmationExample locale={locale} />;
    case "notifications-and-toasts":
      return <NotificationsAndToastsExample locale={locale} />;
    case "search-and-filter":
      return <SearchAndFilterExample locale={locale} />;
    case "settings":
      return <SettingsExample locale={locale} />;
    case "onboarding":
      return <OnboardingExample locale={locale} />;
  }
}
