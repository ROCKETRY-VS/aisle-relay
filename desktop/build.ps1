[CmdletBinding()]
param([string]$OutputPath = (Join-Path $PSScriptRoot '..\dist'))

$ErrorActionPreference = 'Stop'
$sdkVersion = '1.0.4370.26'
$sdkSha256 = '1C0DACAC84B70109B3FD42F90C53A0BA942ABC3A87590D7A4E0CCD86E4A06CF4'
$cache = Join-Path $PSScriptRoot '.cache'
$sdk = Join-Path $cache $sdkVersion
$package = Join-Path $cache "webview2-$sdkVersion.zip"
$build = Join-Path $OutputPath 'Aisle Relay'
$game = Join-Path $PSScriptRoot '..\game'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'

New-Item -ItemType Directory -Force -Path $cache,$sdk,$build,(Join-Path $build 'game') | Out-Null
if (!(Test-Path -LiteralPath $package)) {
    $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$sdkVersion/microsoft.web.webview2.$sdkVersion.nupkg"
    Invoke-WebRequest -Uri $url -OutFile $package
}
if ((Get-FileHash -LiteralPath $package -Algorithm SHA256).Hash -ne $sdkSha256) {
    throw "WebView2 package checksum mismatch: $package"
}
Expand-Archive -LiteralPath $package -DestinationPath $sdk -Force

$core = Join-Path $sdk 'lib\net462\Microsoft.Web.WebView2.Core.dll'
$forms = Join-Path $sdk 'lib\net462\Microsoft.Web.WebView2.WinForms.dll'
$app = Join-Path $build 'Aisle Relay.exe'
$icon = Join-Path $PSScriptRoot 'app.ico'
& $compiler /nologo /target:winexe /platform:x64 /optimize+ "/out:$app" "/win32icon:$icon" `
    /reference:System.Windows.Forms.dll /reference:System.Drawing.dll "/reference:$core" "/reference:$forms" `
    (Join-Path $PSScriptRoot 'Program.cs')
if ($LASTEXITCODE -ne 0) { throw 'C# compilation failed.' }

Copy-Item -LiteralPath @($core,$forms,(Join-Path $sdk 'runtimes\win-x64\native\WebView2Loader.dll')) -Destination $build -Force
Copy-Item -LiteralPath (Join-Path $sdk 'LICENSE.txt') -Destination (Join-Path $build 'WebView2-LICENSE.txt') -Force
Copy-Item -LiteralPath (Join-Path $sdk 'NOTICE.txt') -Destination (Join-Path $build 'WebView2-NOTICE.txt') -Force
Copy-Item -LiteralPath (Get-ChildItem -LiteralPath $game -File).FullName -Destination (Join-Path $build 'game') -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'PLAY.txt') -Destination $build -Force

$zip = Join-Path $OutputPath 'Aisle-Relay-Windows-x64.zip'
Compress-Archive -LiteralPath $build -DestinationPath $zip -Force
Write-Output (Get-Item -LiteralPath $zip).FullName
