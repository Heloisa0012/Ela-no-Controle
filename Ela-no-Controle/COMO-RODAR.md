# Como rodar o Ela no Controle

Testado com XAMPP 8.2 no Windows (Apache + PHP 8.2 + MariaDB). Requer PHP 8.0 ou mais novo.

## 1. Instale e inicie o XAMPP

Baixe em <https://www.apachefriends.org>, instale e, no XAMPP Control Panel, clique em **Start** em **Apache** e em **MySQL**.

## 2. Copie o projeto

Extraia o zip e coloque a pasta `Ela-no-Controle` dentro de `C:\xampp\htdocs\`.

## 3. Crie o banco de dados

Abra o **Prompt de Comando** (cmd) e rode:

```
cd C:\xampp\htdocs\Ela-no-Controle
C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 < database.sql
```

O `--default-character-set=utf8mb4` é obrigatório: sem ele os acentos ficam corrompidos (`ç` vira `├º`). Não importe o arquivo com `Get-Content ... | mysql` no PowerShell.

Se preferir o phpMyAdmin (<http://localhost/phpmyadmin>), use **Importar**, escolha `database.sql` e mantenha o conjunto de caracteres **utf-8**.

## 4. Abra o app

<http://localhost/Ela-no-Controle/>

Conta de demonstração:

- E-mail: `maria@ela.com`
- Senha: `Ela@2026!`
- PIN de coação: `1234` (digitado no campo "PIN" do login, abre o modo disfarçado)

## Problemas comuns

- **Página em branco ou "Endpoint não encontrado":** confira se a pasta se chama `Ela-no-Controle` e está dentro de `htdocs`, e se o Apache está ligado.
- **"Não foi possível entrar":** o MySQL está desligado ou o passo 3 não foi feito.
- **Banco com outro usuário/senha:** ajuste `$user` e `$pass` em `api/config/database.php` (o padrão do XAMPP é `root` sem senha).
- **Sessão encerrada sozinha:** o app sai após 2 minutos sem uso, de propósito (proteção). Ajustável em Preferências.
