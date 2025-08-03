
function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000; 
        const increment = target / (duration / 16); 
        let current = 0;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };

        updateCounter();
    });
}

function validateMobileNumber() {
    const mobileInput = document.getElementById('mobile');
    const errorElement = document.getElementById('mobile-error');
    
    if (mobileInput) {
        mobileInput.addEventListener('input', function() {
            const value = this.value;
            const mobileRegex = /^[6-9]\d{9}$/;
            
            if (value.length > 0 && !mobileRegex.test(value)) {
                errorElement.textContent = 'Please enter a valid 10-digit mobile number';
                errorElement.style.display = 'block';
            } else {
                errorElement.textContent = '';
                errorElement.style.display = 'none';
            }
        });
    }
}

function initPolicySearch() {
    const searchForm = document.getElementById('searchForm');
    const mobileInput = document.getElementById('mobile');
    const errorElement = document.getElementById('mobile-error');
    
    if (searchForm && mobileInput) {
        searchForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const mobile = mobileInput.value.trim();
            const mobileRegex = /^[6-9]\d{9}$/;
            
            if (!mobile) {
                errorElement.textContent = 'Please enter your mobile number';
                errorElement.style.display = 'block';
                return;
            }
            
            if (!mobileRegex.test(mobile)) {
                errorElement.textContent = 'Please enter a valid 10-digit mobile number';
                errorElement.style.display = 'block';
                return;
            }
            
            try {
                const response = await fetch(`/api/search-customer/${mobile}`);
                
                if (response.ok) {
                    const data = await response.json();
                    sessionStorage.setItem('policyData', JSON.stringify(data));
                    window.location.href = '/policy-details';
                } else {
                    const error = await response.json();
                    errorElement.textContent = 'No policy found for this mobile number';
                    errorElement.style.display = 'block';
                }
            } catch (error) {
                console.error('Error searching for policy:', error);
                errorElement.textContent = 'Error searching for policy. Please try again.';
                errorElement.style.display = 'block';
            }
        });
    }
}

function loadPolicyDetails() {
    const policyData = sessionStorage.getItem('policyData');
    
    if (policyData) {
        const data = JSON.parse(policyData);
        
        document.getElementById('customerName').textContent = `Hello, ${data.customer.name}`;
        document.getElementById('policyNumber').textContent = data.policyNumber;
        document.getElementById('planAmount').textContent = data.planAmount;
        
        sessionStorage.removeItem('policyData');
    } else {
        window.location.href = '/';
    }
}

function initFAQ() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const answer = this.nextElementSibling;
            const isOpen = answer.style.display === 'block';
            
            document.querySelectorAll('.faq-answer').forEach(ans => {
                ans.style.display = 'none';
            });
            
            answer.style.display = isOpen ? 'none' : 'block';
        });
    });
}

function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    animateCounters();
    
    validateMobileNumber();
    
    initPolicySearch();
    
    initFAQ();
    
    initSmoothScrolling();
    
    if (window.location.pathname === '/policy-details') {
        loadPolicyDetails();
    }
});

class CustomerManager {
    constructor() {
        this.customers = [];
        this.currentEditId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadCustomers();
    }

    setupEventListeners() {
        const form = document.getElementById('customerForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }
    }

    async loadCustomers() {
        try {
            const response = await fetch('/api/customers');
            if (response.ok) {
                this.customers = await response.json();
                this.renderCustomers();
            } else {
                console.error('Failed to load customers');
            }
        } catch (error) {
            console.error('Error loading customers:', error);
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const customerData = {
            name: formData.get('name').trim(),
            mobile: formData.get('mobile').trim(),
            email: formData.get('email').trim()
        };

        if (!customerData.name || !customerData.mobile) {
            this.showMessage('Please fill in all required fields', 'error');
            return;
        }

        if (this.currentEditId) {
            await this.updateCustomer(this.currentEditId, customerData);
        } else {
            await this.addCustomer(customerData);
        }

        e.target.reset();
        this.currentEditId = null;
        this.updateButtonText();
    }

    async addCustomer(customerData) {
        try {
            const response = await fetch('/api/customers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(customerData)
            });

            if (response.ok) {
                const result = await response.json();
                this.showMessage(result.message, 'success');
                await this.loadCustomers();
            } else {
                const error = await response.json();
                this.showMessage(error.error, 'error');
            }
        } catch (error) {
            console.error('Error adding customer:', error);
            this.showMessage('Error adding customer', 'error');
        }
    }

    async updateCustomer(id, customerData) {
        try {
            const response = await fetch(`/api/customers/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(customerData)
            });

            if (response.ok) {
                const result = await response.json();
                this.showMessage(result.message, 'success');
                await this.loadCustomers();
            } else {
                const error = await response.json();
                this.showMessage(error.error, 'error');
            }
        } catch (error) {
            console.error('Error updating customer:', error);
            this.showMessage('Error updating customer', 'error');
        }
    }

    async deleteCustomer(id) {
        if (confirm('Are you sure you want to delete this customer?')) {
            try {
                const response = await fetch(`/api/customers/${id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    const result = await response.json();
                    this.showMessage(result.message, 'success');
                    await this.loadCustomers();
                } else {
                    const error = await response.json();
                    this.showMessage(error.error, 'error');
                }
            } catch (error) {
                console.error('Error deleting customer:', error);
                this.showMessage('Error deleting customer', 'error');
            }
        }
    }

    editCustomer(id) {
        const customer = this.customers.find(c => c.id === id);
        if (customer) {
            this.currentEditId = id;
            document.getElementById('name').value = customer.name;
            document.getElementById('mobile').value = customer.mobile;
            document.getElementById('email').value = customer.email;
            this.updateButtonText();
        }
    }

    updateButtonText() {
        const button = document.querySelector('.btn-add');
        if (button) {
            button.textContent = this.currentEditId ? 'Update Record' : 'Add Record';
        }
    }

    renderCustomers() {
        const tbody = document.getElementById('customerTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';

        if (this.customers.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        <i class="fas fa-users"></i>
                        <p>No customer records found</p>
                    </td>
                </tr>
            `;
            return;
        }

        this.customers.forEach(customer => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.escapeHtml(customer.name)}</td>
                <td>${this.escapeHtml(customer.mobile)}</td>
                <td>${this.escapeHtml(customer.email)}</td>
                <td>
                    <button class="btn-edit" onclick="customerManager.editCustomer(${customer.id})">
                        Edit
                    </button>
                </td>
                <td>
                    <button class="btn-delete" onclick="customerManager.deleteCustomer(${customer.id})">
                        Delete
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showMessage(message, type) {
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;

        const header = document.querySelector('.admin-header');
        if (header) {
            header.parentNode.insertBefore(messageDiv, header.nextSibling);

            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.remove();
                }
            }, 3000);
        }
    }
}

let customerManager;
document.addEventListener('DOMContentLoaded', () => {
    const adminContainer = document.querySelector('.admin-container');
    if (adminContainer) {
        customerManager = new CustomerManager();
    }
});
