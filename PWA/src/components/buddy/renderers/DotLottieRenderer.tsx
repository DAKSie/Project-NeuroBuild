import { DotLottieReact, setWasmUrl, type DotLottie } from '@lottiefiles/dotlottie-react';
import wasm from '@lottiefiles/dotlottie-web/dotlottie-player.wasm?url';
import { useEffect, useState } from 'react';
import type { RendererProps } from './types';
import { useMascotFile } from './useMascotFile';

// Self-hosted runtime: without this the library would fetch it from a CDN.
setWasmUrl(wasm);

export default function DotLottieRenderer({ mood, px, paused, onReady, onFail }: RendererProps) {
  const data = useMascotFile(`${mood === 'listening' ? 'idle' : mood}.lottie`, onFail);
  const [player, setPlayer] = useState<DotLottie | null>(null);

  useEffect(() => {
    if (!player) return;
    const ready = () => onReady?.();
    player.addEventListener('load', ready);
    player.addEventListener('loadError', onFail);
    return () => {
      player.removeEventListener('load', ready);
      player.removeEventListener('loadError', onFail);
    };
  }, [player, onReady, onFail]);

  useEffect(() => {
    if (paused) player?.pause();
    else player?.play();
  }, [player, paused, data]);

  return (
    <span style={{ display: 'block', width: px, height: px }}>
      {data && (
        <DotLottieReact key={mood} data={data} loop autoplay dotLottieRefCallback={setPlayer} />
      )}
    </span>
  );
}
