from django.contrib.auth import authenticate, login
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
from django.shortcuts import render
from django.contrib.auth.models import User
from transaction.views import balance, transaction_history

from profile_user.models import Person
from transaction.models import Transaction


def authorization_view(request):
    if request.method == 'POST':
        email = request.POST["email"]
        password = request.POST["password"]
        user = authenticate(request, email=email, password=password)
        if user is not None:
            login(request, user)
    return render(request, 'profile_user/authorization.html')


def registration_view(request):
    if request.method == 'POST':
        username = request.POST['username']
        lastname = request.POST['lastname']
        email = request.POST['email']
        phone = request.POST['phone']
        password = request.POST['password']
        password_replay = request.POST['passwordReplay']
        secret_word = request.POST['secretWord']
        if password == password_replay:
            person = Person.objects.create_user(username, email, password)
            person.last_name = lastname
            person.phone = phone
            person.secret_word = secret_word
            person.save()
            login(request, person)
            bank = Person.objects.get(id=1)
            Transaction.objects.create(from_user=bank, to_user=person,
                                       amount=0, hash='0' * 64)

        else:
            raise PermissionDenied

    return render(request, 'profile_user/registration.html')


@login_required(login_url='registration')
def profile(request):
    user = request.user
    context = {
        'user': user,
        'summ': balance(user),
        'history': transaction_history(user),
    }
    return render(request, 'profile_user/profile.html', context)


def transfer_view(request):
    return render(request,
                  'profile_user/../transaction/templates/transaction/transfer.html')


def up_balance_view(request):
    return render(request,
                  'profile_user/../transaction/templates/transaction/up_balance.html')


def withdraw_money(request):
    return render(request,
                  'profile_user/../transaction/templates/transaction/withdraw_money.html')
