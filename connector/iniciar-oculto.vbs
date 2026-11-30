' Inicia o Tarja Conector sem abrir janela.
Set sh = CreateObject("WScript.Shell")
pasta = sh.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\TarjaConector"
sh.CurrentDirectory = pasta
sh.Run "cmd /c node """ & pasta & "\tarja-conector.js"" 2>> """ & pasta & "\erros.log""", 0, False
