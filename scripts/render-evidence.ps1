param([string]$In,[string]$Out,[string]$Title)
Add-Type -AssemblyName System.Drawing
$lines = Get-Content $In -Encoding UTF8 | Where-Object { $_ -notmatch '^(diff --git|index |warning:)' }
$font = New-Object System.Drawing.Font('Consolas',13)
$g0=[System.Drawing.Graphics]::FromImage((New-Object System.Drawing.Bitmap 10,10))
$fmt=[System.Drawing.StringFormat]::GenericTypographic
$maxw=0; foreach($l in $lines){ $w=$g0.MeasureString($l,$font,6000,$fmt).Width; if($w -gt $maxw){$maxw=$w}}
$lh=22; $W=[int]$maxw+40; $H=$lh*($lines.Count+3)+20
$bmp=New-Object System.Drawing.Bitmap $W,$H; $g=[System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(30,30,30)); $g.TextRenderingHint='AntiAlias'
$y=10; $g.DrawString($Title,$font,[System.Drawing.Brushes]::Gold,15,$y); $y+=$lh*2
foreach($l in $lines){
  $b=[System.Drawing.Brushes]::Gainsboro
  if($l -match '^KHÔNG ĐẠT|^-' -and $l -notmatch '^---'){$b=[System.Drawing.Brushes]::LightCoral}
  elseif($l -match '^ĐẠT|^\+' -and $l -notmatch '^\+\+\+'){$b=[System.Drawing.Brushes]::LightGreen}
  elseif($l -match '^@@|^Tổng'){$b=[System.Drawing.Brushes]::DeepSkyBlue}
  $g.DrawString($l,$font,$b,15,$y,$fmt); $y+=$lh }
$bmp.Save($Out,[System.Drawing.Imaging.ImageFormat]::Png)
