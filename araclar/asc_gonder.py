# Hazırlanmış App Store sürümünü incelemeye gönderir. Yalnız Emre "gönder" dediğinde, elle tetiklenir (ONAY=EVET).
import jwt, time, json, os, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']; SURUM=os.environ['SURUM']
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
out=[]
def api(m,p,b=None):
    t=jwt.encode({'iss':ISS,'exp':int(time.time())+600,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,method=m,data=json.dumps(b).encode() if b else None,headers={'Authorization':'Bearer '+t,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: x=f.read(); return json.loads(x) if x else {}
    except urllib.error.HTTPError as e: out.append(f'HATA {m} {p.split("?")[0]} {e.code} {e.read().decode()[:600]}'); return None
def bitir(): open('/tmp/rapor.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
if os.environ.get('ONAY')!='EVET': out.append('ONAY=EVET verilmedi, gönderilmedi'); bitir(); raise SystemExit(1)
A=api('GET','v1/apps?filter[bundleId]=com.anduv.kurtyolu')['data'][0]['id']
# IPTAL=1: incelemede bekleyen başvuruyu geri çek (sürüm yeniden düzenlenebilir olur)
if os.environ.get('IPTAL')=='1':
    for st in ('WAITING_FOR_REVIEW','READY_FOR_REVIEW'):
        for x in (api('GET',f'v1/reviewSubmissions?filter[app]={A}&filter[platform]=IOS&filter[state]={st}') or {}).get('data',[]):
            r=api('PATCH',f"v1/reviewSubmissions/{x['id']}",{'data':{'type':'reviewSubmissions','id':x['id'],'attributes':{'canceled':True}}})
            if r: out.append('başvuru geri çekildi: '+str(r['data']['attributes'].get('state')))
    # Gönderilmemiş taslaktaki öğeleri çıkar (sürüm yeniden düzenlenebilir olsun)
    for x in (api('GET',f'v1/reviewSubmissions?filter[app]={A}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW') or {}).get('data',[]):
        for it in (api('GET',f"v1/reviewSubmissions/{x['id']}/items") or {}).get('data',[]):
            if api('DELETE',f"v1/reviewSubmissionItems/{it['id']}") is not None: out.append('taslaktan çıkarıldı: '+it['id'])
    bitir(); raise SystemExit(0)
v=[x for x in api('GET',f'v1/apps/{A}/appStoreVersions?filter[platform]=IOS')['data'] if x['attributes']['versionString']==SURUM]
if not v or v[0]['attributes']['appStoreState'] not in ('PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED'):
    out.append(f'{SURUM} gönderilmeye hazır değil: {[x["attributes"]["appStoreState"] for x in v]}'); bitir(); raise SystemExit(1)
V=v[0]['id']
b=api('GET',f'v1/appStoreVersions/{V}/build')
if not (b and b.get('data')): out.append('sürüme build bağlı değil'); bitir(); raise SystemExit(1)
out.append(f"sürüm {SURUM}, build {b['data']['attributes']['version']}")
acik=[x for x in (api('GET',f'v1/reviewSubmissions?filter[app]={A}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW') or {}).get('data',[])]
if acik: S=acik[0]['id']; out.append('açık başvuru kullanıldı')
else:
    r=api('POST','v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':A}}}}})
    if not r: bitir(); raise SystemExit(1)
    S=r['data']['id']
r=api('POST','v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':S}},'appStoreVersion':{'data':{'type':'appStoreVersions','id':V}}}}})
if r is None: out.append('sürüm başvuruya eklenemedi, GÖNDERİLMEDİ; başvuru taslak olarak bekliyor'); bitir(); raise SystemExit(1)
IAP_EKSIK=[]
# Uygulama içi ürün (Tam Sürüm) hazırsa sürümle birlikte incelemeye
for x in (api('GET',f'v1/apps/{A}/inAppPurchasesV2?limit=50') or {}).get('data',[]):
    if x['attributes'].get('state') in ('READY_TO_SUBMIT','DEVELOPER_ACTION_NEEDED','REJECTED'):
        r=api('POST','v1/inAppPurchaseSubmissions',{'data':{'type':'inAppPurchaseSubmissions','relationships':{'inAppPurchaseV2':{'data':{'type':'inAppPurchases','id':x['id']}}}}})
        out.append(('ürün incelemeye eklendi: ' if r is not None else 'ürün eklenemedi: ')+x['attributes']['productId'])
        if r is None: IAP_EKSIK.append(x['attributes']['productId'])
if IAP_EKSIK and os.environ.get('IAP_ZORUNLU','1')=='1':
    out.append('Tam Sürüm eklenemediği için GÖNDERİLMEDİ; başvuru taslak olarak bekliyor'); bitir(); raise SystemExit(1)
r=api('PATCH',f'v1/reviewSubmissions/{S}',{'data':{'type':'reviewSubmissions','id':S,'attributes':{'submitted':True}}})
if r: out.append('İNCELEMEYE GÖNDERİLDİ: '+str(r['data']['attributes'].get('state')))
else: out.append('GÖNDERİLEMEDİ; başvuru taslak olarak bekliyor')
bitir()
if not r: raise SystemExit(1)
