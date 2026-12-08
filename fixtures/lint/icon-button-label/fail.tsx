import { IconButton } from "@tounsoo/giwa";

export function BadIconButtons() {
  return (
    <div>
      <IconButton icon={<span>*</span>} />
      <IconButton aria-label="" icon={<span>*</span>} />
      <IconButton aria-label="Edit" icon={<span>*</span>}>
        Edit
      </IconButton>
    </div>
  );
}
