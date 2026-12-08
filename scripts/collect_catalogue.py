"""Reconstitue la sélection depuis les métadonnées et licences publiques d'Internet Archive.
Ne télécharge pas les enregistrements. Les entrées NC, ND ou sans licence sont exclues.
"""
import concurrent.futures, json, re, subprocess
from pathlib import Path
from urllib.parse import quote
ROOT = Path(__file__).resolve().parents[1]
ALBUMS = [
 ('jamendo-200267', 'KPTN', ['chanson','pop'], 'fr'),
 ('jamendo-304481', 'KPTN', ['chanson','pop'], 'fr'),
 ('jamendo-001262', 'Jack à la Lanterne', ['acoustique','folk'], 'mixte'),
 ('jamendo-000219', 'Les Bernardo', ['chanson','pop'], 'mixte'),
 ('jamendo-187864', 'Ehma', ['piano','cinématique'], 'instrumental'),
 ('jamendo-187868', 'Ehma', ['piano','calme'], 'instrumental'),
 ('jamendo-188988', 'Ehma', ['cinématique','découverte'], 'instrumental'),
 ('jamendo-187865', 'Ehma', ['piano','calme'], 'instrumental'),
 ('jamendo-187871', 'Ehma', ['piano','calme'], 'instrumental'),
 ('jamendo-187869', 'Ehma', ['piano','classique'], 'instrumental'),
 ('jamendo-187872', 'Ehma', ['cinématique','découverte'], 'instrumental'),
 ('jamendo-187923', 'Ehma', ['piano','calme'], 'instrumental'),
]
def fetch(url):
 return subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','35',url],text=True)
def album(args):
 ident,artist,genres,language=args
 raw=(ROOT/'backend/evidence'/f'{ident}.json').read_text() if (ROOT/'backend/evidence'/f'{ident}.json').exists() else fetch(f'https://archive.org/metadata/{ident}')
 licences=(ROOT/'backend/evidence'/f'{ident}-License.txt').read_text() if (ROOT/'backend/evidence'/f'{ident}-License.txt').exists() else fetch(f'https://archive.org/download/{ident}/License.txt')
 (ROOT/'backend/evidence'/f'{ident}.json').write_text(raw)
 (ROOT/'backend/evidence'/f'{ident}-License.txt').write_text(licences)
 metadata=json.loads(raw)
 lines=dict(re.findall(r'^\s*(\d+)\s*\|\s*(https?://\S+)',licences,re.M))
 result=[]
 for f in metadata['files']:
  if not f['name'].endswith('.mp3'):continue
  num=re.match(r'^(\d+)', f['name']).group(1)
  license_url=lines.get(num)
  if not license_url:continue
  if 'artlibre.org' in license_url:
   label='Licence Art Libre'; link='https://artlibre.org/'
  elif re.search(r'creativecommons.org/licenses/(by|by-sa)/',license_url):
   label='CC '+license_url.split('/licenses/')[1].strip('/').replace('/',' ').upper(); link=license_url.replace('http:','https:')
  else:continue
  title=f.get('title') or f['name']
  source=f'https://archive.org/details/{ident}'
  result.append(dict(id=f'{ident}-{num}',title=title,artist=artist,album=metadata['metadata']['title'].split(' - ',1)[-1],audio_url=f'https://archive.org/download/{ident}/{quote(f["name"])}',duration=float(f.get('length',0)),genres=genres,language=language,source_url=source,license=label,license_url=link,evidence_url=f'https://archive.org/download/{ident}/License.txt',checked_at='2026-11-25',attribution=f'{title} — {artist} · {label} · {link} · {source}',sha1=f.get('sha1','')))
 print(ident,len(result),flush=True)
 return result
def cc0_album(ident, artist, genres, primary):
 cached=ROOT/'backend/evidence'/f'{ident}.json'
 raw=cached.read_text() if cached.exists() else fetch(f'https://archive.org/metadata/{ident}')
 cached.write_text(raw)
 data=json.loads(raw)
 if data['metadata'].get('licenseurl','').replace('http:','https:') != 'https://creativecommons.org/publicdomain/zero/1.0/':
  raise RuntimeError(f'Licence CC0 absente : {ident}')
 seen=set();result=[]
 for f in data['files']:
  if not f['name'].endswith('.mp3'):continue
  title=f.get('title') or f['name']
  if title in seen:continue
  length=str(f.get('length','0'))
  seconds=sum(float(n)*60**i for i,n in enumerate(reversed(length.split(':'))))
  if seconds<45:continue
  seen.add(title)
  link='https://creativecommons.org/publicdomain/zero/1.0/'
  source=f'https://archive.org/details/{ident}'
  result.append(dict(id=f'{ident}-{len(result)+1:02d}',title=title,artist=artist,album=data['metadata']['title'].strip(),audio_url=f'https://archive.org/download/{ident}/{quote(f["name"])}',duration=seconds,genres=genres,language='instrumental',source_url=source,license='CC0 1.0',license_url=link,evidence_url=source,primary_source=primary,checked_at='2026-11-25',attribution=f'{title} — {artist} · CC0 1.0 · {link} · {source}',sha1=f.get('sha1','')))
 return result
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(4) as pool: albums=list(pool.map(album,ALBUMS))
 kptn=albums[0]+albums[1]
 # Le site de l'auteur est plus restrictif que l'ancien miroir Jamendo : retenir BY-SA 4.0.
 for t in kptn:
  t.update(license='CC BY-SA 4.0',license_url='https://creativecommons.org/licenses/by-sa/4.0/',evidence_url='https://www.kptn.org/',primary_source='https://www.kptn.org/albums.html')
  t['attribution']=f"{t['title']} — KPTN (Clément Oudot) · CC BY-SA 4.0 · {t['license_url']} · {t['source_url']}"
 jack=albums[2]
 # Sélection de chansons de l'album, sans les pistes anglophones identifiées dans les titres.
 jack=[t for t in jack if t['title'] not in ['Dedication of a clown','O cotton field','Forgetting my body']]
 bernardo=[t for t in albums[3] if t['title'].lower()=='le malheur de sophie']
 piano=albums[4:]
 ehma=[]
 for i in range(max(map(len,piano))):
  for a in piano:
   if i<len(a):ehma.append(a[i])
 ehma=ehma[:30]
 adventure=cc0_album('Komikuitstimeforadventure','Komiku',['folk','évasion'],'https://freemusicarchive.org/music/Komiku/Its_time_for_adventure_')[:14]
 tale=cc0_album('Komiku-TaleOnTheLate','Komiku',['cinématique','électronique'],'https://freemusicarchive.org/music/Komiku/')[:11]
 free=cc0_album('Monplaisir-FreeToUse','Monplaisir',['acoustique','folk'],'https://freemusicarchive.org/music/Monplaisir/Free_To_Use/')[:13]
 bonjour=cc0_album('MonplaisirBonjourFromParisNantesAndMontreal','Monplaisir',['acoustique','évasion'],'https://freemusicarchive.org/music/Monplaisir/Bonjour_from_Paris_Nantes_and_Montreal/')[:7]
 groups=[
  ('paroles','Paroles libres','Des voix et des histoires : chanson française, pop et un détour par la Belgique.','chanson',kptn+jack[:6]+bernardo),
  ('acoustique','À voix nue','Guitares, cordes et récits : une sélection folk à écouter de près.','acoustique',jack[6:]+free+bonjour[:2]),
  ('etude','Les heures calmes','Piano et miniatures d’Ehma : une pause musicale pour lire et travailler.','piano',ehma[:20]),
  ('cinema','Grand écran','Des thèmes de Komiku aux tableaux d’Ehma : inventez votre propre cinéma.','cinématique',tale+ehma[20:29]),
  ('reveries','Rêveries','Paysages imaginaires, folk instrumental et chemins de traverse.','reverie',adventure+bonjour[2:]+ehma[29:])]
 tracks=[t for *_,items in groups for t in items]
 if len(tracks)!=100 or len({t['id'] for t in tracks})!=100:raise RuntimeError(f'Sélection invalide : {len(tracks)} pistes.')
 (ROOT/'backend/src/curated-catalogue.json').write_text(json.dumps(tracks,ensure_ascii=False,indent=2)+'\n')
 stations=[dict(id=i,title=t,description=d,theme=theme,tracks=[x['id'] for x in items]) for i,t,d,theme,items in groups]
 (ROOT/'backend/src/stations.json').write_text(json.dumps(stations,ensure_ascii=False,indent=2)+'\n')
 print('Catalogue enregistré :',len(tracks),'pistes.',[(g[1],len(g[4])) for g in groups],flush=True)
