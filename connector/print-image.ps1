# Tarja Conector - imprime etiquetas (PNG) pelo driver do Windows, no tamanho exato do papel.
param([Parameter(Mandatory = $true)][string]$Manifest)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$m = Get-Content -Raw -Encoding UTF8 $Manifest | ConvertFrom-Json

function Get-Hundredths([double]$mm) { return ($mm / 25.4 * 100) }

$script:queue = New-Object System.Collections.ArrayList
foreach ($p in $m.pages) { for ($k = 0; $k -lt [int]$p.copies; $k++) { [void]$script:queue.Add($p) } }
if ($script:queue.Count -eq 0) { throw "Nada para imprimir" }
$script:i = 0
$script:imgs = @{}

$doc = New-Object System.Drawing.Printing.PrintDocument
$doc.PrinterSettings.PrinterName = $m.printer
if (-not $doc.PrinterSettings.IsValid) { throw ("Impressora nao encontrada: " + $m.printer) }
$doc.DocumentName = $m.doc
$doc.PrintController = New-Object System.Drawing.Printing.StandardPrintController
$first = $script:queue[0]
$doc.DefaultPageSettings.PaperSize = New-Object System.Drawing.Printing.PaperSize('Tarja', [int][math]::Round((Get-Hundredths $first.widthMm)), [int][math]::Round((Get-Hundredths $first.heightMm)))
$doc.DefaultPageSettings.Margins = New-Object System.Drawing.Printing.Margins(0, 0, 0, 0)
$doc.DefaultPageSettings.Landscape = $false

$doc.add_QueryPageSettings({
  param($src, $e)
  $p = $script:queue[$script:i]
  $e.PageSettings.PaperSize = New-Object System.Drawing.Printing.PaperSize('Tarja', [int][math]::Round((Get-Hundredths $p.widthMm)), [int][math]::Round((Get-Hundredths $p.heightMm)))
  $e.PageSettings.Margins = New-Object System.Drawing.Printing.Margins(0, 0, 0, 0)
  $e.PageSettings.Landscape = $false
})

$doc.add_PrintPage({
  param($src, $e)
  $p = $script:queue[$script:i]
  if (-not $script:imgs.ContainsKey($p.file)) { $script:imgs[$p.file] = [System.Drawing.Image]::FromFile($p.file) }
  $img = $script:imgs[$p.file]
  $g = $e.Graphics
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
  $rect = New-Object System.Drawing.RectangleF((-1 * $e.PageSettings.HardMarginX), (-1 * $e.PageSettings.HardMarginY), [single](Get-Hundredths $p.widthMm), [single](Get-Hundredths $p.heightMm))
  $g.DrawImage($img, $rect)
  $script:i++
  $e.HasMorePages = ($script:i -lt $script:queue.Count)
})

try { $doc.Print() }
finally {
  foreach ($k in @($script:imgs.Keys)) { $script:imgs[$k].Dispose() }
  $doc.Dispose()
}
Write-Output ("OK " + $script:queue.Count)
