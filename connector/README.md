# Tarja Conector

Programa pequeno que fica no computador onde a impressora de etiquetas está ligada.
Ele recebe a etiqueta do site do Tarja e manda **direto para a impressora**, sem janela de impressão.

- Funciona com a impressora instalada no Windows pelo **USB** (ex.: Elgin L42 Pro Full) ou com impressora de **rede** (porta 9100).
- Só aceita pedidos deste próprio computador e dos endereços do site listados em `config.json`.
- Não precisa instalar bibliotecas: só o **Node.js**.

## Instalar (Windows)

1. Instale o **Node.js LTS**: https://nodejs.org/pt (avançar, avançar, concluir).
2. Baixe esta pasta `connector` (no GitHub: botão **Code → Download ZIP**, depois extraia).
3. Abra `config.json` e confira se o endereço do seu site está em `allowedOrigins`
   (ex.: `"https://tarja-web.vercel.app"` — troque pelo endereço que a Vercel te deu, se for outro).
4. Dê dois cliques em **`instalar.bat`**.
   Vai abrir uma página dizendo **"Funcionando"** e listando as impressoras do Windows.

Pronto: ele passa a abrir sozinho sempre que o Windows ligar.
No site do Tarja, aba **Impressora**, escolha a Elgin e toque em **Imprimir etiqueta de teste**.

## Problemas comuns

| O que aparece | O que fazer |
|---|---|
| Site diz "Tarja Conector não encontrado" | Abra http://127.0.0.1:9123 no navegador. Se não abrir, rode `instalar.bat` de novo. |
| "Site não autorizado" | Coloque o endereço exato do site em `config.json` → `allowedOrigins` (pasta `%LOCALAPPDATA%\TarjaConector`) e rode `instalar.bat` de novo. |
| A Elgin não aparece na lista | Confira se ela está instalada em Configurações → Impressoras do Windows, ligada e com o cabo USB. |
| Imprime deslocado ou em branco | Calibre a impressora (troca de rolo) e ajuste temperatura/ajuste X-Y na aba Impressora do site. |
| Chrome pergunta sobre "acessar dispositivos na rede local" | Clique em **Permitir**: é o site falando com o conector neste computador. |

O registro de impressões fica em `%LOCALAPPDATA%\TarjaConector\conector.log`.

## Remover

Dois cliques em `desinstalar.bat`.

## Para quem desenvolve

```
node tarja-conector.js
```
- `GET  /status` → versão e impressoras encontradas
- `POST /print`  → `{"target":{"type":"printer","name":"ELGIN L42PRO FULL"},"data":"^XA...^XZ"}`
  ou `{"target":{"type":"tcp","host":"192.168.0.50","port":9100},"data":"..."}`

No Windows a impressão usa a API do spooler em modo RAW (`raw-print.ps1`); no macOS/Linux, `lp -o raw`.
