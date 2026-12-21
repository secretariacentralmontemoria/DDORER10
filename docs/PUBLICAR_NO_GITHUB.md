# Publicar o DPDORE no GitHub — passo a passo

## Antes de começar
- Publique **só esta pasta**. A versão com dados (`DPDORE_V10_2_COM_DADOS_NAO_PUBLICAR.html`) é para uso interno e **nunca** deve ir para o GitHub.
- O repositório é público: qualquer pessoa vê o código e o histórico. Por isso não envie nada com dados reais, nem uma vez só (o histórico guarda tudo).

## A. Pelo site do GitHub (sem instalar nada)
1. Entre em github.com e carregue em **New repository**. Escolha um nome (por exemplo `dpdore`), mantenha **Public**, não marque «Add a README» e carregue em **Create repository**.
2. Na página do repositório vazio, carregue em **uploading an existing file**.
3. Descompacte o zip no computador e arraste **o conteúdo** da pasta (incluindo as pastas `.github`, `docs` e `tests`) para a janela. Se o navegador não mostrar a pasta `.github` (começa por ponto), use a opção B.
4. Carregue em **Commit changes**.

## B. Pelo terminal (recomendado: inclui a pasta `.github`)
Na pasta descompactada:
```
git remote add origin https://github.com/UTILIZADOR/dpdore.git
git push -u origin main
```
(troque `UTILIZADOR` e o nome do repositório; o zip já traz o commit inicial).

## Activar a publicação (GitHub Pages)
1. No repositório: **Settings › Pages**.
2. Em **Source**, escolha **GitHub Actions**.
3. Separador **Actions**: o fluxo «Testes e publicação» corre sozinho (cerca de 2 minutos). Quando ficar verde, o endereço aparece em Settings › Pages, no formato `https://UTILIZADOR.github.io/dpdore/`.
4. Se o fluxo falhar em «privacidade», o ficheiro contém dados pessoais: **não** publique e corrija antes.

## Usar os seus dados no site publicado
Os dados ficam no navegador de cada pessoa, não no GitHub. Na versão com dados, faça uma cópia de segurança; no site publicado, restaure essa cópia. Guarde o ficheiro da cópia fora do repositório.

## Primeiro acesso
Entre com `admin` e a palavra-passe de origem; o sistema obriga a mudá-la. Faça o mesmo para `planeamento` e `survey`.

## Actualizar mais tarde
Substitua `index.html`, e `git add -A`, `git commit -m "mensagem"`, `git push`. A publicação é automática.

## Se já tiver enviado dados reais por engano
1. Torne o repositório **privado** (Settings › General › Danger Zone) ou apague-o.
2. Apagar o ficheiro num novo commit **não chega**: o histórico mantém-no. Crie um repositório novo e limpo.
3. Avise quem for responsável pela protecção de dados na empresa.
