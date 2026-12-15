$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$output=Join-Path (Split-Path -Parent $PSScriptRoot) '.artifacts\draw-festival'
if(-not(Test-Path -LiteralPath $output)){New-Item -ItemType Directory -Path $output | Out-Null}
foreach($part in @(@{file='mouse-demo.js';prefix='quick';expected=4},@{file='show.js';prefix='line';expected=6})){
    $js=Get-Content -LiteralPath (Join-Path $PSScriptRoot $part.file) -Encoding UTF8 -Raw
    $replies=[regex]::Matches($js,"\[(\d+),'([^']+)'\]")
    if($replies.Count -ne $part.expected){throw 'Unexpected number of voice lines.'}
    $speaker=New-Object System.Speech.Synthesis.SpeechSynthesizer
    try{
        $speaker.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::NotSet,[System.Speech.Synthesis.VoiceAge]::NotSet,0,[System.Globalization.CultureInfo]::GetCultureInfo("zh-CN"))
        if($speaker.Voice.Culture.TwoLetterISOLanguageName -ne 'zh'){throw 'Please install a zh-CN desktop voice.'}
        $speaker.Rate=4
        $i=0
        foreach($item in $replies){
            $file=Join-Path $output ($part.prefix+'-4-'+$i+'.wav')
            $speaker.SetOutputToWaveFile($file)
            $speaker.Speak($item.Groups[2].Value)
            $speaker.SetOutputToNull()
            $i++
        }
    }finally{$speaker.Dispose()}
}
