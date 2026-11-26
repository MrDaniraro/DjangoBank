import threading
import time

from django.shortcuts import render, redirect
from django.db.models import Q
import hashlib
import crystalpayapi
from crystalpayapi import CrystalPayAPI, InvoiceType
from django.utils import timezone
from profile_user.models import Person
from transaction.models import Transaction, PayInfo
from django.contrib.auth.decorators import login_required


def balance(from_user):
    balance_plus = Transaction.objects.filter(to_user=from_user).all()
    balance_minus = Transaction.objects.filter(from_user=from_user).all()
    summ = 0
    for i in balance_plus:
        summ += i.amount7
    for i in balance_minus:
        summ -= i.amount
    return summ


def transaction_history(from_user):
    history = []
    all_operations = Transaction.objects.filter(
        Q(from_user=from_user) | Q(to_user=from_user)).order_by('-id').all()
    for transaction in all_operations:
        if len(history) < 5:
            history.append(transaction)
        else:
            break
    return history


@login_required
def transfer_view(request):
    if request.method == 'POST':
        phone = request.POST['phone']
        amount = request.POST['amount']
        amount = int(amount)
        if balance(request.user) > 0 and balance(request.user) - amount >= 0:
            to_user = Person.objects.get(phone=phone)
            from_user = request.user
            previous_hash = Transaction.objects.filter(
                Q(from_user=from_user) | Q(to_user=from_user)).all()
            last_transaction = len(previous_hash) - 1
            previous_hash = previous_hash[last_transaction]
            last_hash = previous_hash.hash
            current_datetime = timezone.now()
            text = f'{from_user}, {to_user}, {last_hash}, {amount}, {current_datetime.isoformat()}'
            new_hash = hashlib.sha256(text.encode())
            hex_digest = new_hash.hexdigest()
            Transaction.objects.create(from_user=from_user, to_user=to_user,
                                       amount=amount, time=current_datetime,
                                       hash=hex_digest)
    return render(request,
                  'transaction/transfer.html')


@login_required
def up_balance(request):
    cp = CrystalPayAPI('fintrustbank',
                       'e94d1b3ae63a7e19f35a98e086d288387bd9c078',
                       '08e731c7b952824626602e19f0e6f903d70511a8')
    if request.method == 'POST':
        amount = request.POST['amount']
        amount = int(amount)
        from_user = request.user
        invoice = cp.create_invoice(
            amount=amount,
            invoice_type=InvoiceType.PURCHASE,
            lifetime=15,
            description="Оплата товара")
        url = invoice['url']
        invoice_id = invoice['id']
        PayInfo.objects.create(to_user=from_user, crystal_pay_id=invoice_id,
                               amount=amount)

        return redirect(url)


def check_pay():
    cp = CrystalPayAPI('fintrustbank',
                       'e94d1b3ae63a7e19f35a98e086d288387bd9c078',
                       '08e731c7b952824626602e19f0e6f903d70511a8')
    while True:
        time.sleep(3)
        all_pay = PayInfo.objects.all()
        for pay in all_pay:
            status = cp.get_invoice(pay.crystal_pay_id)
            if status['state'] == 'payed':
                print(status)
                from_user = pay.to_user
                amount = pay.amount
                bank = Person.objects.get(id=1)
                previous_hash = Transaction.objects.filter(
                    Q(from_user=from_user) | Q(to_user=from_user)).all()
                last_transaction = len(previous_hash) - 1
                previous_hash = previous_hash[last_transaction]
                last_hash = previous_hash.hash
                current_datetime = timezone.now()
                text = f'{from_user}, {bank}, {last_hash}, {amount}, {current_datetime.isoformat()}'
                new_hash = hashlib.sha256(text.encode())
                hex_digest = new_hash.hexdigest()
                Transaction.objects.create(from_user=bank, to_user=from_user,
                                           amount=amount, time=current_datetime,
                                           hash=hex_digest)
                pay.delete()


@login_required
def withdraw_money(request):
    user = request.user
    if request.method == 'POST':
        amount = request.POST['amount']
        bank = Person.objects.get(id=1)
        previous_hash = Transaction.objects.filter(
            Q(from_user=user) | Q(to_user=user)).all()
        last_transaction = len(previous_hash) - 1
        previous_hash = previous_hash[last_transaction]
        last_hash = previous_hash.hash
        current_datetime = timezone.now()
        text = f'{user}, {bank}, {last_hash}, {amount}, {current_datetime.isoformat()}'
        new_hash = hashlib.sha256(text.encode())
        hex_digest = new_hash.hexdigest()
        Transaction.objects.create(from_user=user, to_user=bank,
                                   amount=amount, time=current_datetime,
                                   hash=hex_digest)
    context = {
        'summ': balance(user),
    }
    return render(request, 'transaction/withdraw_money.html', context)


thread = threading.Thread(target=check_pay)
thread.start()