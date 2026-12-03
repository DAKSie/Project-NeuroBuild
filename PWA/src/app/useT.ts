import { useStore } from '../store/useStore';

/** Inline two-language copy: t('Next', 'Susunod'). */
export function useT() {
  const language = useStore((s) => s.language);
  return (en: string, fil: string) => (language === 'fil' ? fil : en);
}
