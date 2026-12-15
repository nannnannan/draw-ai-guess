using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

// One in-process transport for the packaged game. No system port or remote page is opened.
internal sealed class Vision {
    const string Official="https://api.openai.com/v1/chat/completions";
    private static readonly HttpClient Net=new HttpClient(new HttpClientHandler {
        AllowAutoRedirect=false,UseCookies=false,AutomaticDecompression=DecompressionMethods.GZip|DecompressionMethods.Deflate
    }){Timeout=TimeSpan.FromSeconds(20),MaxResponseContentBufferSize=2097152};
    internal static string Serialize(object o) { return new JavaScriptSerializer{MaxJsonLength=2200000}.Serialize(o); }
    internal static string Error(string message) { return Serialize(new {error=message}); }
    internal static bool HasKey { get {return !String.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("OPENAI_API_KEY"));} }
    internal static string Endpoint(string address) {
        Uri u;
        if(!Uri.TryCreate(address.Trim(),UriKind.Absolute,out u) || u.UserInfo.Length!=0 || u.Query.Length!=0 || u.Fragment.Length!=0 ||
            !(u.Scheme=="https" || (u.Scheme=="http" && (u.Host=="127.0.0.1" || u.Host=="localhost" || u.Host=="[::1]"))))
            return null;
        var builder=new UriBuilder(u);
        var part=builder.Path.TrimEnd('/');
        if(part=="")part="/v1";
        if(!part.EndsWith("/chat/completions",StringComparison.Ordinal))part+="/chat/completions";
        builder.Path=part;
        return builder.Uri.AbsoluteUri;
    }
    private static string Str(Dictionary<string,object> obj,string key) {
        object value;
        return obj!=null && obj.TryGetValue(key,out value) ? (value as string ?? "") : "";
    }
    static string ReadMessage(string json) {
        try {
            var doc=new JavaScriptSerializer().DeserializeObject(json) as Dictionary<string,object>;
            var choice=((object[])doc["choices"])[0] as Dictionary<string,object>;
            var message=choice["message"] as Dictionary<string,object>;
            var content=message["content"];
            var s=content as string??"";
            var items=content as object[];
            if(items!=null)foreach(var item in items)s+=Str(item as Dictionary<string,object>,"text");
            s=Regex.Replace(s,@"<think>[\s\S]*?(?:</think>|$)","",RegexOptions.IgnoreCase);
            s=Regex.Replace(s,@"[\s\u0000-\u001f\u202a-\u202e\u2066-\u2069]+"," ").Trim();
            return s.Substring(0,Math.Min(s.Length,72));
        }catch{return "";}
    }
    static string Detail(int code) {
        switch(code){
            case 400:case 415:case 422:return "请确认模型支持图片输入，并检查模型名。";
            case 401:return "密钥无效或已过期。";
            case 402:return "接口余额不足。";
            case 403:return "密钥或模型没有访问权限。";
            case 404:return "请检查接口地址和模型名。";
            case 413:return "图片超过服务商限制。";
            case 429:return "调用过快或额度不足。";
            case 301:case 302:case 307:case 308:return "请填写重定向后的完整接口地址。";
            default:return "请检查接口服务状态。";
        }
    }
    internal static async Task<string> Guess(string input,CancellationToken ct){
        try {
            if(input.Length>1800000)return Error("画布图片太大，请简化图案。");
            var doc=new JavaScriptSerializer().DeserializeObject(input) as Dictionary<string,object>;
            if(doc==null)return Error("请求无效。");
            var address=Endpoint(Str(doc,"base"));
            if(address==null)return Error("请使用 HTTPS 接口或本机 HTTP 服务。");
            string image=Str(doc,"image"),model=Str(doc,"model").Trim(),key=Str(doc,"key").Trim();
            if(image.Length<32 || !image.StartsWith("data:image/png;base64,iVBORw0KGgo",StringComparison.Ordinal)
                || model.Length<1 || model.Length>200) return Error("请检查图片和模型名。");
            if(doc.ContainsKey("env") && true.Equals(doc["env"])){
                if(address!=Official)return Error("本机环境密钥仅能用于 OpenAI 官方地址。");
                if(!HasKey)return Error("未找到本机密钥。");
                key=Environment.GetEnvironmentVariable("OPENAI_API_KEY").Trim();
            }
            // Whitelist exactly two input parts. Only the generic game mode affects the prompt.
            var mode=Str(doc,"mode");
            var prompt=Bundle.Text(mode=="quick"?"QuickPrompt":mode=="scene"?"ScenePrompt":"WordPrompt");
            var payload=new {model=model,stream=false,messages=new[]{new {role="user",content=new object[]{
                new {type="text",text=prompt},new {type="image_url",image_url=new {url=image}}
            }}}};
            using(var request=new HttpRequestMessage(HttpMethod.Post,address)){
                if(!String.IsNullOrWhiteSpace(key))request.Headers.Authorization=new AuthenticationHeaderValue("Bearer",key);
                request.Content=new StringContent(Serialize(payload),Encoding.UTF8,"application/json");
                using(var reply=await Net.SendAsync(request,ct)){
                    if(!reply.IsSuccessStatusCode)return Error("接口 "+(int)reply.StatusCode+" · "+Detail((int)reply.StatusCode));
                    var guess=ReadMessage(await reply.Content.ReadAsStringAsync());
                    if(guess=="")return Error("没有读到答案，请检查模型和 Chat Completions 地址。");
                    return Serialize(new {guess=guess});
                }
            }
        }catch(OperationCanceledException){return Error(ct.IsCancellationRequested?"已取消请求。":"接口等待超过 20 秒。");}
         catch(HttpRequestException){return Error("连接失败，请检查服务地址、网络或证书。");}
         catch(Exception){return Error("请求格式不正确，请检查地址、密钥与模型名。");}
    }
}
