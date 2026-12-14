# Windows x64 developer entry point. Example: .\scripts\raintabby.ps1 -Tasks Build,Test,Package
[CmdletBinding()]
param(
    [ValidateSet('Install','Build','Test','Run','Package','Verify')]
    [string[]]$Tasks = @('Build'),
    [string]$Tools = (Join-Path (Split-Path $PSScriptRoot -Parent) '..\RainTabby-tools')
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$oldPath = $env:Path
$oldArch = $env:ARCH
$oldProps = $env:ForceImportBeforeCppTargets
$oldCache = $env:YARN_CACHE_FOLDER
$oldBuilderCache = $env:ELECTRON_BUILDER_CACHE

function Invoke-RainTool {
    param([string]$Program, [string[]]$Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program $Arguments failed ($LASTEXITCODE)" }
}

function Initialize-RainWindows {
    $locator = Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Microsoft Visual Studio\Installer\vswhere.exe'
    $msbuild = & $locator -latest -products '*' -requires Microsoft.Component.MSBuild -find 'MSBuild\**\Bin\MSBuild.exe' | Select-Object -First 1
    if (!$msbuild) { throw 'Install Visual Studio with Desktop development with C++.' }
    $toolset = if ((Get-Item $msbuild).VersionInfo.FileMajorPart -ge 18) { 'v145' } else { 'v143' }
    Invoke-RainTool $msbuild @('tabby-uac\UAC.sln','/p:Configuration=Release','/p:Platform=x64',"/p:PlatformToolset=$toolset",'/p:WindowsTargetPlatformVersion=10.0','/verbosity:minimal')
    Copy-Item 'tabby-uac\x64\Release\UAC.exe' 'extras\UAC.exe' -Force
    $runtime = 'build\vc_redist.exe'
    if (!(Test-Path $runtime)) {
        Invoke-WebRequest 'https://aka.ms/vs/17/release/vc_redist.x64.exe' -OutFile $runtime
    }
    $signature = Get-AuthenticodeSignature $runtime
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'O=Microsoft Corporation,') {
        throw 'Microsoft Visual C++ redistributable signature verification failed.'
    }
}

function Test-RainPackages {
    $manifest = Get-Content 'dist\latest.yml' -Raw
    $sha = [Security.Cryptography.SHA512]::Create()
    $stream = [IO.File]::OpenRead((Resolve-Path $setup))
    try { $digest = [Convert]::ToBase64String($sha.ComputeHash($stream)) }
    finally { $stream.Dispose(); $sha.Dispose() }
    if (!$manifest.Contains($digest)) { throw 'Installer digest differs from latest.yml' }
    $archive = [IO.Compression.ZipFile]::OpenRead((Resolve-Path $zip))
    try {
        foreach ($entry in 'RainTabby.exe','data/','resources/app.asar','resources/LICENSE-Tabby.txt','resources/builtin-plugins/tabby-ssh/dist/index.js') {
            if (!$archive.GetEntry($entry)) { throw "Missing in ZIP: $entry" }
        }
    } finally { $archive.Dispose() }
    Get-FileHash $setup,$zip -Algorithm SHA256 | ForEach-Object {
        "$($_.Hash)  $(Split-Path $_.Path -Leaf)"
    } | Set-Content dist\SHA256SUMS.txt -Encoding ascii
    Get-Content dist\SHA256SUMS.txt
}

Push-Location $root
try {
    if (Test-Path "$Tools\node_modules\node-win-x64\bin\node.exe") {
        $Tools = (Resolve-Path $Tools).Path
        $env:Path = "$Tools\node_modules\node-win-x64\bin;$Tools\node_modules\.bin;$env:Path"
        $env:YARN_CACHE_FOLDER = "$Tools\cache"
        $env:ELECTRON_BUILDER_CACHE = "$Tools\builder-cache"
        if (Test-Path "$Tools\vc.props") { $env:ForceImportBeforeCppTargets = "$Tools\vc.props" }
    }
    $env:ARCH = 'x64'
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    Add-Type -AssemblyName System.IO.Compression
    $version = (Get-Content app\package.json -Raw | ConvertFrom-Json).version
    $setup = "dist\RainTabby-Setup-$version-x64.exe"
    $zip = "dist\RainTabby-Portable-$version-x64.zip"
    foreach ($task in $Tasks) {
        switch ($task) {
            'Install' { Invoke-RainTool yarn.cmd @('install','--frozen-lockfile','--network-timeout','120000') }
            'Build' { Invoke-RainTool yarn.cmd @('build') }
            'Test' {
                foreach ($suite in 'test:ssh-term','test:unit','lint') { Invoke-RainTool yarn.cmd @($suite) }
            }
            'Run' { Invoke-RainTool yarn.cmd @('start') }
            'Package' {
                Initialize-RainWindows
                Invoke-RainTool node @('scripts/prepackage-plugins.mjs')
                Invoke-RainTool node @('scripts/build-windows.mjs')
                # The ZIP alone needs an adjacent data directory for portable mode.
                $archive = [IO.Compression.ZipFile]::Open((Resolve-Path $zip), [IO.Compression.ZipArchiveMode]::Update)
                try {
                    if (!$archive.GetEntry('data/')) { $null = $archive.CreateEntry('data/') }
                } finally { $archive.Dispose() }
                Test-RainPackages
            }
            'Verify' { Test-RainPackages }
        }
    }
} finally {
    Pop-Location
    $env:Path = $oldPath
    $env:ARCH = $oldArch
    $env:ForceImportBeforeCppTargets = $oldProps
    $env:YARN_CACHE_FOLDER = $oldCache
    $env:ELECTRON_BUILDER_CACHE = $oldBuilderCache
}
