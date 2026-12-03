import { useEffect, useState } from 'react';

/** Reads a file from /public/mascot. Calls `onFail` if it is not really there. */
export function useMascotFile(name: string, onFail: () => void) {
  const [file, setFile] = useState<{ name: string; data: ArrayBuffer } | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`${import.meta.env.BASE_URL}mascot/${name}`)
      .then(async (res) => {
        // Some hosts answer a missing file with the app's HTML page and status 200.
        if (!res.ok || res.headers.get('content-type')?.includes('text/html')) throw new Error();
        const data = await res.arrayBuffer();
        if (live) setFile({ name, data });
      })
      .catch(() => live && onFail());
    return () => {
      live = false;
    };
  }, [name, onFail]);
  return file?.name === name ? file.data : null;
}
