/** A live input level from the microphone. Nothing is kept. */
export async function openMic(onLevel: (level: number) => void) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  let frame = 0;
  const read = () => {
    analyser.getByteTimeDomainData(samples);
    const power = samples.reduce((sum, v) => sum + ((v - 128) / 128) ** 2, 0) / samples.length;
    onLevel(Math.min(1, Math.sqrt(power) * 4));
    frame = requestAnimationFrame(read);
  };
  read();
  return {
    stream,
    close: () => {
      cancelAnimationFrame(frame);
      stream.getTracks().forEach((t) => t.stop());
      void context.close();
      onLevel(0);
    },
  };
}

export type Mic = Awaited<ReturnType<typeof openMic>>;

/** Android cannot feed a level meter and speech recognition from the mic at the same time. */
export const canMeterWhileRecognizing = () => !/Android/i.test(navigator.userAgent);
