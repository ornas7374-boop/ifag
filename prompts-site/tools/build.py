"""Build js/data.js from tools/sites.json and prompts/*.md. Run from prompts-site/: python3 tools/build.py"""
import json, re
sites = json.load(open('tools/sites.json'))
rules = open('prompts/_rules.md').read().strip()
for s in sites:
    text = open(f"prompts/{s['id']}.md").read().strip()
    s['prompt'] = text + '\n\n' + rules + '\n'
    s['words'] = len(re.findall(r'\S+', s['prompt']))
open('js/data.js', 'w').write('window.SITES=' + json.dumps(sites, ensure_ascii=False).replace('</', '<\\/') + ';\n')
print(len(sites), 'prompts', sum(s['words'] for s in sites), 'words')
