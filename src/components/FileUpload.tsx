import {
  Alert,
  Attachment,
  Button,
  formatNumber,
  useDropzone,
  type AttachmentStatus,
  type FileRejection,
  type FileRejectionReason,
} from "@tounsoo/todae";
import { useCallback, useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export interface FileUploadEntry {
  readonly id: string;
  readonly file: File;
  readonly status?: AttachmentStatus;
  readonly progress?: number;
  readonly error?: string;
}

export type FileUploadProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  files: readonly FileUploadEntry[];
  onFilesAdded?: (accepted: File[]) => void;
  onRemove?: (id: string) => void;
  onReject?: (rejections: FileRejection[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  minSize?: number;
  paste?: boolean;
  disabled?: boolean;
  label?: string;
  description?: ReactNode;
  browseLabel?: string;
  children?: never;
};

function formatFileSize(bytes: number, locale: "en" | "ko"): string {
  if (bytes < 1024) {
    return `${formatNumber(bytes, { locale })} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${formatNumber(Math.round(kb * 10) / 10, { locale })} KB`;
  }
  const mb = kb / 1024;
  return `${formatNumber(Math.round(mb * 10) / 10, { locale })} MB`;
}

export function FileUpload({
  files,
  onFilesAdded,
  onRemove,
  onReject,
  accept,
  multiple = true,
  maxFiles,
  maxSize,
  minSize,
  paste = false,
  disabled = false,
  label,
  description,
  browseLabel,
  className,
  ...rest
}: FileUploadProps) {
  const { locale, strings } = useGiwa();
  const [rejections, setRejections] = useState<readonly FileRejection[]>([]);

  const resolveRejectionMessage = useCallback(
    (reason: FileRejectionReason): string => {
      if (reason === "too-large") return strings.fileRejectedTooLarge;
      if (reason === "too-small") return strings.fileRejectedTooSmall;
      if (reason === "type") return strings.fileRejectedInvalidType;
      return strings.fileRejectedTooMany;
    },
    [strings],
  );

  const handleFiles = useCallback(
    (accepted: File[], hookRejected: FileRejection[]) => {
      const remaining =
        maxFiles !== undefined ? Math.max(0, maxFiles - files.length) : accepted.length;
      const withinLimit = accepted.slice(0, remaining);
      const overflow: FileRejection[] = accepted.slice(remaining).map((file) => ({
        file,
        reasons: ["too-many"],
      }));
      const combinedRejections = [...hookRejected, ...overflow];

      setRejections(combinedRejections);
      if (combinedRejections.length > 0) {
        onReject?.(combinedRejections);
      }
      if (withinLimit.length > 0) {
        onFilesAdded?.(withinLimit);
      }
    },
    [files.length, maxFiles, onFilesAdded, onReject],
  );

  const { dragging, getRootProps, getInputProps } = useDropzone({
    accept,
    multiple,
    maxFiles,
    maxSize,
    minSize,
    paste,
    disabled,
    onFiles: handleFiles,
  });

  const inputProps = getInputProps();
  const rootProps = getRootProps();
  const resolvedBrowseLabel = browseLabel ?? strings.browseFiles;
  const rootClassName = ["giwa-file-upload", className].filter(Boolean).join(" ");

  return (
    <div className={rootClassName} {...rest}>
      <div
        {...rootProps}
        className="giwa-file-upload__dropzone"
        data-dragging={dragging ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        <input
          {...inputProps}
          aria-label={label ?? resolvedBrowseLabel}
          tabIndex={-1}
          className="giwa-file-upload__input"
        />
        <div className="giwa-file-upload__copy">
          {label ? <Text textRole="title">{label}</Text> : null}
          <Text textRole="caption" tone="muted">
            {strings.dropFilesHere}
          </Text>
          {hasSlotContent(description) ? (
            <div className="giwa-file-upload__description">{description}</div>
          ) : null}
        </div>
        <Button.Root
          type="button"
          variant="secondary"
          disabled={disabled}
          onClick={() => {
            inputProps.ref.current?.click();
          }}
        >
          {resolvedBrowseLabel}
        </Button.Root>
      </div>

      {rejections.length > 0 ? (
        <Alert.Root tone="critical" className="giwa-file-upload__rejections">
          <Alert.Description>
            <ul className="giwa-file-upload__rejection-list">
              {rejections.map((rejection, index) => (
                <li key={`${rejection.file.name}-${String(index)}`}>
                  {rejection.file.name}:{" "}
                  {rejection.reasons.map((reason) => resolveRejectionMessage(reason)).join(", ")}
                </li>
              ))}
            </ul>
          </Alert.Description>
        </Alert.Root>
      ) : null}

      {files.length > 0 ? (
        <div className="giwa-file-upload__list">
          {files.map((entry) => (
            <Attachment.Root key={entry.id} status={entry.status ?? "ready"}>
              <Attachment.Name>{entry.file.name}</Attachment.Name>
              <Attachment.Meta>
                {entry.error ?? formatFileSize(entry.file.size, locale)}
              </Attachment.Meta>
              {entry.status === "uploading" ? (
                <Attachment.Progress value={entry.progress} max={100} />
              ) : null}
              {onRemove ? (
                <Attachment.Remove
                  type="button"
                  aria-label={strings.removeFile(entry.file.name)}
                  onClick={() => onRemove(entry.id)}
                />
              ) : null}
            </Attachment.Root>
          ))}
        </div>
      ) : null}
    </div>
  );
}
