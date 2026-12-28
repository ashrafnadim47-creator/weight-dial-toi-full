import json
import os
import subprocess
import numpy as np
import soundfile as sf

BASE = r"C:\Users\WINDOWS\.gemini\antigravity\scratch\weight-dial-toi-full"
MEGA_SFX = r"C:\Users\WINDOWS\.gemini\antigravity\scratch\toi-3d-master\sfx"
FALLBACK_SFX = r"C:\Users\WINDOWS\.gemini\config\skills\toi-style\assets\sfx"
VOICE_SRC = r"C:\Users\WINDOWS\.gemini\antigravity\scratch\weight-dial-cinema\film\voice.wav"
PIC_IN = os.path.join(BASE, "out", "picture_full_v3_486s.mp4")
MIX_RAW = os.path.join(BASE, "out", "mix_v3_raw.wav")
MIX_NORM = os.path.join(BASE, "out", "mix_v3_norm.wav")
FINAL_OUT = os.path.join(BASE, "out", "weight_dial_toi_full_v3_final.mp4")

SR = 48000
DUR = 486.687
N = int(round(DUR * SR))


def load_audio_ffmpeg(path, sr=SR):
    tmp = os.path.join(BASE, "out", "_tmp_v3.wav")
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", path, "-ac", "2", "-ar", str(sr), "-c:a", "pcm_f32le", tmp
    ], check=True)
    data, _ = sf.read(tmp, dtype="float32", always_2d=True)
    os.remove(tmp)
    return data


def add_sfx(buf, filename, t_sec, gain_db=-10.0, max_dur=None):
    p = os.path.join(MEGA_SFX, filename)
    if not os.path.exists(p):
        p = os.path.join(FALLBACK_SFX, filename)
    if not os.path.exists(p):
        print(f"[WARN] missing sfx: {filename}")
        return
    data = load_audio_ffmpeg(p, SR)
    if max_dur is not None:
        m = int(round(max_dur * SR))
        if len(data) > m:
            data = data[:m]
            fade = min(int(0.22 * SR), len(data) // 3)
            if fade > 0:
                data[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)[:, None]
    data *= 10.0 ** (gain_db / 20.0)
    i0 = int(round(t_sec * SR))
    if 0 <= i0 < N:
        i1 = min(N, i0 + len(data))
        buf[i0:i1] += data[: i1 - i0]


def main():
    os.makedirs(os.path.join(BASE, "out"), exist_ok=True)
    print("Loading FULL untouched ElevenLabs voiceover (NO background music — pure VO + crisp SFX)...")
    voice_full = load_audio_ffmpeg(VOICE_SRC, SR)
    voice = np.zeros((N, 2), dtype=np.float32)
    m = min(N, len(voice_full))
    voice[:m] = voice_full[:m]

    sfx = np.zeros((N, 2), dtype=np.float32)
    cues = [
        # 0.00 - 65.20 s (approved intro)
        ("click-mouse-medium.ogg", 0.10, -10.0, None),
        ("mechanical-switch-heavy.ogg", 3.92, -11.0, None),
        ("electric-1.ogg", 7.12, -15.0, 1.8),
        ("whoosh-medium-soft.ogg", 7.15, -12.0, None),
        ("crowd-1.ogg", 9.20, -25.0, 6.5),
        ("footstep_concrete_000.ogg", 9.80, -16.0, None),
        ("footstep_concrete_001.ogg", 10.45, -16.0, None),
        ("footstep_concrete_002.ogg", 11.10, -16.0, None),
        ("footstep_concrete_003.ogg", 11.75, -16.0, None),
        ("whoosh-medium-soft.ogg", 16.80, -11.0, None),
        ("wind-4.ogg", 19.90, -21.0, 3.2),
        ("impactSoft_heavy_000.ogg", 24.10, -9.5, None),
        ("boom-hit-medium.ogg", 24.12, -11.5, None),
        ("gasp-1.ogg", 27.95, -15.0, None),
        ("impactWood_heavy_000.ogg", 32.15, -11.0, None),
        ("paper-2.ogg", 33.40, -12.0, None),
        ("clock_tick-3.ogg", 36.85, -15.0, 2.8),
        ("electric-1.ogg", 42.10, -13.0, 2.2),
        ("boom-hit-medium.ogg", 44.20, -12.0, None),
        ("whoosh-medium-soft.ogg", 46.25, -11.0, None),
        ("click-mouse-medium.ogg", 48.85, -10.5, None),
        ("heartbeat-1.ogg", 51.25, -14.0, 1.9),
        ("electric-1.ogg", 51.35, -16.0, 1.6),
        ("boom-hit-medium.ogg", 53.32, -11.0, None),
        ("mechanical-switch-heavy.ogg", 55.60, -9.5, None),
        ("whoosh-medium-soft.ogg", 56.92, -9.5, None),
        ("wind-4.ogg", 56.92, -19.0, 1.5),
        ("mechanical-switch-heavy.ogg", 58.30, -8.5, None),
        ("electric-1.ogg", 58.35, -13.0, 1.6),
        ("impactMining_002.ogg", 60.75, -6.5, None),
        ("boom-hit-strong.ogg", 60.75, -8.0, None),
        ("031-glass-break.ogg", 60.78, -13.5, 1.2),
        ("impactSoft_heavy_000.ogg", 62.35, -9.5, None),
        ("car_horn-1.ogg", 62.55, -19.0, 0.9),
        ("boom-hit-strong.ogg", 64.00, -7.0, None),
        ("impactMining_002.ogg", 64.02, -8.0, None),
        # Act 1 (65.20 - 120.00)
        ("mechanical-switch-heavy.ogg", 68.70, -10.5, None),
        ("wind-4.ogg", 72.30, -18.0, 8.0),
        ("whoosh-medium-soft.ogg", 73.10, -12.0, None),
        ("click-mouse-medium.ogg", 81.80, -11.0, None),
        ("click-mouse-medium.ogg", 88.20, -11.0, None),
        ("whoosh-medium-soft.ogg", 95.00, -12.0, None),
        ("wind-4.ogg", 100.30, -18.0, 7.0),
        ("wind-4.ogg", 111.70, -11.5, 4.5),
        ("clang-4.ogg", 112.90, -9.5, 1.4),
        # Act 2 (120.00 - 155.10)
        ("mechanical-switch-heavy.ogg", 120.10, -10.5, None),
        ("crowd-1.ogg", 127.80, -24.0, 12.0),
        ("footstep_concrete_000.ogg", 130.20, -16.0, None),
        ("footstep_concrete_001.ogg", 130.80, -16.0, None),
        ("footstep_concrete_002.ogg", 131.40, -16.0, None),
        ("impactSoft_heavy_000.ogg", 144.30, -11.0, None),
        ("heartbeat-1.ogg", 152.50, -14.0, 2.2),
        # Act 3 (155.10 - 237.00)
        ("mechanical-switch-heavy.ogg", 155.40, -9.0, None),
        ("electric-1.ogg", 158.60, -12.5, 2.0),
        ("boom-hit-strong.ogg", 163.35, -6.5, None),
        ("impactMining_002.ogg", 163.35, -8.0, None),
        ("gasp-1.ogg", 165.80, -14.5, None),
        ("whoosh-medium-soft.ogg", 172.60, -11.5, None),
        ("impactMining_002.ogg", 190.10, -7.0, None),
        ("031-glass-break.ogg", 190.15, -12.5, 1.4),
        ("boom-hit-medium.ogg", 195.40, -9.5, None),
        ("heartbeat-2.ogg", 204.70, -13.0, 4.5),
        ("boom-hit-strong.ogg", 224.00, -9.5, None),
        ("mechanical-switch-heavy.ogg", 230.90, -10.5, None),
        ("paper-2.ogg", 232.60, -12.0, None),
        # Act 4 (237.00 - 265.20)
        ("crowd-1.ogg", 237.20, -24.0, 5.5),
        ("clock_tick-3.ogg", 241.60, -17.0, 4.0),
        ("whoosh-medium-soft.ogg", 249.80, -11.5, None),
        # Act 5 (265.20 - 323.30)
        ("traffic-3.ogg", 265.40, -22.0, 11.0),
        ("car_horn-1.ogg", 277.00, -10.5, 1.8),
        ("car_horn-1.ogg", 281.40, -8.5, 2.1),
        ("hiss-1.ogg", 281.50, -11.5, 3.0),
        ("gasp-1.ogg", 294.60, -12.5, None),
        ("heartbeat-1.ogg", 297.50, -12.0, 3.5),
        # Act 6 (323.30 - 428.40)
        ("whoosh-medium-soft.ogg", 323.50, -9.0, None),
        ("wind-4.ogg", 323.50, -16.0, 4.5),
        ("car_horn-1.ogg", 338.50, -8.5, 1.9),
        ("whoosh-medium-soft.ogg", 346.00, -9.5, None),
        ("clock_tick-3.ogg", 369.00, -11.0, 6.0),
        ("heartbeat-2.ogg", 374.00, -11.0, 6.0),
        ("mechanical-switch-heavy.ogg", 397.20, -9.5, None),
        ("mechanical-switch-heavy.ogg", 400.40, -9.0, None),
        ("wind-4.ogg", 416.50, -9.5, 5.5),
        ("whoosh-medium-soft.ogg", 417.00, -8.0, None),
        ("impactSoft_heavy_000.ogg", 423.40, -8.5, None),
        # Act 7 (428.40 - 454.70)
        ("boom-hit-strong.ogg", 429.60, -5.0, None),
        ("impactMining_002.ogg", 429.60, -6.0, None),
        ("031-glass-break.ogg", 429.68, -7.5, 2.2),
        ("crowd-1.ogg", 437.00, -24.0, 6.0),
        # Act 8 (454.70 - 486.69)
        ("bell-3.ogg", 454.90, -18.0, 2.5),
        ("click-mouse-medium.ogg", 458.60, -11.5, None),
        ("heartbeat-1.ogg", 481.20, -15.0, 3.0),
    ]
    for fn, ts, db, md in cues:
        add_sfx(sfx, fn, ts, db, md)

    # PURE VO + CRISP REAL SFX (NO SYNTH MUSIC BED!)
    mix = voice + sfx
    peak = np.max(np.abs(mix))
    if peak > 0.98:
        mix *= 0.98 / peak
    sf.write(MIX_RAW, mix, SR, subtype="PCM_24")
    print(f"Wrote raw pure VO+SFX mix: {MIX_RAW} (peak={peak:.3f})")

    p1 = subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-i", MIX_RAW,
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
        "-f", "null", "-"
    ], capture_output=True, text=True, check=True)
    stderr = p1.stderr
    stats = json.loads(stderr[stderr.rfind("{"):stderr.rfind("}") + 1])
    ln = (
        f"loudnorm=I=-14:TP=-1.5:LRA=11:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", MIX_RAW, "-af", ln, "-ar", str(SR), "-ac", "2",
        "-c:a", "pcm_s24le", MIX_NORM
    ], check=True)

    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", PIC_IN, "-i", MIX_NORM,
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", str(SR),
        "-shortest", "-movflags", "+faststart", FINAL_OUT
    ], check=True)
    print(f"FINAL V3 READY: {FINAL_OUT}")


if __name__ == "__main__":
    main()
