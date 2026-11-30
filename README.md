# Tarja — etiquetas de gôndola, ofertas e produtos

Sistema web para criar e imprimir etiquetas de preço na **Elgin L42 Pro Full** (ou qualquer impressora ZPL).

- 9 modelos prontos (oferta na Nª unidade, de/por, leve X pague Y, atacado, clube, % off, preço por quantidade, gôndola, produto) e editor visual para criar os seus.
- Etiqueta 105 × 30 mm já dimensionada para 203 dpi; qualquer parte pode ser escondida.
- **Login único da empresa**: modelos e etiquetas salvas ficam na nuvem (Supabase), iguais em todos os computadores.
- **Impressão direta** pelo USB com o **Tarja Conector**, sem janela de impressão. PDF e ZPL continuam disponíveis como plano B.
- Lote por planilha (CSV) e reimpressão de etiquetas salvas.

```
web/         site (HTML/CSS/JS puro, sem build) — publicado na Vercel
connector/   Tarja Conector — roda no computador da impressora
supabase/    schema.sql — tabelas e regras de segurança do banco
```

---

## Colocar no ar (uma vez só)

### 1. Supabase (banco + login)

1. Crie uma conta em https://supabase.com e um **New project** (região São Paulo). Guarde a senha do banco.
2. **SQL Editor → New query**: cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
3. **Authentication → Sign In / Providers → Email**: deixe ligado, e **desligue "Allow new users to sign up"**
   (assim ninguém cria conta sozinho).
4. **Authentication → Users → Add user → Create new user**:
   - e-mail: `loja@tarja.app` (o login vai ser só **`loja`**)
   - senha: a senha da empresa
   - marque **Auto Confirm User**
5. **Project Settings → API**: copie **Project URL** e a chave **anon public**.

### 2. Configurar o site

Edite [`web/js/config.js`](web/js/config.js):

```js
supabaseUrl: 'https://SEU-PROJETO.supabase.co',
supabaseAnonKey: 'eyJhbGciOi...',   // anon public
userDomain: 'tarja.app',            // "loja" vira loja@tarja.app
```

Faça commit e push. (A chave *anon* pode ficar pública: sem login o banco não mostra nada.)

### 3. Vercel (hospedagem)

1. Em https://vercel.com, entre com o GitHub → **Add New → Project** → importe `victorialua/tarja`.
2. **Root Directory**: `web` · **Framework Preset**: Other · sem build command.
3. **Deploy**. Você recebe um endereço como `https://tarja.vercel.app`.
4. Todo push na branch `main` atualiza o site sozinho.

> Se o endereço for diferente de `https://tarja.vercel.app`, coloque o endereço certo em
> `connector/config.json` → `allowedOrigins` antes de instalar o conector.

### 4. Computador da impressora

Siga [`connector/README.md`](connector/README.md): instalar Node.js LTS e dar dois cliques em `instalar.bat`.
Depois, no site: aba **Impressora** → escolha a Elgin → **Imprimir etiqueta de teste**.

No driver da Elgin, deixe o tipo de mídia como **etiqueta com gap** e calibre a impressora ao trocar o rolo.

---

## Uso no dia a dia

1. Entre com **usuário** e **senha** da empresa.
2. Escolha o **modelo** na coluna da esquerda.
3. Preencha a aba **Dados** (campo vazio = a linha some; desmarque partes em "Mostrar na etiqueta").
4. Ajuste **Cópias** e toque em **Imprimir**. A etiqueta vai direto para a Elgin e fica guardada em **Salvas**.
5. Para reimprimir: aba **Salvas** → buscar → **Abrir**, ou marque várias e **Imprimir marcadas**.

## Trocar a senha

Supabase → **Authentication → Users** → no usuário `loja@tarja.app` → **Reset password** / editar senha.
Quem estiver logado continua até sair ou a sessão expirar.

## Testar no próprio computador (sem login)

```
cd web
python -m http.server 8080
```
Abra http://localhost:8080 — sem `config.js` preenchido, o Tarja roda em **modo local**
(dados no navegador). Em qualquer outro endereço ele exige a configuração do Supabase.

## Segurança

- Sem cadastro aberto: só o usuário criado no Supabase entra.
- Regras RLS: visitantes sem login não leem nem gravam nada (`supabase/schema.sql`).
- O conector só escuta em `127.0.0.1`, recusa sites fora de `allowedOrigins`, bloqueia DNS rebinding e
  só envia para impressoras instaladas no computador ou IPs da rede local.
- Cabeçalhos de segurança (CSP, frame-deny) em `web/vercel.json`.
