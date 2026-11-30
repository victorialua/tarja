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

### 1. Supabase (banco + login) — já configurado

Projeto **`tarja`** (região São Paulo), com o banco de [`supabase/schema.sql`](supabase/schema.sql) e
a URL e a chave já em [`web/js/config.js`](web/js/config.js).

- Cada login pertence a uma **empresa** e só vê os modelos e etiquetas dela.
- Empresa cadastrada: **Graal Sem Limites** → login **`graal`** (e-mail interno `graal@tarja.app`).
- Recomendado no painel do Supabase:
  - **Authentication → Sign In / Providers → Email**: desligar **Allow new users to sign up**.
  - **Authentication → Attack Protection**: ligar **Leaked password protection**.

#### Novo cliente / novo login
1. **Authentication → Users → Add user**: e-mail `usuario@tarja.app`, senha, marque **Auto Confirm User**.
2. **SQL Editor**:
   ```sql
   insert into public.empresas (id, nome) values ('loja-x', 'Loja X');
   insert into public.tarja_users (email, empresa_id) values ('usuario@tarja.app', 'loja-x');
   ```
O login entra no site digitando só `usuario`.

### 2. Vercel (hospedagem)

1. Em https://vercel.com, entre com o GitHub → **Add New → Project** → importe `victorialua/tarja`.
2. **Root Directory**: `web` · **Framework Preset**: Other · sem build command.
3. **Deploy**. Você recebe um endereço como `https://tarja-web.vercel.app`.
4. Todo push na branch `main` atualiza o site sozinho.

> Se o endereço for diferente de `https://tarja-web.vercel.app`, coloque o endereço certo em
> `connector/config.json` → `allowedOrigins` antes de instalar o conector.

### 3. Computador da impressora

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

No site, botão **Senha** no topo (vale para todos que usam aquele login).

## Testar no próprio computador (sem login)

```
cd web
python -m http.server 8080
```
Abra http://localhost:8080 e entre com o login normal. Para testar sem login, deixe `supabaseUrl` vazio
em `config.js`: em `localhost` o Tarja roda em **modo local** (dados só no navegador).

## Segurança

- Só logins cadastrados em `tarja_users` veem dados, e cada empresa só vê os seus.
- Regras RLS: visitantes sem login não leem nem gravam nada (`supabase/schema.sql`).
- O conector só escuta em `127.0.0.1`, recusa sites fora de `allowedOrigins`, bloqueia DNS rebinding e
  só envia para impressoras instaladas no computador ou IPs da rede local.
- Cabeçalhos de segurança (CSP, frame-deny) em `web/vercel.json`.
