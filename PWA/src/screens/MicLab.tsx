/** Microphone diagnostics at /dev/mic, for testing on real devices. English only. */
import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/Button';
import { Choice } from '../components/Choice';
import { LevelMeter } from '../components/LevelMeter';
import { TopBar } from '../components/TopBar';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { explain } from '../lib/listen';
import { canMeterWhileRecognizing, openMic, type Mic } from '../lib/mic';

const LANGS = ['fil-PH', 'tl-PH', 'en-PH', 'en-US'];
const FLAT = 0.03;
const FLAT_MS = 3000;

function browserName() {
  const ua = navigator.userAgent;
  const found = /(EdgA?|CriOS|Chrome|FxiOS|Firefox|Version)\/([\d.]+)/.exec(ua);
  const names: Record<string, string> = {
    Edg: 'Edge',
    EdgA: 'Edge (Android)',
    CriOS: 'Chrome (iOS)',
    FxiOS: 'Firefox (iOS)',
    Version: 'Safari',
  };
  return found ? `${names[found[1]] ?? found[1]} ${found[2]}` : ua;
}

export default function MicLab() {
  const speech = useSpeechRecognition();
  const [permission, setPermission] = useState('unknown');
  const [devices, setDevices] = useState<string[]>([]);
  const [active, setActive] = useState('none');
  const [level, setLevel] = useState(0);
  const [peak, setPeak] = useState(0);
  const [flat, setFlat] = useState(false);
  const [metering, setMetering] = useState(false);
  const [error, setError] = useState('');
  const [lang, setLang] = useState(LANGS[0]);
  const [report, setReport] = useState('');
  const mic = useRef<Mic>(undefined);
  const lastSound = useRef(0);

  const listDevices = async () => {
    const all = (await navigator.mediaDevices?.enumerateDevices()) ?? [];
    setDevices(all.filter((d) => d.kind === 'audioinput').map((d) => d.label || '(label hidden)'));
  };
  const closeMeter = () => {
    mic.current?.close();
    mic.current = undefined;
    setMetering(false);
  };

  useEffect(() => {
    let status: PermissionStatus | undefined;
    navigator.permissions?.query({ name: 'microphone' as PermissionName }).then(
      (s) => {
        status = s;
        setPermission(s.state);
        s.onchange = () => setPermission(s.state);
      },
      () => setPermission('not supported'),
    );
    void listDevices();
    return () => {
      if (status) status.onchange = null;
      mic.current?.close();
    };
  }, []);

  useEffect(() => {
    if (!metering) return setFlat(false);
    lastSound.current = Date.now();
    const check = setInterval(() => setFlat(Date.now() - lastSound.current > FLAT_MS), 500);
    return () => clearInterval(check);
  }, [metering]);

  const request = async () => {
    closeMeter();
    setError('');
    setPeak(0);
    try {
      const opened = await openMic((value) => {
        setLevel(value);
        setPeak((p) => Math.max(p, value));
        if (value > FLAT) lastSound.current = Date.now();
      });
      mic.current = opened;
      const [track] = opened.stream.getAudioTracks();
      setActive(`${track.label || '(no label)'}${track.muted ? ' (MUTED)' : ' (not muted)'}`);
      setMetering(true);
      await listDevices();
    } catch (e) {
      setError(e instanceof Error ? `${e.name}: ${e.message}` : String(e));
    }
  };

  const confidence = speech.alternatives[0]?.confidence;
  const text = () =>
    [
      `Browser: ${browserName()}`,
      `User agent: ${navigator.userAgent}`,
      `Origin: ${location.origin} (secure context: ${window.isSecureContext})`,
      `Permission: ${permission}`,
      `Devices: ${devices.join('; ') || 'none listed'}`,
      `Active: ${active}`,
      `Level: ${level.toFixed(2)}, peak: ${peak.toFixed(2)}`,
      `getUserMedia error: ${error || 'none'}`,
      `SpeechRecognition: ${speech.isSupported ? 'available' : 'missing'}`,
      `Language picked: ${lang}, used: ${speech.language || '-'}`,
      `State: ${speech.state}, error: ${speech.errorCode ?? 'none'} ${speech.errorMessage}`,
      `Final: ${speech.finalTranscript || '-'} (confidence ${confidence ?? '-'})`,
      `Alternatives: ${speech.alternatives.map((a) => a.transcript).join(' | ') || '-'}`,
      'Log:',
      ...speech.log,
    ].join('\n');

  return (
    <>
      <TopBar title="Microphone check" />
      {!window.isSecureContext && (
        <p role="alert" className="m-0 rounded-card border-4 border-retry p-4 text-xl font-bold">
          The microphone only works on https or localhost. Open this page over https (use a deploy
          preview or an https tunnel) and try again.
        </p>
      )}
      <p className="m-0 break-all">
        Secure context: <strong>{window.isSecureContext ? 'yes' : 'NO'}</strong>
        <br />
        Origin: {location.origin}
        <br />
        Browser: {browserName()}
        <br />
        Permission: <strong>{permission}</strong>
        <br />
        SpeechRecognition: <strong>{speech.isSupported ? 'available' : 'missing'}</strong>
      </p>

      <h2 className="m-0">1. Input level</h2>
      <Button variant="secondary" onClick={() => void request()}>
        Request microphone
      </Button>
      {error && <p className="m-0 font-bold">{error}</p>}
      <LevelMeter level={level} label="Input level" />
      <p className="m-0">Peak level: {Math.round(peak * 100)}%</p>
      {flat && (
        <p role="alert" className="m-0 font-bold">
          I can't hear anything. Check the device microphone and browser site permissions.
        </p>
      )}
      <p className="m-0 break-all">Active input: {active}</p>
      <ul className="m-0 pl-6">
        {devices.map((d, i) => (
          <li key={i} className="list-disc">
            {d}
          </li>
        ))}
      </ul>

      <h2 className="m-0">2. Recognition</h2>
      <div className="grid grid-cols-2 gap-2">
        {LANGS.map((code) => (
          <Choice key={code} name="mic-lang" checked={lang === code} onChange={() => setLang(code)}>
            {code}
          </Choice>
        ))}
      </div>
      <Button
        onClick={() => {
          if (!canMeterWhileRecognizing()) closeMeter();
          speech.start(lang);
        }}
      >
        Start listening
      </Button>
      <p role="status" className="m-0">
        State: <strong>{speech.state}</strong> {speech.language && `(${speech.language})`}
        <br />
        Interim: {speech.interimTranscript || '-'}
        <br />
        Final: {speech.finalTranscript || '-'}
        <br />
        Confidence: {confidence ?? '-'}
        <br />
        Error: {speech.errorCode ? `${speech.errorCode} ${speech.errorMessage}` : '-'}
        <br />
        {speech.errorCode && explain(speech.errorCode).dev}
      </p>
      <ol className="m-0 pl-6">
        {speech.alternatives.map((a, i) => (
          <li key={i} className="list-decimal">
            {a.transcript} ({a.confidence.toFixed(2)})
          </li>
        ))}
      </ol>
      <pre
        aria-label="Event log"
        className="m-0 max-h-48 overflow-auto rounded-card bg-surface p-3 text-sm whitespace-pre-wrap"
      >
        {speech.log.join('\n') || 'No events yet.'}
      </pre>
      <Button
        variant="secondary"
        onClick={() => {
          const full = text();
          setReport(full);
          void navigator.clipboard?.writeText(full).catch(() => undefined);
        }}
      >
        Copy diagnostics
      </Button>
      {report && (
        <textarea
          aria-label="Diagnostics report"
          readOnly
          value={report}
          rows={8}
          className="w-full rounded-card border-[1.5px] border-line bg-bg p-2 text-sm text-ink"
        />
      )}
    </>
  );
}
