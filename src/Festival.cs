using System;
using System.IO;
using System.Drawing;
using System.Collections.Generic;
using System.Globalization;
using System.Net;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Reflection;
using System.Security.Cryptography;
using System.Windows.Forms;
using System.Speech.Synthesis;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly:AssemblyTitle("你画 AI 猜 · 社团节")]
[assembly:AssemblyDescription("单机单屏 · 社团长句挑战")]
[assembly:AssemblyVersion("2.0.0.0")]

internal static class Bundle {
    private static string DataFolder(){
        var local=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"ClubSketchGuess");
        try{Directory.CreateDirectory(local);return local;}
        catch(UnauthorizedAccessException){return Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"画板运行数据");}
        catch(IOException){return Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"画板运行数据");}
    }
    internal static readonly string AppFolder=DataFolder();
    internal static readonly string Runtime=Path.Combine(AppFolder,"WebView2SDK-1.0.2903.40");
    internal static byte[] Bytes(string name) {
        using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using(var ms=new MemoryStream()){
            if(s==null)throw new FileNotFoundException(name);
            s.CopyTo(ms);return ms.ToArray();
        }
    }
    internal static string Text(string name){return Encoding.UTF8.GetString(Bytes(name)).TrimStart('\uFEFF');}
    private static void Place(string name) {
        var data=Bytes(name);var file=Path.Combine(Runtime,name);
        if(File.Exists(file)){
            using(var hash=SHA256.Create())
            using(var existing=File.OpenRead(file))
                if(Convert.ToBase64String(hash.ComputeHash(existing))==Convert.ToBase64String(hash.ComputeHash(data)))return;
        }
        File.WriteAllBytes(file,data);
    }
    static Assembly FindLibrary(object sender,ResolveEventArgs args){
        var name=new AssemblyName(args.Name).Name;
        if(name=="Microsoft.Web.WebView2.Core"||name=="Microsoft.Web.WebView2.WinForms")
            return Assembly.Load(Bytes(name+".dll"));
        return null;
    }
    [STAThread]
    public static void Main(){
        Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
        try{
            Directory.CreateDirectory(Runtime);
            foreach(var n in new[]{"WebView2Loader.dll","LICENSE.txt"})Place(n);
            AppDomain.CurrentDomain.AssemblyResolve+=FindLibrary;
            RunGame();
        }catch(Exception ex){Failure(ex);}
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void RunGame(){
        CoreWebView2Environment.SetLoaderDllFolderPath(Runtime);
        ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
        Application.Run(new FestivalWindow());
    }
    internal static void Failure(Exception ex){
#if VERIFY
        File.WriteAllText("verify-fail.txt",ex.ToString());
#else
        MessageBox.Show("请确认这台电脑已安装 Microsoft Edge WebView2 运行时，或用同目录的「启动你画AI猜.cmd」打开网页版。\n\n"+ex.GetBaseException().Message,"你画 AI 猜启动失败",MessageBoxButtons.OK,MessageBoxIcon.Warning);
#endif
    }
}
internal sealed partial class FestivalWindow:Form {
    const string Root="https://drawgame.local/";
    const string Security="Cache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\r\n";
    private readonly WebView2 web=new WebView2();
    private CoreWebView2Environment webEnv;
    private SpeechSynthesizer voice;
    private readonly Dictionary<string,CancellationTokenSource> active=new Dictionary<string,CancellationTokenSource>();
    private FormWindowState previous;
    private bool closing;
    public FestivalWindow(){
        Text="你画 AI 猜 · 社团节";StartPosition=FormStartPosition.CenterScreen;
        Size=new Size(1400,860);MinimumSize=new Size(920,635);BackColor=Color.FromArgb(251,249,239);
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        web.Dock=DockStyle.Fill;web.DefaultBackgroundColor=BackColor;Controls.Add(web);
        WindowState=FormWindowState.Maximized;
#if VERIFY
        ShowInTaskbar=false;Opacity=0;WindowState=FormWindowState.Normal;ClientSize=new Size(1366,768);
#endif
        Shown+=InitializeGame;
        FormClosing+=(sender,args)=>{
            closing=true;foreach(var c in new List<CancellationTokenSource>(active.Values))c.Cancel();
            if(voice!=null){voice.SpeakAsyncCancelAll();voice.Dispose();voice=null;}
        };
    }
    async void InitializeGame(object sender,EventArgs e){
        try{
            webEnv=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Bundle.AppFolder,"Profile"));
            await web.EnsureCoreWebView2Async(webEnv);
            var core=web.CoreWebView2;
            core.Settings.AreHostObjectsAllowed=false;
            core.Settings.IsPasswordAutosaveEnabled=false;
            core.Settings.IsGeneralAutofillEnabled=false;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.IsZoomControlEnabled=true;
            core.NewWindowRequested+=(s,ev)=>ev.Handled=true;
            core.NavigationStarting+=(s,ev)=>{if(ev.Uri!=Root)ev.Cancel=true;};
            core.PermissionRequested+=(s,ev)=>ev.State=CoreWebView2PermissionState.Deny;
            core.WebMessageReceived+=ControlMessage;
            core.ContainsFullScreenElementChanged+=(s,ev)=>{
                if(core.ContainsFullScreenElement){
                    previous=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;WindowState=FormWindowState.Maximized;
                }else{
                    WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.Sizable;WindowState=previous;
                }
            };
            core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested+=HandleRequest;
#if VERIFY
            core.NavigationCompleted+=Verify;
#endif
            core.Navigate(Root);
        }catch(Exception ex){Bundle.Failure(ex);Close();}
    }
    private void ControlMessage(object sender,CoreWebView2WebMessageReceivedEventArgs args){
        if(args.Source!=Root||closing)return;
        string s;
        try{s=args.TryGetWebMessageAsString();}catch{return;}
        if(String.IsNullOrEmpty(s))return;
        const string png="poster:data:image/png;base64,";
        if(s.StartsWith(png,StringComparison.Ordinal)&&s.Length<10000000){
            var encoded=s.Substring(png.Length);
            // A native chooser must run after the WebView callback returns.
            BeginInvoke((Action)(()=>SavePoster(encoded)));
            return;
        }
        if(s.Length>128)return;
        if(s.StartsWith("cancel:",StringComparison.Ordinal)){
            CancellationTokenSource item;if(active.TryGetValue(s.Substring(7),out item))item.Cancel();
        }
        if(!s.StartsWith("say:",StringComparison.Ordinal))return;
        try{
            if(voice!=null)voice.SpeakAsyncCancelAll();
            if(s.Length<=4)return;
            if(voice==null){
                voice=new SpeechSynthesizer();
                voice.SelectVoiceByHints(VoiceGender.NotSet,VoiceAge.NotSet,0,CultureInfo.GetCultureInfo("zh-CN"));
                voice.Rate=4;voice.Volume=84;
            }
            if(voice.Voice.Culture.TwoLetterISOLanguageName!="zh")throw new InvalidOperationException();
            voice.SpeakAsync(s.Substring(4));
        }catch{web.CoreWebView2.PostWebMessageAsString("voice-unavailable");}
    }
    private void SavePoster(string data){
        if(closing)return;
        try{
            using(var source=new MemoryStream(Convert.FromBase64String(data)))
            using(var image=Image.FromStream(source)){
                if(image.Width!=1600||image.Height!=1000)throw new InvalidDataException();
                string file;
#if VERIFY
                file=Path.GetFullPath("verify-poster.png");
#else
                using(var dialog=new SaveFileDialog()){
                    dialog.Title="保存本局纪念图";
                    dialog.RestoreDirectory=true;dialog.AddExtension=true;dialog.OverwritePrompt=true;
                    dialog.DefaultExt="png";dialog.Filter="PNG 图片|*.png";
                    dialog.FileName="你画AI猜-社团节-"+DateTime.Now.ToString("yyyyMMdd-HHmmss")+".png";
                    if(dialog.ShowDialog(this)!=DialogResult.OK)return;
                    file=dialog.FileName;
                    if(!String.Equals(Path.GetExtension(file),".png",StringComparison.OrdinalIgnoreCase))
                        throw new InvalidDataException();
                }
#endif
                image.Save(file,System.Drawing.Imaging.ImageFormat.Png);
                web.CoreWebView2.PostWebMessageAsString("poster-saved");
            }
        }catch{if(!closing)web.CoreWebView2.PostWebMessageAsString("poster-failed");}
    }
    CoreWebView2WebResourceResponse Response(string data,string mime,int status=200){
        return webEnv.CreateWebResourceResponse(new MemoryStream(Encoding.UTF8.GetBytes(data)),status,
            status==200?"OK":"Unavailable","Content-Type: "+mime+"; charset=utf-8\r\n"+Security);
    }
    async void HandleRequest(object sender,CoreWebView2WebResourceRequestedEventArgs args){
        var req=args.Request;
        if(req.Uri==Root&&req.Method=="GET"){
            args.Response=Response(Bundle.Text("UI"),"text/html");return;
        }
        if(req.Uri==Root+"api/status"&&req.Method=="GET"){
            args.Response=Response(Vision.Serialize(new {env=Vision.HasKey,scenes=true,game="draw-guess"}),"application/json");return;
        }
        if(req.Uri!=Root+"api/guess"||req.Method!="POST"||req.Content==null||!req.Headers.Contains("X-Draw-ID")||
           !req.Headers.Contains("Content-Type")||req.Headers.GetHeader("Content-Type")!="application/json"){
            args.Response=Response("","text/plain",404);return;
        }
        var id=req.Headers.GetHeader("X-Draw-ID");Guid guid;
        if(!Guid.TryParse(id,out guid)||active.ContainsKey(id)){
            args.Response=Response(Vision.Error("请稍后重试。"),"application/json",400);return;
        }
        using(var deferral=args.GetDeferral())
        using(var cancel=new CancellationTokenSource()){
            active.Add(id,cancel);
            try{
                string raw;
                using(var stream=new StreamReader(req.Content,Encoding.UTF8))raw=stream.ReadToEnd();
                var result=await Vision.Guess(raw,cancel.Token);
                if(!closing)args.Response=Response(result,"application/json");
            }catch{
                if(!closing)args.Response=Response(Vision.Error("接口请求未完成，请重试。"),"application/json",500);
            }finally{active.Remove(id);}
        }
    }
}
