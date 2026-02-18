from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.db.models import Sum
from datetime import datetime
from .models import Transaction, Budget

# ========== PUBLIC PAGES ==========

def home(request):
    """Home page"""
    return render(request, 'finance/home.html')


def register(request):
    """User registration"""
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        email = request.POST['email']
        
        if User.objects.filter(username=username).exists():
            messages.error(request, 'Username already exists')
            return render(request, 'finance/register.html')
        
        user = User.objects.create_user(
            username=username,
            password=password,
            email=email
        )
        login(request, user)
        return redirect('dashboard')
    
    return render(request, 'finance/register.html')


def login_view(request):
    """User login"""
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request, username=username, password=password)
        
        if user:
            login(request, user)
            return redirect('dashboard')
        else:
            messages.error(request, 'Invalid credentials')
    
    return render(request, 'finance/login.html')


def logout_view(request):
    """User logout"""
    logout(request)
    return redirect('home')


# ========== PROTECTED PAGES ==========

@login_required
def dashboard(request):
    """Main dashboard with budget alerts"""
    # Get current date
    today = datetime.now()
    month_start = today.replace(day=1).date()
    current_month = today.strftime('%Y-%m')
    
    # Get all transactions for this month
    month_transactions = Transaction.objects.filter(
        user=request.user,
        date__gte=month_start
    )
    
    # Calculate totals
    total_income = month_transactions.filter(
        type='income'
    ).aggregate(Sum('amount'))['amount__sum'] or 0
    
    total_expense = month_transactions.filter(
        type='expense'
    ).aggregate(Sum('amount'))['amount__sum'] or 0
    
    # Get all budgets for current month
    budgets = Budget.objects.filter(
        user=request.user,
        month=current_month
    )
    
    # ===== BUDGET ALERT TRACKING =====
    overlimit_budgets = []
    warning_budgets = []
    budget_data = []
    
    # Clear previous budget-related messages to avoid duplicates
    storage = messages.get_messages(request)
    storage.used = True
    
    # Process each budget
    for budget in budgets:
        # Calculate EXPENSES only for this category
        spent = Transaction.objects.filter(
            user=request.user,
            category=budget.category,
            type='expense',
            date__gte=month_start
        ).aggregate(Sum('amount'))['amount__sum'] or 0
        
        # Calculate percentage
        if budget.amount > 0:
            percentage = (spent / budget.amount) * 100
            display_percentage = min(100, int(percentage))
        else:
            percentage = 0
            display_percentage = 0
        
        # Check budget status
        if percentage > 100:
            overlimit_budgets.append({
                'category': budget.category,
                'budget': budget.amount,
                'spent': spent,
                'overspent': spent - budget.amount,
                'percentage': percentage
            })
        elif percentage >= 80:
            warning_budgets.append({
                'category': budget.category,
                'budget': budget.amount,
                'spent': spent,
                'percentage': percentage,
                'remaining': budget.amount - spent
            })
        
        # Add to budget data
        budget_data.append({
            'category': budget.category,
            'budget': budget.amount,
            'spent': spent,
            'percentage': display_percentage,
            'is_over': percentage > 100,
            'is_warning': 80 <= percentage <= 100
        })
    
    # ===== SHOW ALERT MESSAGES =====
    # Show overlimit alerts (red)
    for budget in overlimit_budgets:
        messages.error(
            request,
            f"🚨 BUDGET OVERLIMIT: You've exceeded your {budget['category']} budget by ${budget['overspent']:.2f}! (Spent: ${budget['spent']:.2f} / Budget: ${budget['budget']:.2f})"
        )
    
    # Show warning alerts (yellow) - only if not already overlimit
    for budget in warning_budgets:
        if not any(b['category'] == budget['category'] for b in overlimit_budgets):
            messages.warning(
                request,
                f"⚠️ BUDGET WARNING: You've used {budget['percentage']:.1f}% of your {budget['category']} budget. Only ${budget['remaining']:.2f} left!"
            )
    
    # Show summary if multiple overlimit
    if len(overlimit_budgets) > 1:
        total_overspent = sum(b['overspent'] for b in overlimit_budgets)
        messages.error(
            request,
            f"🚨 You have {len(overlimit_budgets)} budgets over limit! Total overspent: ${total_overspent:.2f}"
        )
    
    # Get recent transactions (last 5)
    recent = Transaction.objects.filter(
        user=request.user
    ).order_by('-date', '-id')[:5]
    
    context = {
        'total_income': total_income,
        'total_expense': total_expense,
        'balance': total_income - total_expense,
        'budget_data': budget_data,
        'recent_transactions': recent,
        'overlimit_budgets': overlimit_budgets,
        'warning_budgets': warning_budgets,
        'has_overlimit': len(overlimit_budgets) > 0,
        'has_warning': len(warning_budgets) > 0,
        'current_month': today.strftime('%B %Y'),
    }
    
    return render(request, 'finance/dashboard.html', context)


@login_required
def transactions(request):
    """Handle transactions - ADDED DEBUG CODE"""
    if request.method == 'POST':
        # ===== DEBUG CODE START =====
        print("\n" + "="*60)
        print("🔍 DEBUG: Transaction Form Data Received")
        print("="*60)
        for key, value in request.POST.items():
            print(f"📌 {key:20} : {value}")
        print("="*60 + "\n")
        # ===== DEBUG CODE END =====
        
        try:
            # Get form data
            trans_type = request.POST.get('type')  # Using .get() to avoid errors
            category = request.POST.get('category')
            amount = request.POST.get('amount')
            description = request.POST.get('description')
            date = request.POST.get('date', datetime.now().date())
            
            # Debug: Show parsed values
            print(f"✅ Parsed - Type: {trans_type}, Category: {category}, Amount: ${amount}")
            
            # Validate data
            if not trans_type or not category or not amount:
                messages.error(request, 'Please fill all required fields')
                return redirect('transactions')
            
            # Convert amount to float
            try:
                amount = float(amount)
            except ValueError:
                messages.error(request, 'Invalid amount format')
                return redirect('transactions')
            
            # Create transaction
            transaction = Transaction.objects.create(
                user=request.user,
                type=trans_type,
                category=category,
                amount=amount,
                description=description,
                date=date
            )
            
            # Debug: Confirm creation
            print(f"✅ Transaction created: ID={transaction.id}, Type={transaction.type}")
            
            # Show success message
            messages.success(request, f'✅ {trans_type.title()} of ${amount:.2f} added successfully!')
            
            # Check if this transaction affects any budgets (if it's an expense)
            if trans_type == 'expense':
                check_budget_after_transaction(request, category, date)
            
        except Exception as e:
            print(f"❌ ERROR: {str(e)}")
            messages.error(request, f'Error: {str(e)}')
        
        return redirect('transactions')
    
    # GET request - show transactions
    filter_type = request.GET.get('type', 'all')
    
    # Get transactions
    transactions_list = Transaction.objects.filter(user=request.user)
    
    if filter_type != 'all':
        transactions_list = transactions_list.filter(type=filter_type)
    
    # Calculate totals
    total_income = transactions_list.filter(type='income').aggregate(Sum('amount'))['amount__sum'] or 0
    total_expense = transactions_list.filter(type='expense').aggregate(Sum('amount'))['amount__sum'] or 0
    
    context = {
        'transactions': transactions_list.order_by('-date', '-id'),
        'filter_type': filter_type,
        'total_income': total_income,
        'total_expense': total_expense,
        'balance': total_income - total_expense,
        'categories': ['Food', 'Rent', 'Salary', 'Shopping', 'Transport', 'Entertainment', 'Bills', 'Other'],
    }
    
    return render(request, 'finance/transactions.html', context)


def check_budget_after_transaction(request, category, transaction_date):
    """Check budget after adding expense - FIXED"""
    try:
        # Get current month
        current_month = datetime.now().strftime('%Y-%m')
        month_start = datetime.now().replace(day=1).date()
        
        # Check if there's a budget for this category this month
        try:
            budget = Budget.objects.get(
                user=request.user,
                category=category,
                month=current_month
            )
        except Budget.DoesNotExist:
            print(f"No budget found for {category}")
            return
        
        # Calculate total spent in this category this month
        total_spent = Transaction.objects.filter(
            user=request.user,
            category=category,
            type='expense',
            date__gte=month_start
        ).aggregate(Sum('amount'))['amount__sum'] or 0
        
        # Calculate percentage
        if budget.amount > 0:
            percentage = (total_spent / budget.amount) * 100
            
            print(f"Budget check - {category}: Spent ${total_spent:.2f}, Budget ${budget.amount:.2f}, {percentage:.1f}%")
            
            # Show instant alert if needed
            if percentage > 100:
                overspent = total_spent - budget.amount
                messages.error(
                    request,
                    f"🚨 INSTANT ALERT: This transaction exceeded your {category} budget by ${overspent:.2f}!"
                )
                print(f"🔴 OVERLIMIT: {category} - Over by ${overspent:.2f}")
            elif percentage >= 80:
                remaining = budget.amount - total_spent
                messages.warning(
                    request,
                    f"⚠️ BUDGET WARNING: You've now used {percentage:.1f}% of your {category} budget. Only ${remaining:.2f} left!"
                )
                print(f"🟡 WARNING: {category} - {percentage:.1f}% used, ${remaining:.2f} left")
        else:
            print(f"Budget amount is zero for {category}")
            
    except Exception as e:
        print(f"Error in budget check: {str(e)}")


@login_required
def delete_transaction(request, id):
    """Delete a transaction"""
    try:
        transaction = Transaction.objects.get(id=id, user=request.user)
        amount = transaction.amount
        trans_type = transaction.type
        category = transaction.category
        
        transaction.delete()
        messages.success(request, f'🗑️ {trans_type.title()} of ${amount:.2f} deleted!')
        
        # Re-check budget after deletion if it was an expense
        if trans_type == 'expense':
            check_budget_after_transaction(request, category, datetime.now().date())
            
    except Transaction.DoesNotExist:
        messages.error(request, 'Transaction not found')
    
    return redirect('transactions')


@login_required
def set_budget(request):
    """Set or update monthly budget"""
    if request.method == 'POST':
        try:
            current_month = datetime.now().strftime('%Y-%m')
            category = request.POST.get('category')
            amount = float(request.POST.get('amount', 0))
            
            if not category or amount <= 0:
                messages.error(request, 'Please enter valid category and amount')
                return redirect('dashboard')
            
            budget, created = Budget.objects.update_or_create(
                user=request.user,
                category=category,
                month=current_month,
                defaults={'amount': amount}
            )
            
            if created:
                messages.success(request, f'✅ Budget set for {category}: ${amount:.2f}')
            else:
                messages.success(request, f'✅ Budget updated for {category}: ${amount:.2f}')
            
            # Check current spending against new budget
            month_start = datetime.now().replace(day=1).date()
            total_spent = Transaction.objects.filter(
                user=request.user,
                category=category,
                type='expense',
                date__gte=month_start
            ).aggregate(Sum('amount'))['amount__sum'] or 0
            
            if total_spent > 0:
                percentage = (total_spent / amount) * 100
                if percentage > 100:
                    overspent = total_spent - amount
                    messages.error(
                        request,
                        f"🚨 You've already exceeded this budget by ${overspent:.2f}! Spent: ${total_spent:.2f}"
                    )
                elif percentage >= 80:
                    remaining = amount - total_spent
                    messages.warning(
                        request,
                        f"⚠️ You've already used {percentage:.1f}% of this budget. ${remaining:.2f} remaining"
                    )
                    
        except ValueError:
            messages.error(request, 'Invalid amount format')
        except Exception as e:
            messages.error(request, f'Error setting budget: {str(e)}')
    
    return redirect('dashboard')