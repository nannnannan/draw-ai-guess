#if VERIFY
using System;
using System.IO;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;
internal sealed partial class FestivalWindow {
    const string output="verify-result.txt";
    async Task<string> Eval(string script){
        return await web.CoreWebView2.ExecuteScriptAsync(script);
    }
    async Task Until(string condition,int timeout=5500){
        int ticks=timeout/80;
        while(ticks-->0){
            if(await Eval("Boolean("+condition+")")=="true")return;
            await Task.Delay(80);
        }
        var state=await Eval(@"JSON.stringify([document.title,location.href,document.body.innerText.slice(0,800)])");
        throw new Exception("Condition failed: "+condition+" "+state);
    }
    async Task Snap(string filename){
        await Task.Delay(400);
        using(var stream=File.Create(filename))await web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
    }
    async void Verify(object sender,CoreWebView2NavigationCompletedEventArgs args) {
        if(!args.IsSuccess){File.WriteAllText("verify-fail.txt","Navigation: "+args.WebErrorStatus);Close();return;}
        try{
            var port=int.Parse(Environment.GetEnvironmentVariable("DRAW_TEST_PORT"));
            await Until("document.querySelector('#word')?.textContent.length>2 && document.querySelectorAll('#parts .part').length===2");
            File.WriteAllText(output,"Game loaded from embedded HTML.\n");
            await Snap("windows-home.png");
            await Eval(@"document.querySelector('#settings').click();
            document.querySelector('#base').value='http://127.0.0.1:"+port+@"/v1';
            document.querySelector('#base').dispatchEvent(new Event('input'));
            document.querySelector('#model').value='local-test';
            document.querySelector('#key').value='demo-only';
            document.querySelector('#freq').value='0';
            document.querySelector('#test').click();");
            await Until("document.querySelector('#testResult').innerText.includes('已收到')");
            File.AppendAllText(output,"Native test-image request OK.\n");
            await Eval(@"document.querySelector('#enable').click();
            document.querySelector('#edit').click();
            const f=(k,v)=>{document.querySelector('#field-'+k).value=v};
            f('extra','披着红披风');f('look','戴着泳镜');f('actor','食堂大妈');f('when','趁流星划过时');f('where','在月球上');f('how','偷偷地');f('action','抖勺');
            document.querySelector('#editForm').requestSubmit();");
            await Until("document.querySelector('#parts').children.length===7");
            // Check that the packaged JS event path reaches the native transport.
            await Eval(@"window.TestPen=()=>{const b=document.querySelector('#board'),r=b.getBoundingClientRect();
            b.setPointerCapture=()=>{};
            for(const [name,x,y] of [['pointerdown',105,98],['pointermove',206,87],['pointermove',162,211],['pointerup',105,98]])
                b.dispatchEvent(new PointerEvent(name,{pointerId:2,clientX:r.x+x,clientY:r.y+y,bubbles:true}));
            };TestPen();document.querySelector('#ask').click()");
            await Until("document.getElementById('count').innerText==='3 / 7'");
            File.AppendAllText(output,"Partial scene 3 of 7 OK.\n");
            await Snap("windows-live.png");
            await Eval("document.getElementById('ask').click()");
            await Until("document.getElementById('score').innerText==='1'");
            File.AppendAllText(output,"Accumulated full match OK.\n");
            await Eval("document.getElementById('souvenir').click();document.getElementById('savePhoto').click()");
            await Until("document.getElementById('saveResult').innerText.includes('已保存')");
            await Eval("document.getElementById('photoPanel').close()");
            File.AppendAllText(output,"1600 x 1000 local poster OK.\n");
            await Eval("document.getElementById('demo').click();window.testSeek=document.getElementById('seek');testSeek.value='15500';testSeek.dispatchEvent(new Event('input'))");
            await Until("document.getElementById('count').innerText==='2 / 2' && document.getElementById('strokeFlag').innerText.includes('7 / 7')");
            await Snap("windows-easy-demo.png");
            await Eval("document.getElementById('changeShow').click();testSeek.value='21500';testSeek.dispatchEvent(new Event('input'))");
            await Until("document.getElementById('count').innerText==='5 / 5'");
            await Snap("windows-sample.png");
            await Eval("document.getElementById('exitDemo').click()");
            await Until("document.getElementById('count').innerText==='7 / 7'");
            File.AppendAllText(output,"Both demos and restore OK.\n");
            await Eval("document.querySelector('#next').click();document.querySelector('#edit').click();");
            await Eval(@"for (const field of document.querySelectorAll('#slotFields input')) field.value='';
                 document.querySelector('#field-look').value='戴墨镜|墨镜';
                 document.querySelector('#field-actor').value='西瓜';
                 document.querySelector('#editForm').dispatchEvent(new Event('input'));
                 document.querySelector('#editForm').requestSubmit();");
            await Until("document.getElementById('word').textContent==='戴墨镜的西瓜'");
            await Eval("TestPen();document.querySelector('#ask').click()");
            await Until("document.querySelector('#score').innerText==='2' && document.querySelector('#count').innerText==='1 / 2'");
            await Eval("TestPen();document.querySelector('#ask').click()");
            await Until("document.querySelector('#score').innerText==='2' && document.querySelector('#count').innerText==='2 / 2'");
            File.AppendAllText(output,"Native easy API, 1 / 2 passes, 2 / 2 finishes, 1 point total per round.\nPASS\n");
        }catch(Exception ex){
            File.WriteAllText("verify-fail.txt",ex.ToString());
        }
        if(File.Exists("verify-fail.txt"))try{await Snap("windows-fail.png");}catch{}
        Close();
    }
}
#endif
