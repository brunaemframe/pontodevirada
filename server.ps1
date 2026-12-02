param(
  [int]$Port = 5173
)

$ErrorActionPreference = 'Stop'
$RootDir = [System.IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\')
$RootPrefix = "$RootDir\"

$MimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.mjs'  = 'text/javascript; charset=utf-8'
  '.tsx'  = 'text/plain; charset=utf-8'
  '.ts'   = 'text/plain; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp'
  '.gif'  = 'image/gif'
  '.ico'  = 'image/x-icon'
}

function Send-HttpResponse {
  param(
    [System.IO.Stream]$Stream,
    [int]$StatusCode,
    [string]$StatusText,
    [string]$ContentType,
    [byte[]]$Body
  )

  $HeaderText = "HTTP/1.1 $StatusCode $StatusText`r`n" +
                "Content-Type: $ContentType`r`n" +
                "Content-Length: $($Body.Length)`r`n" +
                "Cache-Control: no-store`r`n" +
                "Connection: close`r`n`r`n"
  $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($HeaderText)
  $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
  if ($Body.Length -gt 0) {
    $Stream.Write($Body, 0, $Body.Length)
  }
  $Stream.Flush()
}

$Listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
$Listener.Start()

Write-Host "Servidor local em execucao: http://localhost:$Port/"
[Console]::Out.Flush()

try {
  while ($true) {
    $Client = $Listener.AcceptTcpClient()
    try {
      $Stream = $Client.GetStream()
      $Reader = New-Object System.IO.StreamReader($Stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $RequestLine = $Reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($RequestLine)) {
        continue
      }
      while ($true) {
        $Line = $Reader.ReadLine()
        if ($null -eq $Line -or $Line -eq '') { break }
      }

      $Parts = $RequestLine.Split(' ')
      $Method = if ($Parts.Length -ge 1) { $Parts[0].ToUpperInvariant() } else { 'GET' }
      $RawTarget = if ($Parts.Length -ge 2) { $Parts[1] } else { '/' }

      if ($Method -ne 'GET' -and $Method -ne 'HEAD') {
        $Msg = [System.Text.Encoding]::UTF8.GetBytes('Method Not Allowed')
        Send-HttpResponse -Stream $Stream -StatusCode 405 -StatusText 'Method Not Allowed' -ContentType 'text/plain; charset=utf-8' -Body $Msg
        continue
      }

      $PathOnly = $RawTarget.Split('?')[0]
      $DecodedPath = [System.Uri]::UnescapeDataString($PathOnly).TrimStart('/').Replace('/', '\')
      if ([string]::IsNullOrWhiteSpace($DecodedPath)) {
        $DecodedPath = 'index.html'
      }

      $Candidate = [System.IO.Path]::GetFullPath((Join-Path $RootDir $DecodedPath))
      if (-not $Candidate.StartsWith($RootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
        $Msg = [System.Text.Encoding]::UTF8.GetBytes('Forbidden')
        Send-HttpResponse -Stream $Stream -StatusCode 403 -StatusText 'Forbidden' -ContentType 'text/plain; charset=utf-8' -Body $Msg
        continue
      }

      if (-not (Test-Path -LiteralPath $Candidate -PathType Leaf)) {
        $Msg = [System.Text.Encoding]::UTF8.GetBytes('Not Found')
        Send-HttpResponse -Stream $Stream -StatusCode 404 -StatusText 'Not Found' -ContentType 'text/plain; charset=utf-8' -Body $Msg
        continue
      }

      $Ext = [System.IO.Path]::GetExtension($Candidate).ToLowerInvariant()
      $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }
      $FileBytes = if ($Method -eq 'HEAD') { [byte[]]@() } else { [System.IO.File]::ReadAllBytes($Candidate) }

      Send-HttpResponse -Stream $Stream -StatusCode 200 -StatusText 'OK' -ContentType $ContentType -Body $FileBytes
    }
    catch {
      # Ignore aborted client connections
    }
    finally {
      $Client.Close()
    }
  }
}
finally {
  $Listener.Stop()
}
