// Configuração da API do Airtable
const AIRTABLE_CONFIG = {
    // IMPORTANTE: Substitua estes valores pelos seus dados reais do Airtable
    BASE_ID: 'YOUR_BASE_ID_HERE', // Substitua pelo ID da sua base
    TABLE_NAME: 'Clientes', // Nome da sua tabela
    API_KEY: 'YOUR_API_KEY_HERE' // Substitua pela sua API Key
};

// URLs da API
const API_URLS = {
    BASE: `https://api.airtable.com/v0/${AIRTABLE_CONFIG.BASE_ID}`,
    RECORDS: `https://api.airtable.com/v0/${AIRTABLE_CONFIG.BASE_ID}/${AIRTABLE_CONFIG.TABLE_NAME}`
};

// Headers padrão para as requisições
const getHeaders = () => ({
    'Authorization': `Bearer ${AIRTABLE_CONFIG.API_KEY}`,
    'Content-Type': 'application/json'
});

// Estado da aplicação
let clients = [];
let currentClientToDelete = null;
let currentTheme = 'light'; // 'light' ou 'dark'

// Elementos DOM
const elements = {
    form: document.getElementById('client-form'),
    clientsGrid: document.getElementById('clients-grid'),
    loadingState: document.getElementById('loading-state'),
    errorState: document.getElementById('error-state'),
    emptyState: document.getElementById('empty-state'),
    totalClients: document.getElementById('total-clients'),
    searchInput: document.getElementById('search-input'),
    successToast: document.getElementById('success-toast'),
    errorToast: document.getElementById('error-toast'),
    deleteModal: document.getElementById('delete-modal'),
    clientName: document.getElementById('client-name'),
    confirmDeleteBtn: document.getElementById('confirm-delete'),
    cancelDeleteBtn: document.getElementById('cancel-delete'),
    closeModalBtn: document.getElementById('close-modal'),
    retryBtn: document.getElementById('retry-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),
    body: document.body
};

// Utilitários
const utils = {
    // Formatar telefone
    formatPhone: (phone) => {
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length === 11) {
            return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        } else if (cleaned.length === 10) {
            return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
        }
        return phone;
    },

    // Validar email
    validateEmail: (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Validar telefone
    validatePhone: (phone) => {
        const cleaned = phone.replace(/\D/g, '');
        return cleaned.length >= 10 && cleaned.length <= 11;
    },

    // Debounce para busca
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Mostrar toast
    showToast: (toastElement, message) => {
        const messageSpan = toastElement.querySelector('span');
        messageSpan.textContent = message;
        toastElement.classList.add('show');
        
        setTimeout(() => {
            toastElement.classList.remove('show');
        }, 3000);
    },

    // Salvar tema no localStorage
    saveTheme: (theme) => {
        localStorage.setItem('dbx-theme', theme);
    },

    // Carregar tema do localStorage
    loadTheme: () => {
        return localStorage.getItem('dbx-theme') || 'light';
    },

    // Aplicar tema
    applyTheme: (theme) => {
        elements.body.setAttribute('data-theme', theme);
        currentTheme = theme;
        
        // Atualizar ícone do botão
        if (theme === 'dark') {
            elements.themeIcon.className = 'fas fa-moon';
        } else {
            elements.themeIcon.className = 'fas fa-sun';
        }
        
        // Salvar no localStorage
        utils.saveTheme(theme);
    },

    // Alternar tema
    toggleTheme: () => {
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        utils.applyTheme(newTheme);
    }
};

// Validação de formulário
const formValidation = {
    validateField: (fieldName, value) => {
        const errorElement = document.getElementById(`${fieldName}-error`);
        const inputElement = document.getElementById(fieldName);
        let isValid = true;
        let errorMessage = '';

        switch (fieldName) {
            case 'nome':
                if (!value.trim()) {
                    errorMessage = 'Nome é obrigatório';
                    isValid = false;
                } else if (value.trim().length < 2) {
                    errorMessage = 'Nome deve ter pelo menos 2 caracteres';
                    isValid = false;
                }
                break;
            
            case 'email':
                if (!value.trim()) {
                    errorMessage = 'E-mail é obrigatório';
                    isValid = false;
                } else if (!utils.validateEmail(value)) {
                    errorMessage = 'E-mail inválido';
                    isValid = false;
                }
                break;
            
            case 'telefone':
                if (!value.trim()) {
                    errorMessage = 'Telefone é obrigatório';
                    isValid = false;
                } else if (!utils.validatePhone(value)) {
                    errorMessage = 'Telefone deve ter 10 ou 11 dígitos';
                    isValid = false;
                }
                break;
        }

        if (isValid) {
            inputElement.classList.remove('error');
            errorElement.classList.remove('show');
        } else {
            inputElement.classList.add('error');
            errorElement.textContent = errorMessage;
            errorElement.classList.add('show');
        }

        return isValid;
    },

    validateForm: () => {
        const formData = new FormData(elements.form);
        const fields = ['nome', 'email', 'telefone'];
        let isFormValid = true;

        fields.forEach(field => {
            const isValid = formValidation.validateField(field, formData.get(field));
            if (!isValid) isFormValid = false;
        });

        return isFormValid;
    },

    clearErrors: () => {
        const fields = ['nome', 'email', 'telefone'];
        fields.forEach(field => {
            const errorElement = document.getElementById(`${field}-error`);
            const inputElement = document.getElementById(field);
            inputElement.classList.remove('error');
            errorElement.classList.remove('show');
        });
    }
};

// Estados da UI
const uiStates = {
    showLoading: () => {
        elements.loadingState.classList.add('show');
        elements.errorState.classList.remove('show');
        elements.emptyState.classList.remove('show');
        elements.clientsGrid.style.display = 'none';
    },

    showError: (message) => {
        elements.loadingState.classList.remove('show');
        elements.errorState.classList.add('show');
        elements.emptyState.classList.remove('show');
        elements.clientsGrid.style.display = 'none';
        
        const errorMessageElement = document.getElementById('error-message');
        errorMessageElement.textContent = message;
    },

    showEmpty: () => {
        elements.loadingState.classList.remove('show');
        elements.errorState.classList.remove('show');
        elements.emptyState.classList.add('show');
        elements.clientsGrid.style.display = 'none';
    },

    showClients: () => {
        elements.loadingState.classList.remove('show');
        elements.errorState.classList.remove('show');
        elements.emptyState.classList.remove('show');
        elements.clientsGrid.style.display = 'grid';
    }
};

// API do Airtable
const airtableAPI = {
    // Buscar todos os clientes
    fetchClients: async () => {
        try {
            uiStates.showLoading();
            
            const response = await fetch(API_URLS.RECORDS, {
                method: 'GET',
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error(`Erro na API: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            clients = data.records || [];
            
            if (clients.length === 0) {
                uiStates.showEmpty();
            } else {
                uiStates.showClients();
                renderClients(clients);
            }
            
            updateClientCount();
            
        } catch (error) {
            console.error('Erro ao buscar clientes:', error);
            uiStates.showError(error.message);
        }
    },

    // Criar novo cliente
    createClient: async (clientData) => {
        try {
            const response = await fetch(API_URLS.RECORDS, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({
                    fields: {
                        nome: clientData.nome.trim(),
                        email: clientData.email.trim().toLowerCase(),
                        telefone: utils.formatPhone(clientData.telefone)
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || `Erro na API: ${response.status}`);
            }

            const data = await response.json();
            clients.unshift(data);
            
            uiStates.showClients();
            renderClients(clients);
            updateClientCount();
            
            utils.showToast(elements.successToast, 'Cliente cadastrado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao criar cliente:', error);
            utils.showToast(elements.errorToast, `Erro ao cadastrar: ${error.message}`);
            throw error;
        }
    },

    // Deletar cliente
    deleteClient: async (recordId) => {
        try {
            const response = await fetch(`${API_URLS.RECORDS}/${recordId}`, {
                method: 'DELETE',
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error(`Erro na API: ${response.status} ${response.statusText}`);
            }

            clients = clients.filter(client => client.id !== recordId);
            
            if (clients.length === 0) {
                uiStates.showEmpty();
            } else {
                uiStates.showClients();
                renderClients(clients);
            }
            
            updateClientCount();
            utils.showToast(elements.successToast, 'Cliente excluído com sucesso!');
            
        } catch (error) {
            console.error('Erro ao deletar cliente:', error);
            utils.showToast(elements.errorToast, `Erro ao excluir: ${error.message}`);
            throw error;
        }
    }
};

// Renderização
const renderClients = (clientsToRender) => {
    elements.clientsGrid.innerHTML = '';
    
    clientsToRender.forEach((client, index) => {
        const clientCard = document.createElement('div');
        clientCard.className = 'client-card';
        clientCard.style.animationDelay = `${index * 0.1}s`;
        
        clientCard.innerHTML = `
            <div class="client-info">
                <div class="client-name">
                    <i class="fas fa-user"></i>
                    ${client.fields.nome}
                </div>
                <div class="client-details">
                    <div class="client-detail">
                        <i class="fas fa-envelope"></i>
                        ${client.fields.email}
                    </div>
                    <div class="client-detail">
                        <i class="fas fa-phone"></i>
                        ${client.fields.telefone}
                    </div>
                </div>
            </div>
            <div class="client-actions">
                <button class="action-btn edit-btn" onclick="editClient('${client.id}')">
                    <i class="fas fa-edit"></i>
                    Editar
                </button>
                <button class="action-btn delete-btn" onclick="confirmDelete('${client.id}', '${client.fields.nome}')">
                    <i class="fas fa-trash"></i>
                    Excluir
                </button>
            </div>
        `;
        
        elements.clientsGrid.appendChild(clientCard);
    });
};

// Funções de busca
const searchClients = (query) => {
    if (!query.trim()) {
        renderClients(clients);
        return;
    }
    
    const filteredClients = clients.filter(client => 
        client.fields.nome.toLowerCase().includes(query.toLowerCase()) ||
        client.fields.email.toLowerCase().includes(query.toLowerCase()) ||
        client.fields.telefone.includes(query)
    );
    
    if (filteredClients.length === 0) {
        uiStates.showEmpty();
    } else {
        uiStates.showClients();
        renderClients(filteredClients);
    }
};

// Atualizar contador de clientes
const updateClientCount = () => {
    elements.totalClients.textContent = clients.length;
};

// Funções de ação
const editClient = (clientId) => {
    // Implementação futura para edição
    utils.showToast(elements.errorToast, 'Funcionalidade de edição em desenvolvimento!');
};

const confirmDelete = (clientId, clientName) => {
    currentClientToDelete = clientId;
    elements.clientName.textContent = clientName;
    elements.deleteModal.classList.add('show');
};

const deleteClient = async () => {
    if (!currentClientToDelete) return;
    
    try {
        await airtableAPI.deleteClient(currentClientToDelete);
        elements.deleteModal.classList.remove('show');
        currentClientToDelete = null;
    } catch (error) {
        // Erro já tratado na função deleteClient
    }
};

const cancelDelete = () => {
    elements.deleteModal.classList.remove('show');
    currentClientToDelete = null;
};

// Event Listeners
const setupEventListeners = () => {
    // Formulário
    elements.form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!formValidation.validateForm()) {
            return;
        }
        
        const submitBtn = elements.form.querySelector('.submit-btn');
        const formData = new FormData(elements.form);
        
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        
        try {
            await airtableAPI.createClient({
                nome: formData.get('nome'),
                email: formData.get('email'),
                telefone: formData.get('telefone')
            });
            
            elements.form.reset();
            formValidation.clearErrors();
            
        } catch (error) {
            // Erro já tratado na função createClient
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    });

    // Validação em tempo real
    ['nome', 'email', 'telefone'].forEach(field => {
        const input = document.getElementById(field);
        input.addEventListener('blur', () => {
            formValidation.validateField(field, input.value);
        });
        
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) {
                formValidation.validateField(field, input.value);
            }
        });
    });

    // Busca
    const debouncedSearch = utils.debounce(searchClients, 300);
    elements.searchInput.addEventListener('input', (e) => {
        debouncedSearch(e.target.value);
    });

    // Modal de exclusão
    elements.confirmDeleteBtn.addEventListener('click', deleteClient);
    elements.cancelDeleteBtn.addEventListener('click', cancelDelete);
    elements.closeModalBtn.addEventListener('click', cancelDelete);
    
    // Fechar modal clicando fora
    elements.deleteModal.addEventListener('click', (e) => {
        if (e.target === elements.deleteModal) {
            cancelDelete();
        }
    });

    // Botão de retry
    elements.retryBtn.addEventListener('click', () => {
        airtableAPI.fetchClients();
    });

    // Botão de tema
    elements.themeToggle.addEventListener('click', () => {
        utils.toggleTheme();
    });

    // Fechar toasts ao clicar
    elements.successToast.addEventListener('click', () => {
        elements.successToast.classList.remove('show');
    });
    
    elements.errorToast.addEventListener('click', () => {
        elements.errorToast.classList.remove('show');
    });
};

// Verificar configuração
const checkConfiguration = () => {
    if (AIRTABLE_CONFIG.BASE_ID === 'YOUR_BASE_ID_HERE' || 
        AIRTABLE_CONFIG.API_KEY === 'YOUR_API_KEY_HERE') {
        
        uiStates.showError(`
            ⚠️ Configuração necessária!<br><br>
            Por favor, configure suas credenciais do Airtable no arquivo script.js:<br>
            • BASE_ID: ID da sua base<br>
            • API_KEY: Sua Personal Access Token<br><br>
            Consulte o arquivo config.md para instruções detalhadas.
        `);
        return false;
    }
    return true;
};

// Inicialização
const init = () => {
    if (!checkConfiguration()) {
        return;
    }
    
    // Carregar tema salvo
    const savedTheme = utils.loadTheme();
    utils.applyTheme(savedTheme);
    
    setupEventListeners();
    airtableAPI.fetchClients();
};

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', init);

// Exportar funções para uso global
window.editClient = editClient;
window.confirmDelete = confirmDelete;
