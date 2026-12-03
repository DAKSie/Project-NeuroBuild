import { AppIcon } from './AppIcon';
import { avatarIcon, type AvatarId } from '../mock/avatars';

interface Props {
  avatar: AvatarId;
  nickname: string;
  note?: string;
}

export function AvatarTag({ avatar, nickname, note }: Props) {
  return (
    <span className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-14 shrink-0 place-items-center rounded-full border-[1.5px] border-line bg-bg"
      >
        <AppIcon name={avatarIcon(avatar)} size={36} decorative />
      </span>
      <span>
        <span className="block font-bold">{nickname}</span>
        {note && <span className="block text-sm text-ink-2">{note}</span>}
      </span>
    </span>
  );
}
