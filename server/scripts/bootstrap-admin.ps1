$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$username = Read-Host 'Administrator username (e.g. giit.admin)'
$displayName = Read-Host 'Administrator display name'
$email = Read-Host 'Institutional email (optional; press Enter to skip)'
$secure = Read-Host 'Create a strong password (minimum 8 characters; input is hidden)' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  if ($plain.Length -lt 8) { throw 'Password must contain at least 8 characters.' }
  $env:GIIT_BOOTSTRAP_PASSWORD = $plain
  if ([string]::IsNullOrWhiteSpace($email)) {
    npm run create-admin -- $username $displayName
  } else {
    npm run create-admin -- $username $displayName $email
  }
  if ($LASTEXITCODE -ne 0) { throw 'Administrator bootstrap failed. See the error above.' }
} finally {
  Remove-Item Env:GIIT_BOOTSTRAP_PASSWORD -ErrorAction SilentlyContinue
  if ($ptr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
  $plain = $null
  $secure.Dispose()
}
