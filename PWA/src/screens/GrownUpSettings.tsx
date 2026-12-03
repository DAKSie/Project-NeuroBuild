import { useState } from 'react';
import { useT } from '../app/useT';
import { AgePicker, GradePicker } from '../components/AboutPickers';
import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import { guardianTips } from '../lib/tips';
import { addDays, toDay } from '../lib/streak';
import { TRACKS, type Tag } from '../mock/skills';
import { useStore } from '../store/useStore';

export function GrownUpSettings() {
  const t = useT();
  const [answer, setAnswer] = useState('');
  const [open, setOpen] = useState(false);
  return (
    <>
      <TopBar title={t('Grown-up settings', 'Para sa nakatatanda')} />
      {open ? (
        <Settings />
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(answer.trim() === '56');
          }}
        >
          <label htmlFor="gate" className="font-bold">
            {t('Grown-ups: what is seven times eight?', 'Para sa nakatatanda: pito beses walo?')}
          </label>
          <input
            id="gate"
            inputMode="numeric"
            autoComplete="off"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className="min-h-14 rounded-card border-[1.5px] border-ink-2 bg-bg px-4 text-2xl text-ink"
          />
          <Button type="submit">{t('Open', 'Buksan')}</Button>
        </form>
      )}
    </>
  );
}

function Settings() {
  const t = useT();
  const { ageYears, grade, underlineLog, skillLog, comfortSettings, setAbout, setComfort } =
    useStore();
  const since = addDays(toDay(new Date()), -6);
  const practiced = [...new Set(skillLog.filter((a) => a.day >= since).map((a) => a.tag))] as Tag[];
  const tips = guardianTips(underlineLog);
  return (
    <>
      <AgePicker value={ageYears} onPick={(age) => setAbout(age, grade ?? 'unsure')} />
      <GradePicker value={grade} onPick={(g) => setAbout(ageYears ?? 7, g)} />
      <h2 className="m-0">{t('Practiced this week', 'Inensayo ngayong linggo')}</h2>
      <p className="m-0">
        {practiced.length
          ? practiced.map((tag) => t(TRACKS[tag].en, TRACKS[tag].fil)).join(', ')
          : t('Nothing yet.', 'Wala pa.')}
      </p>
      <h2 className="m-0">{t('Ideas for practice', 'Mga puwedeng ensayuhin')}</h2>
      {tips.length ? (
        <ul className="m-0 pl-6">
          {tips.map((tip) => (
            <li key={tip.en} className="list-disc">
              {t(tip.en, tip.fil)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0">{t('No tips yet.', 'Wala pang mungkahi.')}</p>
      )}
      <label className="flex min-h-14 cursor-pointer items-center gap-4">
        <input
          type="checkbox"
          role="switch"
          className="size-8 shrink-0 accent-ink"
          checked={comfortSettings.realMic}
          onChange={(e) => setComfort({ realMic: e.target.checked })}
        />
        {t('Real mic (experimental)', 'Totoong mikropono (eksperimento)')}
      </label>
      <p className="m-0 text-sm">
        {t(
          'Browser speech recognition may send audio to the browser maker. We never record or keep it.',
          'Maaaring ipadala ng pagkilala ng boses ng browser ang audio sa gumawa nito. Hindi namin ito nire-record o itinatago.',
        )}
      </p>
    </>
  );
}
