# Yalnız fiyatı ayarlar (incelemedeki sürüme dokunmaz). Kural: uygulama ücretsiz indirilir; satış uygulama içi Tam Sürüm ile.
import jwt, time, json, os, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
FIYAT=float(os.environ.get('FIYAT') or '0')
out=[]
def api(m,p,b=None):
    t=jwt.encode({'iss':ISS,'exp':int(time.time())+600,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,method=m,data=json.dumps(b).encode() if b else None,headers={'Authorization':'Bearer '+t,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: x=f.read(); return json.loads(x) if x else {}
    except urllib.error.HTTPError as e: out.append(f'HATA {m} {p.split("?")[0]} {e.code} {e.read().decode()[:400]}'); return None
A=api('GET','v1/apps?filter[bundleId]=com.anduv.kurtyolu')['data'][0]['id']
nok=[]; yol=f'v1/apps/{A}/appPricePoints?filter[territory]=USA&limit=200'
while yol:
    pp=api('GET',yol)
    if not pp: break
    nok+=pp['data']; uy=[p for p in nok if abs(float(p['attributes']['customerPrice'])-FIYAT)<0.001]
    nx=(pp.get('links') or {}).get('next'); yol=None if uy or not nx else nx.split('https://api.appstoreconnect.apple.com/')[-1]
if uy:
    r=api('POST','v1/appPriceSchedules',{'data':{'type':'appPriceSchedules','relationships':{
        'app':{'data':{'type':'apps','id':A}},'baseTerritory':{'data':{'type':'territories','id':'USA'}},
        'manualPrices':{'data':[{'type':'appPrices','id':'${p0}'}]}}},
        'included':[{'type':'appPrices','id':'${p0}','attributes':{'startDate':None},'relationships':{'appPricePoint':{'data':{'type':'appPricePoints','id':uy[0]['id']}}}}]})
    if r is not None: out.append('fiyat: %.2f $' % FIYAT)
else: out.append('HATA fiyat basamağı yok')
open('/tmp/rapor.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
