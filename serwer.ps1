# Serwer do gry bez instalowania czegokolwiek (Windows PowerShell). Uruchamia go URUCHOM.bat, gdy nie ma Pythona.
param([switch]$BezPrzegladarki)
$katalog = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\', '/')
$typy = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript'; '.json'='application/json'; '.webp'='image/webp'; '.jpg'='image/jpeg'; '.png'='image/png'; '.wav'='audio/wav' }
$serwer = $null
foreach ($port in 8000..8019) {
  $proba = New-Object Net.HttpListener
  $proba.Prefixes.Add("http://localhost:$port/")
  try { $proba.Start(); $serwer = $proba; break } catch { }
}
if (-not $serwer) { Write-Host 'Brak wolnego portu od 8000 do 8019.'; exit 1 }
$adres = "http://localhost:$port/"
Write-Host "Szosa: $adres"
Write-Host 'Zamknij to okno, zeby wylaczyc gre.'
if (-not $BezPrzegladarki) { Start-Process $adres }
while ($serwer.IsListening) {
  $k = $serwer.GetContext()
  try {
    $nazwa = [Uri]::UnescapeDataString($k.Request.Url.AbsolutePath).TrimStart('/')
    if (-not $nazwa) { $nazwa = 'index.html' }
    $plik = [IO.Path]::GetFullPath([IO.Path]::Combine($katalog, $nazwa))
    if ($plik.StartsWith($katalog + [IO.Path]::DirectorySeparatorChar) -and [IO.File]::Exists($plik)) {
      $dane = [IO.File]::ReadAllBytes($plik)
      $typ = $typy[[IO.Path]::GetExtension($plik).ToLower()]
      if (-not $typ) { $typ = 'application/octet-stream' }
      $k.Response.ContentType = $typ
      $k.Response.ContentLength64 = $dane.Length
      $k.Response.OutputStream.Write($dane, 0, $dane.Length)
    } else { $k.Response.StatusCode = 404 }
  } catch { } finally { try { $k.Response.Close() } catch { } }
}
