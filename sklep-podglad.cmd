@echo off
rem Podglad sklepu na komputerze. Zamowienia nigdzie nie ida, platnosc jest udawana.
rem Uzycie: sklep-podglad.cmd        (start)
rem         sklep-podglad.cmd nowy   (zbuduj od nowa po zmianach w kodzie)
cd /d "%~dp0"
netstat -ano | findstr /r /c:":3111 .*LISTENING" >nul
if not errorlevel 1 (
  echo Podglad juz dziala: http://localhost:3111/sklep
  echo Zeby zbudowac go od nowa, najpierw zamknij okno, w ktorym dziala.
  pause
  exit /b 0
)
set SHOP_DEMO=1
set NEXT_PUBLIC_SHOP_LAUNCHED=1
if /i "%~1"=="nowy" if exist ".next\PODGLAD_SKLEPU" del ".next\PODGLAD_SKLEPU"
if not exist ".next\PODGLAD_SKLEPU" (
  echo Buduje podglad, to potrwa 1 do 2 minut...
  call npx next build
  if errorlevel 1 (
    echo Budowa nie wyszla. Komunikat jest wyzej.
    pause
    exit /b 1
  )
  echo podglad> ".next\PODGLAD_SKLEPU"
)
echo.
echo Sklep: http://localhost:3111/sklep
echo Zamkniecie tego okna konczy podglad.
echo.
node node_modules\next\dist\bin\next start -p 3111
pause
