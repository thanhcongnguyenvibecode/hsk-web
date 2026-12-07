param(
    [string]$Book = '1',
    [int]$StartPage = 1,
    [int]$EndPage = 0,
    [switch]$Force,
    [switch]$KeepImages
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Globalization, ContentType=WindowsRuntime]
$script:asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Wait-Operation($Operation, [Type]$ResultType) {
    $task = $script:asTask.MakeGenericMethod($ResultType).Invoke($null, @($Operation))
    $task.GetAwaiter().GetResult()
}
function Wait-Action($Action) {
    $method = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and !$_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1
    $task = $method.Invoke($null, @($Action))
    $task.GetAwaiter().GetResult()
}
$notes = if ($env:HSK_NOTES) { $env:HSK_NOTES } else { Split-Path -Parent $PSScriptRoot }
$root = Split-Path -Parent $notes
$output = Join-Path $notes "book$Book-ocr"
$images = Join-Path $output 'images'
New-Item -ItemType Directory -Force -Path $output, $images | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding($false)
$file = Wait-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Join-Path $root "hsk-course-$Book.pdf"))) ([Windows.Storage.StorageFile])
$pdf = Wait-Operation ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('zh-Hans-CN'))
if ($null -eq $engine) { throw 'Windows OCR language zh-Hans-CN is not available.' }
$metadata = [ordered]@{source="hsk-course-$Book.pdf";pages=$pdf.PageCount;language=$engine.RecognizerLanguage.LanguageTag;scale=2;maxImageDimension=[Windows.Media.Ocr.OcrEngine]::MaxImageDimension;pageNumbering='1-based PDF page index'}
[IO.File]::WriteAllText((Join-Path $output 'metadata.json'), ($metadata | ConvertTo-Json), $utf8)
Write-Output ($metadata | ConvertTo-Json -Compress)
if ($EndPage -eq 0 -or $EndPage -gt $pdf.PageCount) { $EndPage = $pdf.PageCount }
for ($number = $StartPage; $number -le $EndPage; $number++) {
    $stem = 'page-{0:000}' -f $number
    $textPath = Join-Path $output ($stem + '.txt')
    if ((Test-Path -LiteralPath $textPath) -and !$Force) { continue }
    $page = $null; $stream = $null; $bitmap = $null
    try {
        $page = $pdf.GetPage($number - 1)
        $stream = [Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
        $options = [Windows.Data.Pdf.PdfPageRenderOptions]::new()
        $scale = [Math]::Min(2.0, [Windows.Media.Ocr.OcrEngine]::MaxImageDimension / [Math]::Max($page.Size.Width, $page.Size.Height))
        $options.DestinationWidth = [uint32][Math]::Floor($page.Size.Width * $scale)
        $options.DestinationHeight = [uint32][Math]::Floor($page.Size.Height * $scale)
        Wait-Action ($page.RenderToStreamAsync($stream, $options))
        $decoder = Wait-Operation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $bitmap = Wait-Operation ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        $result = Wait-Operation ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
        $lines = @(); $texts = @()
        foreach ($line in $result.Lines) {
            $words = @($line.Words | ForEach-Object { [ordered]@{text=$_.Text;x=$_.BoundingRect.X;y=$_.BoundingRect.Y;width=$_.BoundingRect.Width;height=$_.BoundingRect.Height} })
            $lines += [ordered]@{text=$line.Text;words=$words}
            $texts += $line.Text
        }
        $text = $texts -join "`n"
        [IO.File]::WriteAllText($textPath, $text, $utf8)
        [IO.File]::WriteAllText((Join-Path $output ($stem + '.json')), ([ordered]@{page=$number;width=$bitmap.PixelWidth;height=$bitmap.PixelHeight;lines=$lines} | ConvertTo-Json -Depth 8), $utf8)
        if ($KeepImages) {
            $stream.Seek(0)
            $reader = [Windows.Storage.Streams.DataReader]::new($stream.GetInputStreamAt(0))
            $null = Wait-Operation ($reader.LoadAsync([uint32]$stream.Size)) ([uint32])
            $bytes = New-Object byte[] ([int]$stream.Size)
            $reader.ReadBytes($bytes)
            [IO.File]::WriteAllBytes((Join-Path $images ($stem + '.png')), $bytes)
            $reader.Dispose()
        }
        $hanziCount = [regex]::Matches($text, '[\p{IsCJKUnifiedIdeographs}]').Count
        if ($text.Trim().Length -eq 0 -or $hanziCount -lt 5) {
            [IO.File]::AppendAllText((Join-Path $output 'issues.tsv'), "$number`tSparse OCR: $hanziCount Han characters; inspect image.`n", $utf8)
        }
        Write-Output ("Page {0}/{1}: {2} chars, {3} Han" -f $number,$pdf.PageCount,$text.Length,$hanziCount)
    } catch {
        [IO.File]::WriteAllText($textPath, '', $utf8)
        [IO.File]::AppendAllText((Join-Path $output 'issues.tsv'), "$number`tERROR: $($_.Exception.Message)`n", $utf8)
        Write-Output "Page ${number}: ERROR $($_.Exception.Message)"
    } finally {
        if ($bitmap) { $bitmap.Dispose() }
        if ($stream) { $stream.Dispose() }
        if ($page) { $page.Dispose() }
    }
}
