const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname), {
    setHeaders: (res, path) => {
        if (path.endsWith('.css')) {
            res.setHeader('Content-Type', 'text/css');
        }
        if (path.endsWith('.js')) {
            res.setHeader('Content-Type', 'application/javascript');
        }
    }
}));

const defaultCustomers = [];

function generatePolicyNumber() {
    const prefix = 'POL';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${timestamp}${random}`;
}

app.get('/api/customers', (req, res) => {
    res.json(defaultCustomers);
});

app.post('/api/customers', (req, res) => {
    const { name, mobile, email } = req.body;
    
    if (!name || !mobile) {
        return res.status(400).json({ error: 'Name and mobile are required' });
    }
    
    const newId = defaultCustomers.length === 0 ? 1 : Math.max(...defaultCustomers.map(c => c.id)) + 1;
    
    const newCustomer = {
        id: newId,
        name,
        mobile,
        email: email || '',
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    
    defaultCustomers.unshift(newCustomer);
    
    res.json({
        ...newCustomer,
        message: 'Customer added successfully'
    });
});

app.put('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    const { name, mobile, email } = req.body;
    
    if (!name || !mobile) {
        return res.status(400).json({ error: 'Name and mobile are required' });
    }
    
    const customerIndex = defaultCustomers.findIndex(c => c.id === parseInt(id));
    
    if (customerIndex === -1) {
        return res.status(404).json({ error: 'Customer not found' });
    }
    
    defaultCustomers[customerIndex] = {
        ...defaultCustomers[customerIndex],
        name,
        mobile,
        email: email || ''
    };
    
    res.json({
        ...defaultCustomers[customerIndex],
        message: 'Customer updated successfully'
    });
});

app.delete('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    const customerIndex = defaultCustomers.findIndex(c => c.id === parseInt(id));
    
    if (customerIndex === -1) {
        return res.status(404).json({ error: 'Customer not found' });
    }
    
    defaultCustomers.splice(customerIndex, 1);
    
    res.json({ message: 'Customer deleted successfully' });
});

app.get('/api/search-customer/:mobile', (req, res) => {
    const { mobile } = req.params;
    const customer = defaultCustomers.find(c => c.mobile === mobile);
    
    if (customer) {
        const policyNumber = generatePolicyNumber();
        
        res.json({
            customer,
            policyNumber: policyNumber,
            planAmount: 4999
        });
    } else {
        res.status(404).json({ error: 'Customer not found' });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/policy-details', (req, res) => {
    res.sendFile(path.join(__dirname, 'policy-details.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Admin panel: http://localhost:${PORT}/admin`);
    console.log(`Policy details: http://localhost:${PORT}/policy-details`);
}); 