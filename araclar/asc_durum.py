# Salt okunur: App Store Connect durum raporu (build'ler, TestFlight, inceleme)
import jwt, time, json, os, urllib.request
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']
KEY=open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
def api(p):
    t=jwt.encode({'iss':ISS,'exp':int(time.time())+600,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
    try: return json.load(urllib.request.urlopen(urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,headers={'Authorization':'Bearer '+t})))
    except Exception as e: return {'hata':str(e),'data':[]}
out=[]
app=api('v1/apps?filter[bundleId]=com.anduv.kurtyolu')['data'][0]; A=app['id']
for v in api(f'v1/apps/{A}/appStoreVersions?limit=5')['data']:
    out.append(f"SÜRÜM {v['attributes']['versionString']} {v['attributes']['appStoreState']}")
for b in api(f'v1/builds?filter[app]={A}&sort=-uploadedDate&limit=5&include=buildBetaDetail,betaAppReviewSubmission')['data']:
    a=b['attributes']; bd=api(f"v1/builds/{b['id']}/buildBetaDetail").get('data',{}); rs=api(f"v1/builds/{b['id']}/betaAppReviewSubmission").get('data') or {}
    gr=[g['attributes']['name'] for g in api(f"v1/builds/{b['id']}/betaGroups").get('data',[])]
    out.append(f"BUILD {a['version']} yüklendi {a['uploadedDate'][:10]} işlem={a['processingState']} süre={a.get('expirationDate','')[:10]} iç={bd.get('attributes',{}).get('internalBuildState')} dış={bd.get('attributes',{}).get('externalBuildState')} betaİnceleme={(rs.get('attributes') or {}).get('betaReviewState')} gruplar={gr}")
open('/tmp/rapor.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
