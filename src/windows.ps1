param([switch]$Verify,[string]$OutputDirectory)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$sdk=Join-Path $root '.artifacts\draw-sdk\sdk'
$build=Join-Path $root '.artifacts\draw-festival'
$framework=Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319'
$web=Join-Path $sdk 'lib\net462'
$loader=Join-Path $sdk 'runtimes\win-x64\native\WebView2Loader.dll'
$compiler=Join-Path $framework 'csc.exe'
if(-not (Test-Path -LiteralPath $build)){New-Item -ItemType Directory -Path $build | Out-Null}
if(-not (Test-Path -LiteralPath $loader)){throw 'Run py -3 src\fetch_webview.py to restore WebView2 SDK 1.0.2903.40 first.'}
& node (Join-Path $PSScriptRoot 'build.cjs')
if($LASTEXITCODE -ne 0){throw 'UI build failed.'}
$api=Get-Content -LiteralPath (Join-Path $root 'draw-api.cjs') -Raw -Encoding utf8
$utf8=[System.Text.UTF8Encoding]::new($false)
foreach($name in @('prompt','scenePrompt','quickPrompt')){
 $value=[regex]::Match($api,"const $name = '([^']+)';").Groups[1].Value
 if($value.Length -lt 30){throw 'Missing API prompt.'}
 [System.IO.File]::WriteAllText((Join-Path $build $name),$value,$utf8)
}
$dest=if($OutputDirectory){$OutputDirectory}else{Join-Path $root '你画AI猜·社团节'}
if(-not $Verify -and -not (Test-Path -LiteralPath $dest)){New-Item -ItemType Directory -Path $dest | Out-Null}
$win=Join-Path $dest '你画AI猜.exe'
if($Verify){$win=Join-Path $build 'verify.exe'}
$argsList=@('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001',"/out:$win",
 "/win32manifest:$PSScriptRoot\app.manifest","/win32icon:$PSScriptRoot\app.ico",
 '/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/r:System.Net.Http.dll','/r:System.Web.Extensions.dll',
 "/r:$framework\WPF\System.Speech.dll","/r:$web\Microsoft.Web.WebView2.Core.dll","/r:$web\Microsoft.Web.WebView2.WinForms.dll",
 "/resource:$root\你画AI猜.html,UI","/resource:$build\prompt,WordPrompt","/resource:$build\scenePrompt,ScenePrompt","/resource:$build\quickPrompt,QuickPrompt",
 "/resource:$web\Microsoft.Web.WebView2.Core.dll,Microsoft.Web.WebView2.Core.dll",
 "/resource:$web\Microsoft.Web.WebView2.WinForms.dll,Microsoft.Web.WebView2.WinForms.dll",
 "/resource:$loader,WebView2Loader.dll","/resource:$sdk\LICENSE.txt,LICENSE.txt")
if($Verify){$argsList+='/define:VERIFY';$argsList+="$PSScriptRoot\Verify.cs"}
$argsList+="$PSScriptRoot\Festival.cs";$argsList+="$PSScriptRoot\Vision.cs"
& $compiler @argsList
if($LASTEXITCODE -ne 0){throw 'Windows build failed.'}
Get-Item -LiteralPath $win | Select-Object FullName,Length
