"""Build a copy of StudyVerse that runs inside a claude.ai artifact.

The artifact frame blocks fetch() and Worker() on data: URLs and does not
serve .uikitml files, so this script:
  1. builds with relative paths into the given folder,
  2. renames ui/*.uikitml to ui/*.txt and updates the bundle,
  3. adds an inline shim that serves data: fetches locally and turns
     data: workers into blob: workers.

Usage: python3 scripts/build-artifact.py <out-dir>
"""
import pathlib, re, shutil, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]).resolve()
shutil.rmtree(out, ignore_errors=True)
subprocess.run(["npx", "vite", "build", "--base", "./", "--outDir", str(out), "--sourcemap", "false"], cwd=root, check=True)

for md in out.rglob("*.md"):
    md.unlink()

names = [p.stem for p in (out / "ui").glob("*.uikitml")]
for p in (out / "ui").glob("*.uikitml"):
    p.rename(p.with_suffix(".txt"))
for js in (out / "assets").glob("*.js"):
    text = js.read_text()
    new = text
    for n in names:
        new = new.replace(f'"{n}.uikitml"', f'"{n}.txt"')
    if new != text:
        js.write_text(new)

SHIM = """<script>
{
  const toBytes = (url) => {
    const comma = url.indexOf(',');
    const head = url.slice(5, comma);
    const body = url.slice(comma + 1);
    const mime = head.split(';')[0] || 'text/plain';
    let bytes;
    if (head.endsWith(';base64')) {
      const bin = atob(body);
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else {
      bytes = new TextEncoder().encode(decodeURIComponent(body));
    }
    const wasm = bytes[0] === 0 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d;
    return { bytes, mime: wasm ? 'application/wasm' : mime };
  };
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input && input.url;
    if (url && url.startsWith('data:')) {
      const { bytes, mime } = toBytes(url);
      return Promise.resolve(new Response(bytes, { headers: { 'Content-Type': mime } }));
    }
    return nativeFetch(input, init);
  };
  const NativeWorker = window.Worker;
  window.Worker = class extends NativeWorker {
    constructor(url, options) {
      const s = String(url);
      if (s.startsWith('data:')) {
        const { bytes, mime } = toBytes(s);
        url = URL.createObjectURL(new Blob([bytes], { type: mime }));
      }
      super(url, options);
    }
  };
}
</script>
"""

META = ('<title>StudyVerse</title>\n    <meta name="claude:search" content="StudyVerse is a virtual '
        'reality study room for Meta Quest: a 3D desk with books, a notebook, a globe, a wall clock and a '
        'Pomodoro focus timer. In a headset you pick things up with your hands and press the timer buttons '
        'by pointing; on a computer you can look around the room. It resembles a calm VR workspace or study app." />')

index = out / "index.html"
html = index.read_text()
html = re.sub(r"<title>.*?</title>", META, html)
html = html.replace('<script type="module"', SHIM + '    <script type="module"', 1)
index.write_text(html)
print("artifact build ready:", out)
