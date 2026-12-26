# App Store Connect meta verilerini API ile doldurur (CI'da çalışır).
import jwt, time, json, os, sys, hashlib, urllib.request, urllib.error, glob
from test_ekibi import ekip, gizle

KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']; BUNDLE='com.anduv.kurtyolu'
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
GIZLILIK=os.environ.get('GIZLILIK_URL','')
def tok(): return jwt.encode({'iss':ISS,'exp':int(time.time())+900,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
def api(method,path,body=None):
    url=path if path.startswith('http') else 'https://api.appstoreconnect.apple.com/'+path
    r=urllib.request.Request(url,method=method,data=json.dumps(body).encode() if body is not None else None,
        headers={'Authorization':'Bearer '+tok(),'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f:
            t=f.read(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        msg=e.read().decode()[:3000]
        msg=gizle(msg)
        print(f'::warning::{method} {path.split("?")[0]} -> {e.code} {msg}'); RAPOR.write(f'HATA {method} {path} -> {e.code} {msg}\n'); RAPOR.flush(); return None
RAPOR=open('/tmp/rapor.txt','w')
def ok(s): s=gizle(s); print('::notice::'+s); RAPOR.write('OK '+s+'\n'); RAPOR.flush()

meta=json.load(open('store/asc-metadata.json'))
app=api('GET',f'v1/apps?filter[bundleId]={BUNDLE}')['data'][0]; AID=app['id']; ok('app '+AID)

# Yayındaki sürümden sonra düzenlenebilir sürüm yoksa yenisini aç (inceleme başvurusu YAPMAZ; gönderim Emre'nin)
DUZENLENIR=('PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED','INVALID_BINARY')
_v=api('GET',f'v1/apps/{AID}/appStoreVersions?filter[platform]=IOS')['data']
if not [x for x in _v if x['attributes']['appStoreState'] in DUZENLENIR]:
    r=api('POST','v1/appStoreVersions',{'data':{'type':'appStoreVersions','attributes':{'platform':'IOS','versionString':os.environ.get('SURUM','1.0.0')},'relationships':{'app':{'data':{'type':'apps','id':AID}}}}})
    if r: ok('yeni sürüm açıldı '+os.environ.get('SURUM',''))

# İçerik hakları
api('PATCH',f'v1/apps/{AID}',{'data':{'type':'apps','id':AID,'attributes':{'contentRightsDeclaration':'DOES_NOT_USE_THIRD_PARTY_CONTENT'}}})

# App info: kategori + yerelleştirmeler
infos=api('GET',f'v1/apps/{AID}/appInfos')['data']
info=[i for i in infos if i['attributes'].get('appStoreState') not in ('READY_FOR_SALE',)][0]; IID=info['id']
r=api('PATCH',f'v1/appInfos/{IID}',{'data':{'type':'appInfos','id':IID,'relationships':{
    'primaryCategory':{'data':{'type':'appCategories','id':'GAMES'}},
    'primarySubcategoryOne':{'data':{'type':'appCategories','id':'GAMES_ROLE_PLAYING'}},
    'primarySubcategoryTwo':{'data':{'type':'appCategories','id':'GAMES_ADVENTURE'}}}}})
if r is not None: ok('kategori: Oyun / Rol Yapma, Macera')
locs={l['attributes']['locale']:l['id'] for l in api('GET',f'v1/appInfos/{IID}/appInfoLocalizations')['data']}
for loc,m in [(k,v) for k,v in meta.items() if isinstance(v,dict)]:
    attrs={'name':'Kurt Yolu','subtitle':m['subtitle']}
    if GIZLILIK: attrs['privacyPolicyUrl']=GIZLILIK
    if loc in locs: attrs.pop('name')   # mağaza adı ASO'ya göre değişti; eski ada döndürme
    if loc in locs: r=api('PATCH',f'v1/appInfoLocalizations/{locs[loc]}',{'data':{'type':'appInfoLocalizations','id':locs[loc],'attributes':attrs}})
    else: r=api('POST','v1/appInfoLocalizations',{'data':{'type':'appInfoLocalizations','attributes':{'locale':loc,**attrs},'relationships':{'appInfo':{'data':{'type':'appInfos','id':IID}}}}})
    if r is not None: ok(f'app bilgisi {loc}')

# Yaş derecelendirmesi
ar=api('GET',f'v1/appInfos/{IID}/ageRatingDeclaration')
if ar:
    ARID=ar['data']['id']; cur=ar['data']['attributes']; new={}
    BOOL={'advertising','gambling','lootBox','messagingAndChat','parentalControls','ageAssurance','healthOrWellnessTopics','unrestrictedWebAccess','userGeneratedContent','socialMedia','socialMediaAgeRestricted'}
    ATLA={'ageRatingOverride','ageRatingOverrideV2','koreaAgeRatingOverride','kidsAgeBand','developerAgeRatingInfoUrl','gracRatingClassificationNumber'}
    for k in cur:
        if k in ATLA: continue
        new[k]=False if k in BOOL else 'NONE'
    new['violenceCartoonOrFantasy']='INFREQUENT_OR_MILD'
    RAPOR.write('yaş alanları: '+json.dumps(cur)+'\n')
    r=api('PATCH',f'v1/ageRatingDeclarations/{ARID}',{'data':{'type':'ageRatingDeclarations','id':ARID,'attributes':new}})
    if r is not None: ok('yaş derecelendirmesi: hafif fantastik şiddet')

# Sürüm
vers=api('GET',f'v1/apps/{AID}/appStoreVersions?filter[platform]=IOS')['data']
v=[x for x in vers if x['attributes']['appStoreState'] in DUZENLENIR][0]; VID=v['id']
api('PATCH',f'v1/appStoreVersions/{VID}',{'data':{'type':'appStoreVersions','id':VID,'attributes':{'versionString':os.environ.get('SURUM','1.0.0'),'copyright':'2026 Mr. Anduv!'}}})
vlocs={l['attributes']['locale']:l['id'] for l in api('GET',f'v1/appStoreVersions/{VID}/appStoreVersionLocalizations')['data']}
DESTEK=os.environ.get('DESTEK_URL') or GIZLILIK
for loc,m in [(k,v) for k,v in meta.items() if isinstance(v,dict)]:
    attrs={'description':m['description'],'keywords':m['keywords']}
    if m.get('whatsNew') and [x for x in vers if x['attributes']['appStoreState']=='READY_FOR_SALE']: attrs['whatsNew']=m['whatsNew']
    if DESTEK: attrs['supportUrl']=DESTEK
    if loc in vlocs: r=api('PATCH',f'v1/appStoreVersionLocalizations/{vlocs[loc]}',{'data':{'type':'appStoreVersionLocalizations','id':vlocs[loc],'attributes':attrs}})
    else:
        r=api('POST','v1/appStoreVersionLocalizations',{'data':{'type':'appStoreVersionLocalizations','attributes':{'locale':loc,**attrs},'relationships':{'appStoreVersion':{'data':{'type':'appStoreVersions','id':VID}}}}})
        if r: vlocs[loc]=r['data']['id']
    if r is not None: ok(f'sürüm metni {loc}')

# Ekran görüntüleri (her iki dil için)
def yukle(locid,disp,files):
    sets=api('GET',f'v1/appStoreVersionLocalizations/{locid}/appScreenshotSets')['data']
    s=[x for x in sets if x['attributes']['screenshotDisplayType']==disp]
    if s:
        SID=s[0]['id']
        eski=api('GET',f'v1/appScreenshotSets/{SID}/appScreenshots')['data']
        if eski and os.environ.get('GORSEL_YENILE')!='1': return 'zaten var'
        for e in eski: api('DELETE',f'v1/appScreenshots/{e["id"]}')
    else:
        r=api('POST','v1/appScreenshotSets',{'data':{'type':'appScreenshotSets','attributes':{'screenshotDisplayType':disp},'relationships':{'appStoreVersionLocalization':{'data':{'type':'appStoreVersionLocalizations','id':locid}}}}})
        if not r: return 'set hatası'
        SID=r['data']['id']
    n=0
    for f in files:
        b=open(f,'rb').read()
        r=api('POST','v1/appScreenshots',{'data':{'type':'appScreenshots','attributes':{'fileName':os.path.basename(f),'fileSize':len(b)},'relationships':{'appScreenshotSet':{'data':{'type':'appScreenshotSets','id':SID}}}}})
        if not r: continue
        sid=r['data']['id']
        for op in r['data']['attributes']['uploadOperations']:
            part=b[op['offset']:op['offset']+op['length']]
            q=urllib.request.Request(op['url'],method=op['method'],data=part,headers={h['name']:h['value'] for h in op['requestHeaders']})
            urllib.request.urlopen(q).read()
        api('PATCH',f'v1/appScreenshots/{sid}',{'data':{'type':'appScreenshots','id':sid,'attributes':{'uploaded':True,'sourceFileChecksum':hashlib.md5(b).hexdigest()}}})
        n+=1
    return f'{n} görsel'
for loc,lid in vlocs.items():
    if loc not in meta: continue
    kok='store/en/screenshots-ios' if loc.startswith('en') and glob.glob('store/en/screenshots-ios/*.png') else 'store/screenshots-ios'  # açıklamalı set dile göre (P19)
    ok(f'{loc} iPhone: '+yukle(lid,'APP_IPHONE_67',sorted(glob.glob(kok+'/iphone-*.png'))))
    ok(f'{loc} iPad: '+yukle(lid,'APP_IPAD_PRO_3GEN_129',sorted(glob.glob(kok+'/ipad-*.png'))))

# Fiyat: uygulama ücretsiz indirilir (Emre'nin kuralı: doğrudan paralı ürün yok; ilk bölüm bedava, sonra uygulama içi Tam Sürüm 1.99 $)
FIYAT=float(os.environ.get('FIYAT') or '0')
noktalar=[]; yol=f'v1/apps/{AID}/appPricePoints?filter[territory]=USA&limit=200'
while yol:
    pp=api('GET',yol)
    if not pp: break
    noktalar+=pp['data']
    nx=(pp.get('links') or {}).get('next')
    yol=nx.split('https://api.appstoreconnect.apple.com/')[-1] if nx and not [p for p in noktalar if abs(float(p['attributes']['customerPrice'])-FIYAT)<0.001] else None
uy=[p for p in noktalar if abs(float(p['attributes']['customerPrice'])-FIYAT)<0.001]
if uy:
    r=api('POST','v1/appPriceSchedules',{'data':{'type':'appPriceSchedules','relationships':{
        'app':{'data':{'type':'apps','id':AID}},'baseTerritory':{'data':{'type':'territories','id':'USA'}},
        'manualPrices':{'data':[{'type':'appPrices','id':'${p0}'}]}}},
        'included':[{'type':'appPrices','id':'${p0}','attributes':{'startDate':None},'relationships':{'appPricePoint':{'data':{'type':'appPricePoints','id':uy[0]['id']}}}}]})
    if r is not None: ok('fiyat: %.2f $' % FIYAT)
else: RAPOR.write('HATA fiyat basamağı bulunamadı: %s\n' % FIYAT)

# Erişilebilirlik: mevcut durumu raporla
av=api('GET',f'v1/apps/{AID}/appAvailabilityV2')
if av:
    AVID=av['data']['id']
    t=api('GET',f'v2/appAvailabilities/{AVID}/territoryAvailabilities?limit=200')
    if t: ok('satışta ülke: %d / %d'%(sum(1 for x in t['data'] if x['attributes'].get('available')),len(t['data'])))
print('bitti')

# --- İnceleme bilgisi, build, TestFlight ---
ESKI='6822718671'  # Malazgirt Akıncıları: iletişim bilgisi kaynağı
ev=api('GET',f'v1/apps/{ESKI}/appStoreVersions?limit=5')
src=None
for x in (ev or {}).get('data',[]):
    d=api('GET',f'v1/appStoreVersions/{x["id"]}/appStoreReviewDetail')
    if d and d.get('data'): src=d['data']['attributes']; break
if src:
    attrs={k:src.get(k) for k in ('contactFirstName','contactLastName','contactPhone','contactEmail')}
    attrs.update({'demoAccountRequired':False,'notes':meta.get('inceleme_notu') or 'Oyun tamamen çevrimdışıdır, hesap gerekmez.'})
    d=api('GET',f'v1/appStoreVersions/{VID}/appStoreReviewDetail')
    if d and d.get('data'):
        r=api('PATCH',f'v1/appStoreReviewDetails/{d["data"]["id"]}',{'data':{'type':'appStoreReviewDetails','id':d['data']['id'],'attributes':attrs}})
    else:
        r=api('POST','v1/appStoreReviewDetails',{'data':{'type':'appStoreReviewDetails','attributes':attrs,'relationships':{'appStoreVersion':{'data':{'type':'appStoreVersions','id':VID}}}}})
    if r is not None: ok('inceleme iletişim bilgisi (Malazgirt ile aynı)')
builds=api('GET',f'v1/builds?filter[app]={AID}&sort=-uploadedDate&limit=5')
if builds and builds['data']:
    b=builds['data'][0]; ok('son build %s durum %s'%(b['attributes']['version'],b['attributes']['processingState']))
    if b['attributes']['processingState']=='VALID':
        r=api('PATCH',f'v1/appStoreVersions/{VID}/relationships/build',{'data':{'type':'builds','id':b['id']}})
        if r is not None: ok('build sürüme bağlandı')
        api('PATCH',f'v1/builds/{b["id"]}',{'data':{'type':'builds','id':b['id'],'attributes':{'usesNonExemptEncryption':False}}})
# Malazgirt'in test gruplarını raporla
g=api('GET',f'v1/apps/{ESKI}/betaGroups')
for x in (g or {}).get('data',[]):
    a=x['attributes']; t=api('GET',f'v1/betaGroups/{x["id"]}/betaTesters?limit=50')
    ok('Malazgirt grubu %s internal=%s publicLink=%s testçi=%d'%(a['name'],a.get('isInternalGroup'),a.get('publicLinkEnabled'),len((t or {}).get('data',[]))))
g=api('GET',f'v1/apps/{AID}/betaGroups')
ok('Kurt Yolu grupları: %s'%[x['attributes']['name'] for x in (g or {}).get('data',[])])

# TestFlight grupları
TESTCI,IC_TESTCI=ekip(lambda p: api('GET',p[1:]))
mevcut={x['attributes']['name']:x['id'] for x in (g or {}).get('data',[])}
def grup(ad,internal):
    if ad in mevcut: return mevcut[ad]
    at={'name':ad,'isInternalGroup':internal}
    if internal: at['hasAccessToAllBuilds']=True
    r=api('POST','v1/betaGroups',{'data':{'type':'betaGroups','attributes':at,'relationships':{'app':{'data':{'type':'apps','id':AID}}}}})
    return r['data']['id'] if r else None
def testci_ekle(gid,emails):
    var={(y['attributes'].get('email') or '').lower() for y in (api('GET',f'v1/betaGroups/{gid}/betaTesters?limit=50') or {}).get('data',[])}
    for e in emails:
        if e in var: continue
        r=api('POST','v1/betaTesters',{'data':{'type':'betaTesters','attributes':{'email':e},'relationships':{'betaGroups':{'data':[{'type':'betaGroups','id':gid}]}}}})
        if r is not None: ok('testçi eklendi')
ig=grup('Mr. Anduv! Ekibi',True)
if ig: testci_ekle(ig,IC_TESTCI)
eg=grup('Mr. Anduv! Testçiler',False)
# beta bilgileri
bl=api('GET',f'v1/apps/{AID}/betaAppLocalizations')
if bl is not None and not bl['data']:
    api('POST','v1/betaAppLocalizations',{'data':{'type':'betaAppLocalizations','attributes':{'locale':'tr','feedbackEmail':'emreanduvart@gmail.com','description':'Temür ve kurdu Bozbörü ile 6 bölümlük piksel RPG macerası. Vur, bağışla ya da töreyle konuş!'},'relationships':{'app':{'data':{'type':'apps','id':AID}}}}})
bd=api('GET',f'v1/apps/{AID}/betaAppReviewDetail')
if bd and src:
    api('PATCH',f'v1/betaAppReviewDetails/{bd["data"]["id"]}',{'data':{'type':'betaAppReviewDetails','id':bd['data']['id'],'attributes':{
        'contactFirstName':src.get('contactFirstName'),'contactLastName':src.get('contactLastName'),'contactPhone':src.get('contactPhone'),'contactEmail':src.get('contactEmail'),'demoAccountRequired':False}}})
if eg and builds and builds['data'] and builds['data'][0]['attributes']['processingState']=='VALID':
    bid=builds['data'][0]['id']
    api('POST',f'v1/betaGroups/{eg}/relationships/builds',{'data':[{'type':'builds','id':bid}]})
    bbl=api('GET',f'v1/builds/{bid}/betaBuildLocalizations')
    if bbl is not None and not bbl['data']:
        api('POST','v1/betaBuildLocalizations',{'data':{'type':'betaBuildLocalizations','attributes':{'locale':'tr','whatsNew':'Dede Korkut sürümü: 5 boy, 5 Oğuz yiğidi (Basat, Deli Dumrul, Bamsı Beyrek, Kan Turalı, Salur Kazan), Kopuz çal, müzik ve sesler.'},'relationships':{'build':{'data':{'type':'builds','id':bid}}}}})
    st=api('GET',f'v1/builds/{bid}/betaAppReviewSubmission')
    if st is not None and not st.get('data'):
        r=api('POST','v1/betaAppReviewSubmissions',{'data':{'type':'betaAppReviewSubmissions','relationships':{'build':{'data':{'type':'builds','id':bid}}}}})
        if r is not None: ok('TestFlight dış test incelemesine gönderildi')
    elif st: ok('TestFlight inceleme durumu: %s'%st['data']['attributes'].get('betaReviewState'))
    testci_ekle(eg,TESTCI)
print('bitti 3')
