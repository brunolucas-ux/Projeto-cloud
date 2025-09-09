# 🔧 Configuração do DBX CloudConnect

## 📋 Pré-requisitos

Antes de usar a aplicação, você precisa configurar sua base no Airtable e obter as credenciais necessárias.

## 🚀 Passo a Passo

### 1. Criar Base no Airtable

1. Acesse [airtable.com](https://airtable.com) e faça login
2. Clique em "Add a base" ou "Criar uma base"
3. Escolha "Start from scratch" (Começar do zero)
4. Nomeie sua base como "DBX_CloudConnect" (ou qualquer nome de sua preferência)

### 2. Configurar Tabela

1. Na sua base, certifique-se de ter uma tabela chamada "Clientes"
2. Configure os seguintes campos:
   - **nome** (Single line text)
   - **email** (Email)
   - **telefone** (Phone number)

### 3. Obter Base ID

1. Acesse [airtable.com/api](https://airtable.com/api)
2. Selecione sua base "DBX_CloudConnect"
3. Copie o **Base ID** (começa com "app...")

### 4. Gerar Personal Access Token (PAT)

1. Acesse [airtable.com/account](https://airtable.com/account)
2. Vá para a seção "Personal access tokens"
3. Clique em "Create new token"
4. Configure:
   - **Name**: DBX CloudConnect Token
   - **Scopes**: Selecione apenas sua base específica
   - **Access**: Read, Write (para permitir CRUD)
5. Clique em "Create token"
6. **IMPORTANTE**: Copie o token imediatamente (você não conseguirá vê-lo novamente)

### 5. Configurar a Aplicação

1. Abra o arquivo `script.js`
2. Localize a seção `AIRTABLE_CONFIG` (linha 3-7)
3. Substitua os valores:

```javascript
const AIRTABLE_CONFIG = {
    BASE_ID: 'appXXXXXXXXXXXXXX', // Cole seu Base ID aqui
    TABLE_NAME: 'Clientes', // Nome da sua tabela
    API_KEY: 'patXXXXXXXXXXXXXX' // Cole seu Personal Access Token aqui
};
```

## 🔒 Segurança

### ⚠️ Importante sobre Segurança

- **NUNCA** compartilhe seu Personal Access Token
- **NUNCA** faça commit do arquivo `script.js` com suas credenciais reais
- Se você compartilhar o código, remova as credenciais antes
- Considere usar variáveis de ambiente em produção

### 🛡️ Boas Práticas

1. **Limite o escopo do token**: Configure para acessar apenas sua base específica
2. **Use HTTPS**: Sempre use HTTPS em produção
3. **Monitore o uso**: Verifique regularmente o uso da API no Airtable
4. **Rotacione tokens**: Considere renovar tokens periodicamente

## 🧪 Testando a Configuração

### Usando Postman/Insomnia

Para testar se sua configuração está funcionando, você pode usar o Postman ou Insomnia:

**GET - Listar Clientes:**
```
GET https://api.airtable.com/v0/{BASE_ID}/Clientes
Headers:
Authorization: Bearer {API_KEY}
Content-Type: application/json
```

**POST - Criar Cliente:**
```
POST https://api.airtable.com/v0/{BASE_ID}/Clientes
Headers:
Authorization: Bearer {API_KEY}
Content-Type: application/json

Body:
{
  "fields": {
    "nome": "João Silva",
    "email": "joao@email.com",
    "telefone": "(11) 99999-9999"
  }
}
```

## 🐛 Solução de Problemas

### Erro 401 (Unauthorized)
- Verifique se o Personal Access Token está correto
- Certifique-se de que o token tem as permissões necessárias

### Erro 404 (Not Found)
- Verifique se o Base ID está correto
- Confirme se o nome da tabela está exatamente como "Clientes"

### Erro 422 (Unprocessable Entity)
- Verifique se os campos na tabela estão configurados corretamente
- Confirme se os nomes dos campos são exatamente: nome, email, telefone

### CORS Error
- Este é um problema comum ao testar localmente
- Use um servidor local (Live Server no VS Code) ou hospede em um servidor web

## 📚 Recursos Adicionais

- [Documentação da API do Airtable](https://airtable.com/developers/web/api/introduction)
- [Personal Access Tokens](https://airtable.com/developers/web/guides/personal-access-tokens)
- [Rate Limits](https://airtable.com/developers/web/api/rate-limits)

## 🆘 Suporte

Se você encontrar problemas:

1. Verifique se seguiu todos os passos acima
2. Teste sua configuração usando Postman/Insomnia
3. Verifique o console do navegador para erros detalhados
4. Consulte a documentação oficial do Airtable

---

**🎉 Após configurar corretamente, sua aplicação estará pronta para uso!**

