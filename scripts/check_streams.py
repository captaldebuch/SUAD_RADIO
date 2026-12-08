"""Teste un petit intervalle de chaque MP3, sans télécharger le catalogue audio."""
import concurrent.futures, json, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def check(t):
 p=subprocess.run(['curl','-sSL','--range','0-1023','--max-filesize','1048576','--max-time','30','--retry','1','-o','/dev/null','-w','%{http_code}|%{content_type}|%{size_download}',t['audio_url']],capture_output=True,text=True)
 parts=p.stdout.split('|')
 result={'id':t['id'],'title':t['title'],'status':parts[0],'mime':parts[1] if len(parts)>1 else '', 'bytes':parts[2] if len(parts)>2 else '', 'ok':p.returncode==0 and parts[0] in ['200','206'] and len(parts)>1 and ('audio' in parts[1] or 'octet-stream' in parts[1])}
 print(('OK ' if result['ok'] else 'FAIL ')+t['id'],flush=True)
 return result
if __name__=='__main__':
 tracks=json.loads((ROOT/'backend/src/curated-catalogue.json').read_text())
 with concurrent.futures.ThreadPoolExecutor(4) as pool: results=list(pool.map(check,tracks))
 (ROOT/'backend/evidence/stream-check-2026-11-25.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
 print('Disponibles :',sum(r['ok'] for r in results),'/',len(results))
 if not all(r['ok'] for r in results):raise SystemExit(1)
