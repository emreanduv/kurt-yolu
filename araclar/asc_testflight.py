# Son build'i dış TestFlight grubuna ekler ve beta incelemesine gönderir
import jwt, time, json, os, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
NOT=os.environ.get('NOT','Yeni sürüm.')
out=[]
def api(m,p,b=None):
    t=jwt.encode({'iss':ISS,'exp':int(time.time())+600,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,method=m,data=json.dumps(b).encode() if b else None,headers={'Authorization':'Bearer '+t,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: x=f.read(); return json.loads(x) if x else {}
    except urllib.error.HTTPError as e: out.append(f'HATA {m} {p.split("?")[0]} {e.code} {e.read().decode()[:300]}'); return None
A=api('GET','v1/apps?filter[bundleId]=com.anduv.kurtyolu')['data'][0]['id']
# İstenen build numarası (BUILD) işlenip hazır olana kadar 30 dakikaya dek bekle; verilmezse son build
HEDEF=os.environ.get('BUILD','').strip()
for _ in range(60):
    q=f'v1/builds?filter[app]={A}&sort=-uploadedDate&limit=1'+(f'&filter[version]={HEDEF}' if HEDEF else '')
    d=(api('GET',q) or {}).get('data') or []
    if d and d[0]['attributes'].get('processingState')=='VALID': break
    print('bekleniyor:', d[0]['attributes'].get('processingState') if d else 'henüz görünmüyor'); time.sleep(30)
b=d[0]; B=b['id']; out.append('build '+b['attributes']['version']+' '+str(b['attributes'].get('processingState')))
if b['attributes'].get('usesNonExemptEncryption') is None:
    api('PATCH',f'v1/builds/{B}',{'data':{'type':'builds','id':B,'attributes':{'usesNonExemptEncryption':False}}})
g=[x for x in api('GET',f'v1/apps/{A}/betaGroups')['data'] if x['attributes']['name']=='Mr. Anduv! Testçiler'][0]['id']
if api('POST',f'v1/betaGroups/{g}/relationships/builds',{'data':[{'type':'builds','id':B}]}) is not None: out.append('dış gruba eklendi')
# İç grup (Mr. Anduv! Ekibi): beta incelemesi beklemeden hemen gelir
ic=[x for x in api('GET',f'v1/apps/{A}/betaGroups')['data'] if x['attributes'].get('isInternalGroup')]
for x in ic:
    if api('POST',f"v1/betaGroups/{x['id']}/relationships/builds",{'data':[{'type':'builds','id':B}]}) is not None: out.append('iç gruba eklendi: '+x['attributes']['name'])
l=api('GET',f'v1/builds/{B}/betaBuildLocalizations')
if l is not None:
    if l['data']: api('PATCH',f"v1/betaBuildLocalizations/{l['data'][0]['id']}",{'data':{'type':'betaBuildLocalizations','id':l['data'][0]['id'],'attributes':{'whatsNew':NOT}}})
    else: api('POST','v1/betaBuildLocalizations',{'data':{'type':'betaBuildLocalizations','attributes':{'locale':'tr','whatsNew':NOT},'relationships':{'build':{'data':{'type':'builds','id':B}}}}})
if api('POST','v1/betaAppReviewSubmissions',{'data':{'type':'betaAppReviewSubmissions','relationships':{'build':{'data':{'type':'builds','id':B}}}}}) is not None: out.append('beta incelemesine gönderildi')
s=api('GET',f'v1/builds/{B}/betaAppReviewSubmission'); out.append('durum '+str(((s or {}).get('data') or {}).get('attributes')))
open('/tmp/rapor.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
