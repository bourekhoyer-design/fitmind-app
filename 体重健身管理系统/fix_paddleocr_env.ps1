$ErrorActionPreference = "Stop"

Write-Host "== PaddleOCR environment repair ==" -ForegroundColor Cyan

$condaPython = "C:\ProgramData\Anaconda3\python.exe"
$condaExe = "C:\ProgramData\Anaconda3\Scripts\conda.exe"

if (!(Test-Path $condaPython)) {
  throw "Cannot find Anaconda Python at $condaPython"
}

if (!(Test-Path $condaExe)) {
  throw "Cannot find conda.exe at $condaExe"
}

Write-Host "1/4 Checking SSL through conda run..." -ForegroundColor Cyan
& $condaExe run -n base python -c "import ssl; print(ssl.OPENSSL_VERSION)"

Write-Host "2/4 Repairing numpy and scikit-image..." -ForegroundColor Cyan
& $condaExe run -n base python -m pip install `
  -i https://pypi.tuna.tsinghua.edu.cn/simple `
  --trusted-host pypi.tuna.tsinghua.edu.cn `
  "numpy<2" "scikit-image==0.21.0" --force-reinstall

Write-Host "3/4 Verifying core imports..." -ForegroundColor Cyan
& $condaExe run -n base python -c "import numpy; import skimage; print('numpy', numpy.__version__); print('skimage', skimage.__version__)"

Write-Host "4/4 Verifying PaddleOCR imports..." -ForegroundColor Cyan
& $condaExe run -n base python -c "import paddle; import paddleocr; import rapidfuzz; print('PaddleOCR installation OK')"

Write-Host ""
Write-Host "Repair complete. You can now rerun your PaddleOCR script." -ForegroundColor Green
