# Prepare a Vercel deploy package by copying necessary files to ./vercel-deploy
# Excludes: .git, node_modules, .env*, .vscode, dist, STORAGE, .github

$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$src = Resolve-Path $root
$dest = Join-Path $root "vercel-deploy"

if (Test-Path $dest) {
  Write-Host "Cleaning existing vercel-deploy folder..."
  Remove-Item -Recurse -Force $dest
}

New-Item -ItemType Directory -Path $dest | Out-Null

# List of patterns to exclude
$exclude = @('.git','node_modules','.env','.env.local','dist','.vscode','.github','storage','.secrets')

# Helper to copy files preserving structure
Get-ChildItem -Path $src -Force | Where-Object {
  # Skip this scripts folder and the destination
  $_.FullName -notmatch '\\scripts$' -and $_.Name -ne 'vercel-deploy'
} | ForEach-Object {
  $name = $_.Name
  if ($exclude -contains $name) {
    Write-Host "Skipping $name"
    return
  }

  $target = Join-Path $dest $name

  if ($_.PSIsContainer) {
    robocopy $_.FullName $target /MIR /COPY:DAT /XD $exclude | Out-Null
  } else {
    Copy-Item $_.FullName $target -Force
  }
}

# Ensure .gitignore exists in deploy folder
$gitignore = @(
  "node_modules/",
  ".env",
  ".env.local",
  ".env.*",
  "dist/",
  ".vscode/",
  ".github/",
  "storage/",
  "README.md"
)
$gitignore | Out-File -FilePath (Join-Path $dest '.gitignore') -Encoding UTF8

Write-Host "vercel-deploy folder prepared at: $dest"
Write-Host "Review the folder before creating a GitHub repo and pushing."