$ErrorActionPreference = 'Continue'
$out = 'D:\Projects\site-for-business-1\research\assets\photos'
New-Item -ItemType Directory -Force -Path $out | Out-Null

$photos = @(
  @{n='01-hero'; u='https://avatars.mds.yandex.net/get-altay/16340554/2a0000019c6b7128342b16a6b66a22956d1d/XXL'},
  @{n='02'; u='https://avatars.mds.yandex.net/get-altay/17681761/2a0000019c6b7b8e11b40473a763cd3b5bb8/XXL'},
  @{n='03'; u='https://avatars.mds.yandex.net/get-altay/19707167/2a0000019c6b712018de7ec01399c7e60806/XXL'},
  @{n='04'; u='https://avatars.mds.yandex.net/get-altay/19534558/2a0000019c6b71212078f22f96fb601f3c9e/XXL'},
  @{n='05'; u='https://avatars.mds.yandex.net/get-altay/16874425/2a0000019c6b7126926a5e25dc5f768ee6e9/XXL'},
  @{n='06'; u='https://avatars.mds.yandex.net/get-altay/18152412/2a0000019c6b7125ac2234f00b9aa88ec9de/XXL'},
  @{n='07'; u='https://avatars.mds.yandex.net/get-altay/18112381/2a0000019c6b7117246ed7f69ba9aadf7ba7/XXL'},
  @{n='08'; u='https://avatars.mds.yandex.net/get-altay/18708590/2a0000019c6b71259c4198ffea49670af3a1/XXL'},
  @{n='09'; u='https://avatars.mds.yandex.net/get-altay/1024093/2a00000186746f4b7ec35f71655f7d548118/XXL'},
  @{n='10'; u='https://avatars.mds.yandex.net/get-altay/14306639/2a00000192f0bdb5be71ef213fecbfcceb06/XXL'},
  @{n='11'; u='https://avatars.mds.yandex.net/get-altay/20412588/2a0000019f105629b1da55fd07682e7f5bde/XXL'},
  @{n='12'; u='https://avatars.mds.yandex.net/get-altay/20427853/2a0000019f105628f0d1c4bd5c5ba4bcf7f8/XXL'},
  @{n='13'; u='https://avatars.mds.yandex.net/get-altay/20478540/2a0000019f10562a19a6fcedeeb0c0ded7a0/XXL'},
  @{n='14'; u='https://avatars.mds.yandex.net/get-altay/18190072/2a0000019f3677d43c4656e08ca4eef149c8/XXL'},
  @{n='15'; u='https://avatars.mds.yandex.net/get-altay/19871159/2a0000019f3677cb712c8cf44b81ad4b641b/XXL'},
  @{n='16'; u='https://avatars.mds.yandex.net/get-altay/19871159/2a0000019f3677d282c6a744a9c669f7a5a3/XXL'}
)

foreach ($p in $photos) {
  $file = Join-Path $out ($p.n + '.jpg')
  try {
    Invoke-WebRequest -Uri $p.u -OutFile $file -TimeoutSec 45
    $len = (Get-Item $file).Length
    Write-Output ("OK   {0}  {1} bytes" -f $p.n, $len)
  } catch {
    Write-Output ("FAIL {0}  {1}" -f $p.n, $_.Exception.Message)
  }
}

# Video thumbnails (vertical) - a few
$thumbs = @(
  @{n='video-01'; u='https://avatars.mds.yandex.net/get-vh/15065920/2a0000019c0ef30b43a6d4739ca130b7287d/orig'},
  @{n='video-02'; u='https://avatars.mds.yandex.net/get-vh/17418840/2a0000019b7a9aa3e37906240c8ab9e67fd0/orig'},
  @{n='video-03'; u='https://avatars.mds.yandex.net/get-vh/19400869/2a000001a0689aa4ab1bd6f399bd04b899de/orig'},
  @{n='video-04'; u='https://avatars.mds.yandex.net/get-vh/20301495/2a0000019ffaf5017cd007a14fa1668387da/orig'}
)
foreach ($p in $thumbs) {
  $file = Join-Path $out ($p.n + '.jpg')
  try {
    Invoke-WebRequest -Uri $p.u -OutFile $file -TimeoutSec 45
    Write-Output ("OK   {0}  {1} bytes" -f $p.n, (Get-Item $file).Length)
  } catch {
    Write-Output ("FAIL {0}  {1}" -f $p.n, $_.Exception.Message)
  }
}

# Panorama preview
try {
  Invoke-WebRequest -Uri 'https://static-pano.maps.yandex.ru/v1/?panoid=1376822257_605063783_23_1751713229&size=1000%2C480&azimuth=103.4&tilt=10&api_key=maps&signature=e9WKBRDt6Yt_IdXZIkxeamLh0xxU9NFsSFkIknTXTz0=' -OutFile 'D:\Projects\site-for-business-1\research\assets\panorama.jpg' -TimeoutSec 45
  Write-Output ("OK   panorama  {0} bytes" -f (Get-Item 'D:\Projects\site-for-business-1\research\assets\panorama.jpg').Length)
} catch {
  Write-Output ("FAIL panorama  {0}" -f $_.Exception.Message)
}
