import { useT } from '../app/useT';
import { AGES, GRADES, type Grade } from '../lib/difficulty';
import { Choice } from './Choice';

export function useGradeName() {
  const t = useT();
  return (grade: Grade) =>
    grade === 'kinder'
      ? 'Kinder'
      : grade === 'unsure'
        ? t('Not sure', 'Hindi sigurado')
        : `${t('Grade', 'Baitang')} ${grade.slice(1)}`;
}

export function AgePicker({
  value,
  onPick,
}: {
  value: number | null;
  onPick: (age: number) => void;
}) {
  const t = useT();
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 text-2xl font-bold">
        {t('How old are you?', 'Ilang taon ka na?')}
      </legend>
      <div className="grid grid-cols-5 gap-2">
        {AGES.map((age) => (
          <Choice key={age} name="age" checked={value === age} onChange={() => onPick(age)}>
            <span className="text-2xl">{age}</span>
          </Choice>
        ))}
      </div>
    </fieldset>
  );
}

export function GradePicker({
  value,
  onPick,
}: {
  value: Grade | null;
  onPick: (grade: Grade) => void;
}) {
  const t = useT();
  const name = useGradeName();
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 text-2xl font-bold">
        {t('What grade are you in?', 'Anong baitang ka na?')}
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {GRADES.map((grade) => (
          <Choice key={grade} name="grade" checked={value === grade} onChange={() => onPick(grade)}>
            {name(grade)}
          </Choice>
        ))}
      </div>
    </fieldset>
  );
}
