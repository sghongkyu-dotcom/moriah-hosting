cd /d "%~dp0..\.."
call "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat"
if not exist .preview mkdir .preview
cd public
cl /std:c++17 /O2 /EHsc ..\tools\lighting331\bake331.cpp /Fo..\.preview\bake331.obj /Fe..\.preview\bake331.exe && ..\.preview\bake331.exe < ..\tools\lighting331\geometry331.txt
