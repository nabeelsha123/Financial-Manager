// ========== CHATBOT FUNCTIONS ==========
// These must be defined at the top so they're available immediately

// Toggle chatbot open/close
function toggleChatbot() {
    console.log("Chatbot button clicked");
    const container = document.getElementById('chatbotContainer');
    const btn = document.querySelector('.chatbot-btn');
    
    if (!container) {
        console.log("Chatbot container not found!");
        return;
    }
    
    if (container.classList.contains('active')) {
        container.classList.remove('active');
        if (btn) btn.style.display = 'flex';
    } else {
        container.classList.add('active');
        if (btn) btn.style.display = 'none';
    }
}

// Handle enter key
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Send message
function sendMessage() {
    const input = document.getElementById('chatbotInput');
    if (!input) return;
    
    const message = input.value.trim();
    
    if (message) {
        addUserMessage(message);
        input.value = '';
        showTypingIndicator();
        
        // Simulate bot thinking
        setTimeout(() => {
            removeTypingIndicator();
            const response = getBotResponse(message);
            addBotMessage(response);
        }, 1000);
    }
}

// Add user message to chat
function addUserMessage(message) {
    const messagesDiv = document.getElementById('chatbotMessages');
    if (!messagesDiv) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `<div class="message-content">${escapeHtml(message)}</div>`;
    messagesDiv.appendChild(messageDiv);
    scrollToBottom();
}

// Add bot message to chat
function addBotMessage(message) {
    const messagesDiv = document.getElementById('chatbotMessages');
    if (!messagesDiv) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.innerHTML = `<div class="message-content">${escapeHtml(message)}</div>`;
    messagesDiv.appendChild(messageDiv);
    scrollToBottom();
}

// Show typing indicator
function showTypingIndicator() {
    const messagesDiv = document.getElementById('chatbotMessages');
    if (!messagesDiv) return;
    
    // Remove existing typing indicator
    const existing = document.getElementById('typingIndicator');
    if (existing) existing.remove();
    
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

// Scroll chat to bottom
function scrollToBottom() {
    const messagesDiv = document.getElementById('chatbotMessages');
    if (messagesDiv) {
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }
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

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== MAIN BOT RESPONSE FUNCTION =====
function getBotResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // ===== BUDGET ALERT QUERIES =====
    if (lowerMessage.includes('budget alert') || lowerMessage.includes('show alerts') || lowerMessage.includes('over budget')) {
        const overlimit = document.querySelectorAll('.badge.bg-danger').length;
        const warning = document.querySelectorAll('.badge.bg-warning').length;
        
        if (overlimit > 0 || warning > 0) {
            let response = "📊 **Current Budget Status:**\n\n";
            
            if (overlimit > 0) {
                response += `🔴 **Over Budget (${overlimit}):**\n`;
                document.querySelectorAll('.budget-item').forEach(item => {
                    if (item.querySelector('.badge.bg-danger')) {
                        const text = item.textContent;
                        const match = text.match(/\$(\d+\.?\d*)\s*\/\s*\$(\d+\.?\d*)/);
                        if (match) {
                            const spent = parseFloat(match[1]);
                            const budget = parseFloat(match[2]);
                            const category = item.querySelector('strong')?.textContent || 'Unknown';
                            response += `• ${category}: $${spent.toFixed(2)} / $${budget.toFixed(2)} (Over by $${(spent - budget).toFixed(2)})\n`;
                        }
                    }
                });
                response += "\n";
            }
            
            if (warning > 0) {
                response += `🟡 **Near Limit (${warning}):**\n`;
                document.querySelectorAll('.budget-item').forEach(item => {
                    if (item.querySelector('.badge.bg-warning')) {
                        const text = item.textContent;
                        const match = text.match(/\$(\d+\.?\d*)\s*\/\s*\$(\d+\.?\d*)/);
                        if (match) {
                            const spent = parseFloat(match[1]);
                            const budget = parseFloat(match[2]);
                            const category = item.querySelector('strong')?.textContent || 'Unknown';
                            const remaining = budget - spent;
                            response += `• ${category}: $${spent.toFixed(2)} / $${budget.toFixed(2)} ($${remaining.toFixed(2)} left)\n`;
                        }
                    }
                });
            }
            
            return response;
        } else {
            return "✅ Good news! All your budgets are on track. No alerts at the moment!";
        }
    }
    
    // ===== INCOME VS EXPENSE =====
    if (lowerMessage.includes('income vs expense') || lowerMessage.includes('spending summary')) {
        const totalIncome = document.querySelector('.bg-success h3')?.textContent || '$0';
        const totalExpense = document.querySelector('.bg-danger h3')?.textContent || '$0';
        const balance = document.querySelector('.bg-info h3')?.textContent || '$0';
        
        return `📈 **Current Month Summary:**\n\n💰 Income: ${totalIncome}\n💸 Expenses: ${totalExpense}\n💵 Balance: ${balance}\n\n${
            parseFloat(balance.replace('$', '')) > 0 ? 
            '🎯 You\'re saving money! Great job!' : 
            '⚠️ You\'re spending more than you earn. Check your budgets!'
        }`;
    }
    
    // ===== SAVING TIPS =====
    if (lowerMessage.includes('save money') || lowerMessage.includes('saving tips') || lowerMessage.includes('how to save')) {
        const tips = [
            "💰 **50/30/20 Rule:** Spend 50% on needs, 30% on wants, save 20%",
            "📱 **Track Everything:** Small expenses add up! That daily coffee is $100/month",
            "🍱 **Meal Prep:** Eating out is expensive. Cook at home to save",
            "🛒 **Shopping List:** Always shop with a list to avoid impulse buys",
            "💡 **Energy Saving:** Turn off lights and unplug devices to save on bills",
            "🚗 **Carpool:** Share rides to save on fuel and maintenance",
            "🎯 **Set Goals:** Having specific savings goals makes it easier to save",
            "📊 **Review Subscriptions:** Cancel unused subscriptions and memberships"
        ];
        return tips[Math.floor(Math.random() * tips.length)] + "\n\nWant more specific tips? Ask about food, shopping, or bills!";
    }
    
    // ===== CATEGORY SPECIFIC TIPS =====
    if (lowerMessage.includes('food tip') || lowerMessage.includes('grocery')) {
        return "🍎 **Food Saving Tips:**\n\n• Plan meals weekly\n• Use grocery lists\n• Buy in bulk for staples\n• Cook at home\n• Pack lunch for work\n• Use cashback apps\n• Avoid shopping when hungry!";
    }
    
    if (lowerMessage.includes('shopping tip')) {
        return "🛍️ **Shopping Saving Tips:**\n\n• Wait 24h before big purchases\n• Use price comparison apps\n• Shop during sales\n• Use cashback websites\n• Buy second-hand when possible\n• Unsubscribe from promotional emails";
    }
    
    if (lowerMessage.includes('bill tip') || lowerMessage.includes('utility')) {
        return "💡 **Bill Saving Tips:**\n\n• Compare providers yearly\n• Set up automatic payments\n• Use energy-efficient appliances\n• Turn off standby devices\n• Insulate your home\n• Use LED bulbs\n• Check for government rebates";
    }
    
    // ===== BUDGET EXPLANATION =====
    if (lowerMessage.includes('how budget work') || lowerMessage.includes('budget system')) {
        return "📊 **How Budgets Work:**\n\n• Set monthly limits for each category\n• We track your EXPENSES only\n• 🟢 Green = Under 80% (good)\n• 🟡 Yellow = 80-100% (warning)\n• 🔴 Red = Over 100% (alert)\n\nYou'll get instant alerts when you reach 80% and 100%!";
    }
    
    // ===== TRANSACTION HELP =====
    if (lowerMessage.includes('income vs expense difference')) {
        return "💰 **Income** = Money coming in (salary, gifts, etc.)\n💸 **Expense** = Money going out (food, rent, etc.)\n\n⚠️ **IMPORTANT:** Budgets only track EXPENSES! Income doesn't affect your budget limits.";
    }
    
    // ===== QUICK STATS =====
    if (lowerMessage.includes('my stats') || lowerMessage.includes('show stats')) {
        const income = document.querySelector('.bg-success h3')?.textContent || '$0';
        const expense = document.querySelector('.bg-danger h3')?.textContent || '$0';
        const budgetCount = document.querySelectorAll('.budget-item').length;
        
        return `📊 **Your Quick Stats:**\n\n• Income: ${income}\n• Expenses: ${expense}\n• Active Budgets: ${budgetCount}\n• Page: ${window.location.pathname === '/dashboard/' ? 'Dashboard' : 'Transactions'}`;
    }
    
    // ===== COMMON QUESTIONS =====
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        const hour = new Date().getHours();
        const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
        return `${greeting}! 👋 I'm your Finance Assistant. How can I help you today?`;
    }
    
    if (lowerMessage.includes('help')) {
        return "I can help you with:\n• Adding transactions\n• Setting budgets\n• Budget alerts\n• Saving tips\n• Understanding your dashboard\n\nWhat would you like to know?";
    }
    
    if (lowerMessage.includes('feature')) {
        return "✨ **Features:**\n\n• Track income/expenses\n• Monthly budgets with alerts\n• Visual progress bars\n• Transaction history\n• Financial tips\n• Budget notifications\n\nAll your data is private and secure!";
    }
    
    if (lowerMessage.includes('start')) {
        return "🚀 **Getting Started:**\n\n1. Add your income\n2. Set monthly budgets\n3. Track expenses\n4. Get alerts when near limits\n5. Review and save!\n\nStart by clicking 'Add Transaction'!";
    }
    
    if (lowerMessage.includes('privacy')) {
        return "🔒 **Privacy:**\n\n• Your data is private\n• Password protected\n• Only you can see your finances\n• Secure Django authentication\n• No data sharing";
    }
    
    // ===== ADD TRANSACTION HELP =====
    if (lowerMessage.includes('add transaction') || lowerMessage.includes('how to add')) {
        return `📝 **How to Add a Transaction:**

1. Click "Transactions" in the menu
2. Click "Add Transaction" button
3. Choose type (💰 Income or 💸 Expense)
4. Select category
5. Enter amount
6. Add description
7. Pick date
8. Click "Add"

💡 **Pro Tip:** Add expenses immediately after spending to track budgets accurately!`;
    }
    
    // ===== BUDGET HELP =====
    if (lowerMessage.includes('budget') || lowerMessage.includes('set budget')) {
        return `💰 **Setting a Budget:**

1. Go to Dashboard
2. Click "Set Budget"
3. Choose category
4. Enter monthly limit
5. Click "Save"

📊 **Alert Levels:**
• 🟢 Under 80% - All good
• 🟡 80-100% - Warning!
• 🔴 Over 100% - Alert!

You'll get instant notifications when reaching these limits!`;
    }
    
    // ===== DASHBOARD HELP =====
    if (lowerMessage.includes('dashboard')) {
        return `📊 **Dashboard Features:**

• **Top Cards:** Income, Expenses, Balance
• **Budget Alerts:** Red/Yellow warnings at top
• **Recent Transactions:** Last 5 entries
• **Budget Progress:** Visual bars with colors
• **Quick Actions:** Set budgets, add transactions

The colors tell you instantly if you're on track!`;
    }
    
    // ===== THANK YOU =====
    if (lowerMessage.includes('thank')) {
        return "You're welcome! 😊 Feel free to ask if you need anything else!";
    }
    
    // ===== BYE =====
    if (lowerMessage.includes('bye')) {
        return "Goodbye! 👋 Come back if you need more help!";
    }
    
    // ===== DEFAULT RESPONSE =====
    return "I'm here to help! Try asking about:\n\n" +
           "💰 **Money:** 'income vs expense', 'saving tips'\n" +
           "📊 **Budgets:** 'budget alerts', 'how budget work'\n" +
           "📝 **Actions:** 'add transaction', 'set budget'\n" +
           "❓ **Help:** 'features', 'start', 'privacy'\n\n" +
           "Or click any quick question below! 😊";
}

// ========== ORIGINAL FUNCTIONS ==========

// Format currency function
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// ========== DOCUMENT READY ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log("✅ Page loaded - Chatbot ready");
    
    // Auto-hide non-critical messages
    const alerts = document.querySelectorAll('.alert:not(.alert-danger):not(.alert-warning)');
    alerts.forEach(function(alert) {
        setTimeout(function() {
            alert.style.transition = 'opacity 0.5s';
            alert.style.opacity = '0';
            setTimeout(function() {
                if (alert.parentNode) {
                    alert.remove();
                }
            }, 500);
        }, 5000);
    });

    // Format currency inputs
    const currencyInputs = document.querySelectorAll('input[type="number"][step="0.01"]');
    currencyInputs.forEach(function(input) {
        input.addEventListener('blur', function() {
            if (this.value) {
                this.value = parseFloat(this.value).toFixed(2);
            }
        });
    });

    // Set default date
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(function(input) {
        if (!input.value) {
            const today = new Date().toISOString().split('T')[0];
            input.value = today;
        }
    });
    
    // Ensure chatbot button works
    const chatbotBtn = document.querySelector('.chatbot-btn');
    if (chatbotBtn) {
        // Remove any existing onclick to avoid double-firing
        chatbotBtn.onclick = null;
        // Add new click listener
        chatbotBtn.addEventListener('click', function(e) {
            e.preventDefault();
            toggleChatbot();
        });
    }
});

// Budget tooltip function (keep your existing code)
function showBudgetTooltip(event, category, spent, budget) {
    // Your existing tooltip code here
    console.log("Tooltip for:", category, spent, budget);
}

// Highlight overlimit budgets (keep your existing code)
function highlightOverlimitBudgets() {
    // Your existing highlight code here
    console.log("Highlighting overlimit budgets");
}