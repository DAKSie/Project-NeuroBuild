import { useT } from '../app/useT';
import { TINTS, useStore, type Tint } from '../store/useStore';
import { Button } from './Button';
import { Choice } from './Choice';
import { Sheet } from './Sheet';
import { TEXT_STYLES, TextBlock, type TextStyle } from './TextBlock';

const STYLE_NAMES: Record<TextStyle, [string, string]> = {
  wide: ['Wide', 'Malapad'],
  standard: ['Standard', 'Karaniwan'],
  italic: ['Italic', 'Pahilig'],
  cursive: ['Cursive', 'Kabit-kabit'],
};
const TINT_NAMES: Record<Tint, [string, string]> = {
  none: ['None', 'Wala'],
  cream: ['Cream', 'Krema'],
  mint: ['Mint', 'Mint'],
  sky: ['Sky', 'Langit'],
};

/** Comfort settings apply at once: the preview and the whole app follow the sliders. */
export function ComfortSheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  const language = useStore((s) => s.language);
  const settings = useStore((s) => s.comfortSettings);
  const { setComfort, setLanguage } = useStore.getState();
  const title = t('Comfort menu', 'Menu ng ginhawa');

  const slider = (
    key: 'fontScale' | 'letterSpacing',
    label: string,
    min: number,
    max: number,
    step: number,
  ) => (
    <label className="flex flex-col font-bold">
      {label}
      <input
        type="range"
        className="h-14 w-full accent-ink"
        min={min}
        max={max}
        step={step}
        value={settings[key]}
        onChange={(e) => setComfort({ [key]: Number(e.target.value) })}
      />
    </label>
  );

  return (
    <Sheet label={title} onClose={onClose}>
      <h2 className="m-0">{title}</h2>
      <TextBlock textStyle={settings.textStyle}>
        {t('The little boat sails home.', 'Pauwi na ang munting bangka.')}
      </TextBlock>
      {/* Never below 1, so body text stays at 18px or more. */}
      {slider('fontScale', t('Text size', 'Laki ng letra'), 1, 1.4, 0.1)}
      {slider('letterSpacing', t('Letter spacing', 'Pagitan ng letra'), 0, 0.15, 0.01)}
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">{t('Text style', 'Istilo ng letra')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {TEXT_STYLES.map((s) => (
            <Choice
              key={s}
              name="text-style"
              checked={settings.textStyle === s}
              onChange={() => setComfort({ textStyle: s })}
            >
              {t(...STYLE_NAMES[s])}
            </Choice>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">{t('Screen tint', 'Kulay ng screen')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {TINTS.map((tint) => (
            <Choice
              key={tint}
              name="tint"
              checked={settings.tint === tint}
              onChange={() => setComfort({ tint })}
            >
              {t(...TINT_NAMES[tint])}
            </Choice>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-14 cursor-pointer items-center gap-4 font-bold">
        <input
          type="checkbox"
          role="switch"
          className="size-8 accent-ink"
          checked={settings.soundOn}
          onChange={(e) => setComfort({ soundOn: e.target.checked })}
        />
        {t('Sound', 'Tunog')}
      </label>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">{t('Language', 'Wika')}</legend>
        <div className="grid grid-cols-2 gap-2">
          <Choice name="ui-language" checked={language === 'en'} onChange={() => setLanguage('en')}>
            English
          </Choice>
          <Choice
            name="ui-language"
            checked={language === 'fil'}
            onChange={() => setLanguage('fil')}
          >
            Filipino
          </Choice>
        </div>
      </fieldset>
      <Button onClick={onClose}>{t('Done', 'Tapos na')}</Button>
    </Sheet>
  );
}
