# App Store Connect'te "Tam Sürüm" uygulama içi ürününü kurar (G70): tek seferlik (Non-Consumable), 1,99 $,
# bütün ülkeler, TR/EN ad ve açıklama, inceleme ekran görüntüsü. İncelemeye göndermez; ürün yeni sürümle birlikte gider.
import jwt, time, json, os, hashlib, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
URUN='com.anduv.kurtyolu.tamsurum'; FIYAT=1.99
out=[]
def api(m,p,b=None,raw=False):
    t=jwt.encode({'iss':ISS,'exp':int(time.time())+600,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,method=m,data=json.dumps(b).encode() if b else None,headers={'Authorization':'Bearer '+t,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: x=f.read(); return json.loads(x) if x else {}
    except urllib.error.HTTPError as e: out.append(f'HATA {m} {p.split("?")[0]} {e.code} {e.read().decode()[:500]}'); return None
def ok(s): out.append('OK '+s)
A=api('GET','v1/apps?filter[bundleId]=com.anduv.kurtyolu')['data'][0]['id']
var=[x for x in (api('GET',f'v1/apps/{A}/inAppPurchasesV2?limit=50') or {}).get('data',[]) if x['attributes']['productId']==URUN]
if var: I=var[0]['id']; ok('ürün zaten var: %s (%s)'%(I,var[0]['attributes'].get('state')))
else:
    r=api('POST','v2/inAppPurchases',{'data':{'type':'inAppPurchases','attributes':{'name':'Tam Sürüm','productId':URUN,'inAppPurchaseType':'NON_CONSUMABLE','familySharable':False,
        'reviewNote':"Oyun ücretsiz indirilir. 1. bölüm (Otağ ve Kayın Ormanı) ücretsizdir; Tepegöz'ü geçip bölüm sonunda 'Devam: İdil Kıyısı' deyince Tam Sürüm ekranı açılır. Satın alma her zaman ana menüdeki '★ Tam Sürüm' düğmesinden ve Ayarlar'dan da açılır; 'Satın alımı geri yükle' aynı yerlerde. / The game is free to download. Chapter 1 is free; the Full Version screen appears at the end of chapter 1 and can always be opened from the '★ Tam Sürüm' button on the main menu and from Settings, where Restore purchase also is."},
        'relationships':{'app':{'data':{'type':'apps','id':A}}}}})
    if not r: raise SystemExit(open('/tmp/rapor.txt','w').write('\n'.join(out)) and 1)
    I=r['data']['id']; ok('ürün oluşturuldu '+I)
# Ad ve açıklama (açıklama en çok 45 karakter)
locs={l['attributes']['locale']:l['id'] for l in (api('GET',f'v2/inAppPurchases/{I}/inAppPurchaseLocalizations') or {}).get('data',[])}
for loc,ad,ac in [('tr','Tam Sürüm','Destanın tamamı: 6 bölüm ve Bozkır Sınavı'),('en-US','Full Version','The whole epic: 6 chapters and Steppe Trial')]:
    if loc in locs: r=api('PATCH',f'v1/inAppPurchaseLocalizations/{locs[loc]}',{'data':{'type':'inAppPurchaseLocalizations','id':locs[loc],'attributes':{'name':ad,'description':ac}}})
    else: r=api('POST','v1/inAppPurchaseLocalizations',{'data':{'type':'inAppPurchaseLocalizations','attributes':{'locale':loc,'name':ad,'description':ac},'relationships':{'inAppPurchaseV2':{'data':{'type':'inAppPurchases','id':I}}}}})
    if r is not None: ok('ad/açıklama '+loc)
# Fiyat 1,99 $ (diğer ülkeler Apple eşdeğeri)
nok=[]; yol=f'v2/inAppPurchases/{I}/pricePoints?filter[territory]=USA&limit=200'; uy=[]
while yol:
    pp=api('GET',yol)
    if not pp: break
    nok+=pp['data']; uy=[p for p in nok if abs(float(p['attributes']['customerPrice'])-FIYAT)<0.001]
    nx=(pp.get('links') or {}).get('next'); yol=None if uy or not nx else nx.split('https://api.appstoreconnect.apple.com/')[-1]
if uy:
    r=api('POST','v1/inAppPurchasePriceSchedules',{'data':{'type':'inAppPurchasePriceSchedules','relationships':{
        'inAppPurchase':{'data':{'type':'inAppPurchases','id':I}},'baseTerritory':{'data':{'type':'territories','id':'USA'}},
        'manualPrices':{'data':[{'type':'inAppPurchasePrices','id':'${p0}'}]}}},
        'included':[{'type':'inAppPurchasePrices','id':'${p0}','attributes':{'startDate':None},'relationships':{'inAppPurchasePricePoint':{'data':{'type':'inAppPurchasePricePoints','id':uy[0]['id']}}}}]})
    if r is not None: ok('fiyat 1,99 $')
else: out.append('HATA 1,99 $ fiyat basamağı yok')
# Bütün ülkeler
ter=[]; yol='v1/territories?limit=200'
while yol:
    t=api('GET',yol)
    if not t: break
    ter+=[{'type':'territories','id':x['id']} for x in t['data']]
    nx=(t.get('links') or {}).get('next'); yol=nx.split('https://api.appstoreconnect.apple.com/')[-1] if nx else None
r=api('POST','v1/inAppPurchaseAvailabilities',{'data':{'type':'inAppPurchaseAvailabilities','attributes':{'availableInNewTerritories':True},
    'relationships':{'inAppPurchase':{'data':{'type':'inAppPurchases','id':I}},'availableTerritories':{'data':ter}}}})
if r is not None: ok('satışta ülke: %d'%len(ter))
# İnceleme ekran görüntüsü
f='store/iap-inceleme-ekrani.png'; b=open(f,'rb').read()
eski=(api('GET',f'v2/inAppPurchases/{I}/appStoreReviewScreenshot') or {}).get('data')
if eski: ok('inceleme görseli zaten var')
else:
    r=api('POST','v1/inAppPurchaseAppStoreReviewScreenshots',{'data':{'type':'inAppPurchaseAppStoreReviewScreenshots','attributes':{'fileName':'tam-surum.png','fileSize':len(b)},'relationships':{'inAppPurchaseV2':{'data':{'type':'inAppPurchases','id':I}}}}})
    if r:
        sid=r['data']['id']
        for op in r['data']['attributes']['uploadOperations']:
            q=urllib.request.Request(op['url'],method=op['method'],data=b[op['offset']:op['offset']+op['length']],headers={h['name']:h['value'] for h in op['requestHeaders']})
            urllib.request.urlopen(q).read()
        r=api('PATCH',f'v1/inAppPurchaseAppStoreReviewScreenshots/{sid}',{'data':{'type':'inAppPurchaseAppStoreReviewScreenshots','id':sid,'attributes':{'uploaded':True,'sourceFileChecksum':hashlib.md5(b).hexdigest()}}})
        if r is not None: ok('inceleme görseli yüklendi')
s=api('GET',f'v2/inAppPurchases/{I}')
ok('durum: '+str((s or {}).get('data',{}).get('attributes',{}).get('state')))
open('/tmp/rapor.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
