// Client-side M4A/MP4 → MP3 conversion without external converter CDNs.
// The browser decodes the audio track, then lamejs encodes MP3 locally.

export class Mp3ConvertError extends Error {
  code: "LOAD" | "TRANSCODE" | "EMPTY";
  constructor(code: "LOAD" | "TRANSCODE" | "EMPTY", message: string) {
    super(message);
    this.code = code;
    this.name = "Mp3ConvertError";
  }
}

type LameModule = {
  Mp3Encoder: new (channels: number, sampleRate: number, kbps: number) => {
    encodeBuffer(left: Int16Array, right?: Int16Array): Uint8Array;
    flush(): Uint8Array;
  };
};

let encoderPromise: Promise<LameModule> | null = null;

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return window.AudioContext ?? null;
}

async function getEncoder() {
  if (encoderPromise) return encoderPromise;
  encoderPromise = import("@breezystack/lamejs")
    .then((mod) => mod as LameModule)
    .catch((e) => {
      encoderPromise = null;
      throw new Mp3ConvertError(
        "LOAD",
        "Couldn't load the local MP3 encoder. Please refresh and try again.",
      );
    });
  return encoderPromise;
}

async function decodeAudio(blob: Blob): Promise<AudioBuffer> {
  const AudioContextCtor = getAudioContextCtor();
  if (!AudioContextCtor) {
    throw new Mp3ConvertError("LOAD", "This browser doesn't support in-browser audio conversion.");
  }

  const ctx = new AudioContextCtor();
  try {
    const bytes = await blob.arrayBuffer();
    return await ctx.decodeAudioData(bytes.slice(0));
  } catch {
    throw new Mp3ConvertError(
      "TRANSCODE",
      "This Smule file could not be decoded for MP3 conversion. Use M4A Audio instead.",
    );
  } finally {
    try { await ctx.close(); } catch {}
  }
}

function floatTo16BitPcm(input: Float32Array): Int16Array {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, input[i] ?? 0));
    output[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
  }
  return output;
}

function toBlobPart(chunk: Uint8Array): BlobPart {
  const copy = new Uint8Array(chunk.byteLength);
  copy.set(chunk);
  return copy.buffer;
}

/** Warm the converter up so the button knows if MP3 is even available. */
export async function ensureMp3Ready(): Promise<void> {
  if (!getAudioContextCtor()) {
    throw new Mp3ConvertError("LOAD", "This browser doesn't support in-browser MP3 conversion.");
  }
  await getEncoder();
}

export async function convertToMp3(
  input: Blob,
  onProgress?: (ratio: number) => void,
): Promise<Blob> {
  if (!input || !input.size) {
    throw new Mp3ConvertError("EMPTY", "The source file is empty — nothing to convert.");
  }

  try {
    const [{ Mp3Encoder }, audio] = await Promise.all([getEncoder(), decodeAudio(input)]);
    const channels = Math.min(2, Math.max(1, audio.numberOfChannels || 1));
    const sampleRate = audio.sampleRate || 44100;
    const left = floatTo16BitPcm(audio.getChannelData(0));
    const right = channels > 1 ? floatTo16BitPcm(audio.getChannelData(1)) : undefined;
    const encoder = new Mp3Encoder(channels, sampleRate, 128);
    const chunks: Uint8Array[] = [];
    const blockSize = 1152;
    for (let i = 0; i < left.length; i += blockSize) {
      const leftChunk = left.subarray(i, i + blockSize);
      const rightChunk = right?.subarray(i, i + blockSize);
      const mp3buf = channels > 1 ? encoder.encodeBuffer(leftChunk, rightChunk) : encoder.encodeBuffer(leftChunk);
      if (mp3buf.length > 0) chunks.push(mp3buf);
      if (onProgress && (i === 0 || i % (blockSize * 32) === 0)) {
        onProgress(Math.min(0.98, i / left.length));
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    const final = encoder.flush();
    if (final.length > 0) chunks.push(final);
    onProgress?.(1);
    const size = chunks.reduce((total, chunk) => total + chunk.byteLength, 0);
    if (!size) {
      throw new Mp3ConvertError("EMPTY", "Converter returned an empty file. Try again or use M4A.");
    }
    return new Blob(chunks.map(toBlobPart), { type: "audio/mpeg" });
  } catch (e) {
    if (e instanceof Mp3ConvertError) throw e;
    throw new Mp3ConvertError(
      "TRANSCODE",
      "MP3 conversion failed in this browser. Try M4A Audio — it's the same source audio.",
    );
  }
}
