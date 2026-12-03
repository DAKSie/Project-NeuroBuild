import { useT } from '../app/useT';
import { heardText, spokenText, type SkillItem } from '../mock/skills';
import { TTSButton } from './TTSButton';

export function ItemAudio({ item }: { item: SkillItem }) {
  const t = useT();
  const heard = heardText(item);
  return (
    <div className="flex flex-col gap-2">
      <TTSButton text={spokenText(item)} lang={item.language} label={t('Hear it', 'Pakinggan')} />
      {heard && (
        <TTSButton
          text={heard}
          lang={item.language}
          label={
            item.kind === 'looks'
              ? t('Hear the word', 'Pakinggan ang salita')
              : t('Hear the sounds', 'Pakinggan ang mga tunog')
          }
        />
      )}
    </div>
  );
}
