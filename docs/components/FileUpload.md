# FileUpload

Accessible drag-and-drop and picker file uploader composing Todae `useDropzone`, `Button`, `Alert`, and `Attachment`.

## Import

```tsx
import { FileUpload } from "@tounsoo/giwa";
```

## Usage

```tsx
<FileUpload
  label="Upload audio stems"
  accept=".mp3,.wav"
  maxFiles={3}
  files={entries}
  onFilesAdded={handleAdd}
  onRemove={handleRemove}
/>
```

## Rules & Accessibility

- Supports drag-and-drop, file browsing (`browseFiles` localized), optional clipboard paste, `maxFiles` cumulative slot checks, `maxSize`/`minSize`, and `accept` filtering.
- Renders bilingual rejection errors (`Alert.Root tone="critical"`) and accessible `Attachment.Root`/`Attachment.Remove` rows.
