$ErrorActionPreference = 'Stop'

$repo   = if ($env:PSN_CLI_REPO)   { $env:PSN_CLI_REPO }   else { 'Nitikpsn/psn-cli' }
$ref    = if ($env:PSN_CLI_REF)    { $env:PSN_CLI_REF }    else { 'main' }
$bindir = if ($env:PSN_CLI_PREFIX) { $env:PSN_CLI_PREFIX } else { Join-Path $env:LOCALAPPDATA 'psn-cli\bin' }

function Say($msg) { Write-Host "psn-cli: $msg" }

if (-not (Get-Command bun -ErrorAction SilentlyContinue)) {
  Say 'no bun found, installing it'
  Invoke-RestMethod https://bun.sh/install.ps1 | Invoke-Expression
  $env:PATH = "$env:USERPROFILE\.bun\bin;$env:PATH"
}

$work = Join-Path ([IO.Path]::GetTempPath()) "psn-cli-$(New-Guid)"
$null = New-Item -ItemType Directory -Path $work

try {
  Say "fetching $repo@$ref"
  $zip = Join-Path $work 'src.zip'
  Invoke-WebRequest -Uri "https://github.com/$repo/archive/$ref.zip" -OutFile $zip
  Expand-Archive -LiteralPath $zip -DestinationPath $work
  $src = Get-ChildItem $work -Directory | Select-Object -First 1

  Push-Location $src.FullName
  try {
    Say 'installing dependencies'
    # all platform variants need to be present, or the bundler can't resolve
    # OpenTUI's dynamic imports for the other targets during --compile
    bun install --frozen-lockfile --cpu='*' --os='*' --libc='*'
    Say 'compiling for windows'
    $null = New-Item -ItemType Directory -Force -Path $bindir
    bun build --compile --outfile (Join-Path $bindir 'psn-cli.exe') src/index.tsx
  }
  finally {
    Pop-Location
  }
}
finally {
  Remove-Item -LiteralPath $work -Recurse -Force
}

Say "installed: $bindir\psn-cli.exe"
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($userPath -notlike "*$bindir*") {
  [Environment]::SetEnvironmentVariable('Path', "$userPath;$bindir", 'User')
  Say "added $bindir to your user PATH (open a new terminal)"
}
