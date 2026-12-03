import fallbackWasm from '@rive-app/canvas/rive_fallback.wasm?url';
import wasm from '@rive-app/canvas/rive.wasm?url';
import { RuntimeLoader, useRive, useStateMachineInput } from '@rive-app/react-canvas';
import { useEffect } from 'react';
import type { RendererProps } from './types';
import { useMascotFile } from './useMascotFile';

// Self-hosted runtime: without these the library would fetch it from a CDN.
RuntimeLoader.setWasmUrl(wasm);
RuntimeLoader.setWasmFallbackUrl(fallbackWasm);

const MACHINE = 'BuddyStateMachine';

function Player({
  buffer,
  mood,
  px,
  paused,
  onReady,
  onFail,
}: RendererProps & { buffer: ArrayBuffer }) {
  const { rive, RiveComponent } = useRive({
    buffer,
    stateMachines: MACHINE,
    autoplay: true,
    onLoad: onReady,
    onLoadError: onFail,
  });
  const talking = useStateMachineInput(rive, MACHINE, 'talking');
  const thinking = useStateMachineInput(rive, MACHINE, 'thinking');
  const cheer = useStateMachineInput(rive, MACHINE, 'cheer');
  const encourage = useStateMachineInput(rive, MACHINE, 'encourage');
  const wave = useStateMachineInput(rive, MACHINE, 'wave');

  useEffect(() => {
    if (talking) talking.value = mood === 'talking';
    if (thinking) thinking.value = mood === 'thinking';
    if (mood === 'cheering') cheer?.fire();
    if (mood === 'encouraging') encourage?.fire();
    if (mood === 'waving') wave?.fire();
  }, [mood, talking, thinking, cheer, encourage, wave]);

  useEffect(() => {
    if (paused) rive?.pause();
    else rive?.play();
  }, [rive, paused]);

  return <RiveComponent style={{ width: px, height: px }} />;
}

export default function RiveRenderer(props: RendererProps) {
  const buffer = useMascotFile('buddy.riv', props.onFail);
  return buffer ? (
    <Player {...props} buffer={buffer} />
  ) : (
    <span style={{ display: 'block', width: props.px, height: props.px }} />
  );
}
