# Run this script once to extract all video frames from Header.mp4
# Requires FFmpeg to be installed and available in PATH

$inputVideo = "$PSScriptRoot\Header.mp4"
$outputDir  = "$PSScriptRoot\frames"

if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
}

Write-Host "Extracting frames from Header.mp4 to frames/..." -ForegroundColor Cyan
Write-Host "This will take 1-2 minutes. Do not close this window." -ForegroundColor Yellow

ffmpeg -i $inputVideo -vf scale=960:960 -q:v 4 "$outputDir\frame_%04d.jpg"

$count = (Get-ChildItem "$outputDir\*.jpg").Count
Write-Host ""
Write-Host "Done! $count frames extracted to frames/" -ForegroundColor Green
Write-Host "You can now open index.html in your browser." -ForegroundColor Green
