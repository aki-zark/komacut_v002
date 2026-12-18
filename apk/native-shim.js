/* APK(Capacitor)内でだけ有効になる補助。通常のブラウザでは何もしない。
   WebView では <a download> の保存が動かないため、書き出しは「共有シート」経由にする。 */
(function(){
  if(!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()))return;
  window.save=async function(blob,name){
    try{
      const b64=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=()=>rej(r.error);r.readAsDataURL(blob)});
      const {Filesystem,Share}=Capacitor.Plugins;
      const w=await Filesystem.writeFile({path:name,data:b64,directory:'CACHE'});
      await Share.share({title:name,url:w.uri});
    }catch(e){
      if(e&&/cancel/i.test(String(e.message||e)))return;
      alert('保存に失敗しました: '+(e&&e.message||e));
    }
  };
})();
