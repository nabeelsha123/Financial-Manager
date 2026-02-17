from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.db.models import Sum
from datetime import datetime
from .models import Transaction, Budget

def home(request):
    return render(request, 'finance/home.html')

def register(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        email = request.POST['email']
        
        if User.objects.filter(username=username).exists():
            messages.error(request, 'Username already exists')
            return render(request, 'finance/register.html')
        
        user = User.objects.create_user(username=username, password=password, email=email)
        login(request, user)
        return redirect('dashboard')
    
    return render(request, 'finance/register.html')

def login_view(request):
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
    logout(request)
    return redirect('home')

@login_required
def dashboard(request):
    today = datetime.now()
    month_start = today.replace(day=1).date()
    
    transactions = Transaction.objects.filter(user=request.user, date__gte=month_start)
    total_income = transactions.filter(type='income').aggregate(Sum('amount'))['amount__sum'] or 0
    total_expense = transactions.filter(type='expense').aggregate(Sum('amount'))['amount__sum'] or 0
    
    current_month = today.strftime('%Y-%m')
    budgets = Budget.objects.filter(user=request.user, month=current_month)
    
    budget_data = []
    for budget in budgets:
        spent = Transaction.objects.filter(
            user=request.user, 
            category=budget.category,
            type='expense',
            date__gte=month_start
        ).aggregate(Sum('amount'))['amount__sum'] or 0
        
        budget_data.append({
            'category': budget.category,
            'budget': budget.amount,
            'spent': spent,
            'percentage': min(100, int((spent / budget.amount) * 100)) if budget.amount > 0 else 0
        })
    
    recent = Transaction.objects.filter(user=request.user).order_by('-date')[:5]
    
    context = {
        'total_income': total_income,
        'total_expense': total_expense,
        'balance': total_income - total_expense,
        'budget_data': budget_data,
        'recent_transactions': recent,
    }
    return render(request, 'finance/dashboard.html', context)

@login_required
def transactions(request):
    if request.method == 'POST':
        Transaction.objects.create(
            user=request.user,
            type=request.POST['type'],
            category=request.POST['category'],
            amount=request.POST['amount'],
            description=request.POST['description'],
            date=request.POST.get('date', datetime.now().date())
        )
        messages.success(request, 'Transaction added successfully!')
        return redirect('transactions')
    
    filter_type = request.GET.get('type', 'all')
    transactions_list = Transaction.objects.filter(user=request.user)
    
    if filter_type != 'all':
        transactions_list = transactions_list.filter(type=filter_type)
    
    context = {
        'transactions': transactions_list.order_by('-date'),
        'filter_type': filter_type,
        'categories': ['Food', 'Rent', 'Salary', 'Shopping', 'Transport', 'Entertainment', 'Bills', 'Other']
    }
    return render(request, 'finance/transactions.html', context)

@login_required
def delete_transaction(request, id):
    Transaction.objects.get(id=id, user=request.user).delete()
    messages.success(request, 'Transaction deleted!')
    return redirect('transactions')

@login_required
def set_budget(request):
    if request.method == 'POST':
        current_month = datetime.now().strftime('%Y-%m')
        Budget.objects.update_or_create(
            user=request.user,
            category=request.POST['category'],
            month=current_month,
            defaults={'amount': request.POST['amount']}
        )
        messages.success(request, 'Budget set successfully!')
    return redirect('dashboard')