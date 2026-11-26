from django.urls import path
from transaction.views import transfer_view, up_balance, withdraw_money

urlpatterns = [
    path('transfer/', transfer_view, name='transfer'),
    path('up_balance/', up_balance, name='up_balance'),
    path('withdraw_money/', withdraw_money, name='withdraw_money'),
    ]