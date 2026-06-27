"""
KickWatch Clip Downloader
Downloads real Kick gambling clips to E:\Kick\clips\ for upload
Run: python download_clips.py
"""
import os, subprocess, sys

CLIPS = [
    # Roshtein
    ("https://clips.kick.com/clips/02/clip_01KVZHPAK216WSXBBDSMNVKGE9/playlist.m3u8", "roshtein_buckshot_2352mill.mp4"),
    ("https://clips.kick.com/clips/d5/clip_01KVZHBF1F9G4FT8DHB67VMKA1/playlist.m3u8", "roshtein_thunder_vs_underworld.mp4"),
    ("https://clips.kick.com/clips/d3/clip_01KW1BY1P2WC7FW96JE5F4T2Z3/playlist.m3u8", "roshtein_bonsai_banzai_3261x.mp4"),
    # Trainwreckstv
    ("https://clips.kick.com/clips/92/clip_01KVYTYYSE00CG8QM0N3NHANYA/playlist.m3u8", "trainwreck_7mil_fury_anubis.mp4"),
    ("https://clips.kick.com/clips/67/clip_01KVYV3GRVN7DJCA388WHG4QDH/playlist.m3u8", "trainwreck_3m_fury_anubis.mp4"),
    # ClassyBeef
    ("https://clips.kick.com/clips/63/clip_01KVDDMJP2H7VGCE01J372R1SG/playlist.m3u8", "classybeef_63k_roulette.mp4"),
    # Xposed
    ("https://clips.kick.com/clips/82/clip_01KVYGDA68RN8NW18GN06SKS6G/playlist.m3u8", "xposed_357k_sugar_rush.mp4"),
]

out_dir = r"E:\Kick\clips"
os.makedirs(out_dir, exist_ok=True)

# Check for yt-dlp
try:
    subprocess.run(["yt-dlp", "--version"], capture_output=True, check=True)
    ytdlp = "yt-dlp"
except FileNotFoundError:
    print("Installing yt-dlp...")
    subprocess.run([sys.executable, "-m", "pip", "install", "yt-dlp"], check=True)
    ytdlp = [sys.executable, "-m", "yt_dlp"]
    if isinstance(ytdlp, list):
        ytdlp = ytdlp  # keep as list
    else:
        ytdlp = "yt-dlp"

print(f"Downloading {len(CLIPS)} clips to {out_dir}\n")

for url, name in CLIPS:
    out_path = os.path.join(out_dir, name)
    if os.path.exists(out_path):
        print(f"  ✓ Already exists: {name}")
        continue
    print(f"  ↓ {name}...")
    cmd = [ytdlp] if isinstance(ytdlp, str) else ytdlp
    cmd += [url, "-o", out_path, "--no-playlist", "-q", "--no-warnings"]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode == 0:
        size = os.path.getsize(out_path) / 1024 / 1024
        print(f"    ✓ {size:.1f} MB")
    else:
        print(f"    ✗ Failed: {result.stderr[:100]}")

print("\nDone! Open E:\\Kick\\clips\\ to see your files.")
print("Now go to kickwatch.vercel.app/upload to upload them.")
input("Press Enter to close...")
