// EXEMPLO DE CONFIGURAÇÃO - COPIE ESTE CONTEÚDO PARA script.js
// e substitua os valores pelos seus dados reais do Airtable

// Configuração da API do Airtable
const AIRTABLE_CONFIG = {
    // Substitua 'appXXXXXXXXXXXXXX' pelo ID da sua base do Airtable
    BASE_ID: 'appXXXXXXXXXXXXXX',
    
    // Nome da sua tabela (geralmente 'Clientes' ou 'Clientes')
    TABLE_NAME: 'Clientes',
    
    // Substitua 'patXXXXXXXXXXXXXX' pelo seu Personal Access Token
    API_KEY: 'patXXXXXXXXXXXXXX'
};

// Exemplo de como ficaria com dados reais:
/*
const AIRTABLE_CONFIG = {
    BASE_ID: 'appABC123DEF456',
    TABLE_NAME: 'Clientes',
    API_KEY: 'patABC123.DEF456GHI789'
};
*/

// IMPORTANTE: 
// 1. Nunca compartilhe suas credenciais reais
// 2. Use HTTPS em produção
// 3. Monitore o uso da sua API
// 4. Consulte config.md para instruções detalhadas

