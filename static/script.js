// Original auto-hide alerts
document.addEventListener('DOMContentLoaded', function() {
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(function(alert) {
        setTimeout(function() { 
            alert.style.transition = 'opacity 0.5s';
            alert.style.opacity = '0';
            setTimeout(function() {
                alert.remove();
            }, 500);
        }, 5000);
    });

    // Add fade-in animation
    const main = document.querySelector('main');
    if (main) main.classList.add('fade-in');

    // Format currency inputs
    const currencyInputs = document.querySelectorAll('input[type="number"]');
    currencyInputs.forEach(function(input) {
        input.addEventListener('blur', function() {
            if (this.value) {
                this.value = parseFloat(this.value).toFixed(2);
            }
        });
    });

    // Set default date if not provided
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(function(input) {
        if (!input.value) {
            const today = new Date().toISOString().split('T')[0];
            input.value = today;
        }
    });
});

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// ============ CHATBOT CODE STARTS HERE ============

let chatbotOpen = false;
let userName = '';

// Toggle chatbot
function toggleChatbot() {
    const container = document.getElementById('chatbotContainer');
    const btn = document.querySelector('.chatbot-btn');
    
    chatbotOpen = !chatbotOpen;
    
    if (chatbotOpen) {
        container.classList.add('active');
        btn.style.display = 'none';
        
        // Show welcome message if first time
        if (!localStorage.getItem('chatbotVisited')) {
            setTimeout(() => {
                addBotMessage("👋 I notice you're new here! Would you like a quick tour of the website?");
            }, 1000);
            localStorage.setItem('chatbotVisited', 'true');
        }
    } else {
        container.classList.remove('active');
        btn.style.display = 'flex';
    }
}

// Send message
function sendMessage() {
    const input = document.getElementById('chatbotInput');
    const message = input.value.trim();
    
    if (message) {
        addUserMessage(message);
        input.value = '';
        showTypingIndicator();
        
        // Process message and respond
        setTimeout(() => {
            removeTypingIndicator();
            const response = getBotResponse(message);
            addBotMessage(response);
        }, 1500);
    }
}

// Handle enter key
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Add user message
function addUserMessage(message) {
    const messagesDiv = document.getElementById('chatbotMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `<div class="message-content">${message}</div>`;
    messagesDiv.appendChild(messageDiv);
    scrollToBottom();
}

// Add bot message
function addBotMessage(message) {
    const messagesDiv = document.getElementById('chatbotMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.innerHTML = `<div class="message-content">${message}</div>`;
    messagesDiv.appendChild(messageDiv);
    scrollToBottom();
}

// Show typing indicator
function showTypingIndicator() {
    const messagesDiv = document.getElementById('chatbotMessages');
    const indicator = document.createElement('div');
    indicator.className = 'message bot-message';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = `
        <div class="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    messagesDiv.appendChild(indicator);
    scrollToBottom();
}

// Remove typing indicator
function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// Scroll to bottom
function scrollToBottom() {
    const messagesDiv = document.getElementById('chatbotMessages');
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Ask quick question
function askQuestion(question) {
    addUserMessage(question);
    showTypingIndicator();
    
    setTimeout(() => {
        removeTypingIndicator();
        const response = getBotResponse(question);
        addBotMessage(response);
    }, 1000);
}

// Get bot response based on user message
function getBotResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Greetings
    if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey')) {
        return getGreetingResponse();
    }
    
    // Add transaction related
    if (lowerMessage.includes('add transaction') || lowerMessage.includes('how to add')) {
        return getAddTransactionHelp();
    }
    
    // Budget related
    if (lowerMessage.includes('budget') || lowerMessage.includes('set budget')) {
        return getBudgetHelp();
    }
    
    // Dashboard related
    if (lowerMessage.includes('dashboard') || lowerMessage.includes('see my')) {
        return getDashboardHelp();
    }
    
    // Income/Expense related
    if (lowerMessage.includes('income') || lowerMessage.includes('expense')) {
        return getIncomeExpenseHelp();
    }
    
    // Financial tips
    if (lowerMessage.includes('tip') || lowerMessage.includes('advice') || lowerMessage.includes('save money')) {
        return getFinancialTips();
    }
    
    // Account related
    if (lowerMessage.includes('account') || lowerMessage.includes('profile') || lowerMessage.includes('login')) {
        return getAccountHelp();
    }
    
    // Category related
    if (lowerMessage.includes('category') || lowerMessage.includes('categor')) {
        return getCategoryHelp();
    }
    
    // Website tour
    if (lowerMessage.includes('tour') || lowerMessage.includes('how to use') || lowerMessage.includes('help')) {
        return getWebsiteTour();
    }
    
    // Features
    if (lowerMessage.includes('feature') || lowerMessage.includes('can you do')) {
        return getFeaturesList();
    }
    
    // Thank you
    if (lowerMessage.includes('thank')) {
        return "You're welcome! 😊 Feel free to ask if you need anything else!";
    }
    
    // Goodbye
    if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
        return "Goodbye! 👋 Come back if you need more help!";
    }
    
    // Default response
    return getDefaultResponse();
}

// Response generators
function getGreetingResponse() {
    const hour = new Date().getHours();
    let timeGreeting = '';
    
    if (hour < 12) timeGreeting = 'Good morning';
    else if (hour < 18) timeGreeting = 'Good afternoon';
    else timeGreeting = 'Good evening';
    
    return `${timeGreeting}! 👋 I'm your Finance Assistant. How can I help you today?`;
}

function getAddTransactionHelp() {
    return `📝 **How to Add a Transaction:**

1. Click on "Transactions" in the navigation menu
2. Click the "Add Transaction" button
3. Fill in the form:
   • Select type (Income/Expense)
   • Choose a category
   • Enter amount
   • Add description
   • Pick date
4. Click "Add" to save

💡 **Pro Tip:** You can add multiple transactions and filter them by type!`;
}

function getBudgetHelp() {
    return `💰 **Setting a Budget:**

1. Go to your Dashboard
2. Click "Set Budget" button
3. Choose a category (Food, Rent, etc.)
4. Enter your monthly budget amount
5. Click "Set Budget"

📊 **Budget Tracking:**
• Green bar = Under budget (good!)
• Yellow bar = Near limit (warning)
• Red bar = Over budget (overspent)

The progress bar shows you how much you've spent vs your budget!`;
}

function getDashboardHelp() {
    return `📊 **Your Dashboard Shows:**

• **Summary Cards:** Total income, expenses, and balance for current month
• **Recent Transactions:** Last 5 transactions you added
• **Budget Progress:** How you're doing against monthly budgets
• **Quick Actions:** Set new budgets, add transactions

The dashboard updates in real-time as you add transactions!`;
}

function getIncomeExpenseHelp() {
    return `💵 **Managing Income & Expenses:**

• **Income:** Salary, freelance, investments, gifts, etc.
• **Expenses:** Food, rent, shopping, transport, bills, etc.

**On Transactions page, you can:**
• Filter by income/expense
• See totals for each type
• Delete transactions if needed
• View full history

The colored badges (green for income, red for expense) help you quickly identify transaction types!`;
}

function getFinancialTips() {
    const tips = [
        "💡 **Tip 1:** Follow the 50/30/20 rule - 50% needs, 30% wants, 20% savings",
        "💰 **Tip 2:** Track every expense, even small ones - they add up!",
        "📊 **Tip 3:** Review your budget weekly to stay on track",
        "🎯 **Tip 4:** Set specific savings goals (vacation, emergency fund, etc.)",
        "📱 **Tip 5:** Add transactions immediately after spending",
        "🏦 **Tip 6:** Try to save at least 20% of your income",
        "📈 **Tip 7:** Look for patterns in your expenses to cut unnecessary costs",
        "🎉 **Tip 8:** Reward yourself when you meet savings goals!"
    ];
    
    return tips[Math.floor(Math.random() * tips.length)];
}

function getAccountHelp() {
    return `👤 **Account Management:**

• **Register:** New user? Click Register to create account
• **Login:** Existing user? Use your username and password
• **Logout:** Click Logout when done

**Security Tips:**
• Use a strong password
• Don't share your login details
• Logout on shared computers`;
}

function getCategoryHelp() {
    return `📂 **Categories Available:**

**Income:**
• Salary
• Freelance
• Investment
• Gift
• Other

**Expense:**
• Food & Dining
• Rent
• Shopping
• Transport
• Entertainment
• Bills
• Healthcare
• Education
• Other

You can categorize each transaction for better tracking!`;
}

function getWebsiteTour() {
    return `🎓 **Website Tour:**

**Pages:**
1. **Home** - Welcome page with overview
2. **Register/Login** - Create account or sign in
3. **Dashboard** - Your financial overview
4. **Transactions** - Add and view all transactions

**Features:**
• Add income/expense transactions
• Set monthly budgets
• Track spending with progress bars
• Filter transactions by type
• View recent activity

**Need help with something specific? Just ask!** 😊`;
}

function getFeaturesList() {
    return `✨ **What I Can Help With:**

• Adding and managing transactions
• Setting monthly budgets
• Understanding your dashboard
• Financial tips and advice
• Account management
• Category explanations
• Website navigation
• General questions

**Just type your question and I'll help!** 🚀`;
}

function getDefaultResponse() {
    const responses = [
        "I'm not sure about that. Can you rephrase? Try asking about: transactions, budgets, dashboard, or financial tips!",
        "Hmm, I don't understand. You can ask me how to add transactions, set budgets, or get financial advice!",
        "I can help with website features! Try asking: 'How do I add a transaction?' or 'Show me financial tips'",
        "Need help? Ask me about adding transactions, setting budgets, or using the dashboard!",
        "I'm here to help! Try one of the quick questions below or type your question."
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
}

