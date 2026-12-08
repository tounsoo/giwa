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
import { useCallback, useRef, useState, type ComponentPropsWithRef, type ReactNode } from "react";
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resolveRejectionMessage = useCallback(
    (reason: FileRejectionReason): string => {
      switch (reason) {
        case "too-large":
          return strings.fileRejectedTooLarge;
        case "too-small":
          return strings.fileRejectedTooSmall;
        case "type":
          return strings.fileRejectedInvalidType;
        case "too-many":
          return strings.fileRejectedTooMany;
        default: {
          const exhaustive: never = reason;
          return exhaustive;
        }
      }
    },
    [strings],
  );

  const remainingCapacity =
    maxFiles !== undefined ? Math.max(0, maxFiles - files.length) : undefined;

  const handleFiles = useCallback(
    (accepted: File[], hookRejected: FileRejection[]) => {
      setRejections(hookRejected);
      if (hookRejected.length > 0) {
        onReject?.(hookRejected);
      }
      if (accepted.length > 0) {
        onFilesAdded?.(accepted);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [onFilesAdded, onReject],
  );

  const { dragging, getRootProps, getInputProps } = useDropzone({
    accept,
    multiple,
    maxFiles: remainingCapacity,
    maxSize,
    minSize,
    paste,
    disabled,
    onFiles: handleFiles,
  });

  const inputProps = getInputProps();
  fileInputRef.current = inputProps.ref.current;
  const rootProps = getRootProps();
  const resolvedBrowseLabel = browseLabel ?? strings.browseFiles;
  const hasVisibleLabel = typeof label === "string" && label.trim().length > 0;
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
          ref={(el) => {
            inputProps.ref.current = el;
            fileInputRef.current = el;
          }}
          aria-label={hasVisibleLabel ? label : resolvedBrowseLabel}
          tabIndex={-1}
          className="giwa-file-upload__input"
        />
        <div className="giwa-file-upload__copy">
          {hasVisibleLabel ? (
            <Text as="p" textRole="title">
              {label}
            </Text>
          ) : null}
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
                  disabled={disabled}
                  aria-label={strings.removeFile(entry.file.name)}
                  onClick={() => {
                    setRejections([]);
                    onRemove(entry.id);
                  }}
                />
              ) : null}
            </Attachment.Root>
          ))}
        </div>
      ) : null}
    </div>
  );
}
