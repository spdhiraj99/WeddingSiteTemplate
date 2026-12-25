async(host)=>{
 const c=await host.context().browser().newContext({javaScriptEnabled:false}),p=await c.newPage();
 const check=(v,m)=>{if(!v)throw Error(m)};
 try{
  await p.goto('http://127.0.0.1:8080/');
  const meta=await p.locator('head meta').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>[n.getAttribute('property')||n.name,n.content])));
  for(const key of ['og:title','og:type','og:url','og:description','og:image','og:image:alt','og:image:type','og:image:width','og:image:height','twitter:card','twitter:image','twitter:image:alt'])check(meta[key],`Missing ${key}`);
  const canonical=await p.locator('link[rel=canonical]').getAttribute('href');
  check(canonical===meta['og:url']&&canonical==='https://example.org/','Canonical mismatch');
  check(meta['og:image']===meta['og:image:secure_url']&&meta['og:image']===meta['twitter:image'],'Image URLs differ');
  check(new URL(meta['og:image']).origin===new URL(canonical).origin,'Image origin mismatch');
  check(meta['twitter:card']==='summary_large_image','Wrong card type');
  const path=new URL(meta['og:image']).pathname;
  const response=await c.request.get('http://127.0.0.1:8080'+path);
  check(response.status()===200&&response.headers()['content-type'].startsWith('image/jpeg'),'Image unavailable or wrong MIME type');
  const body=await response.body();check(body.length<300000,'Preview too large');check(body[0]===255&&body[1]===216,'Not a JPEG');
  await p.goto('http://127.0.0.1:8080'+path);
  const size=await p.locator('img').evaluate(i=>({width:i.naturalWidth,height:i.naturalHeight}));
  check(size.width===1200&&size.height===630,'Incorrect image dimensions');
  check(String(size.width)===meta['og:image:width']&&String(size.height)===meta['og:image:height'],'Metadata dimensions mismatch');
  return {passed:true,bytes:body.length,...size,checks:'metadata without JavaScript, HTTPS canonical/image URLs, JPEG delivery, size and decoded dimensions'};
 }finally{await c.close()}
}
