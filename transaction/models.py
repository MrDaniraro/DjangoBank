from django.db import models

from profile_user.models import Person


class Transaction(models.Model):
    from_user = models.ForeignKey(Person, on_delete=models.PROTECT,
                                  verbose_name='От кого',
                                  related_name='sender')
    to_user = models.ForeignKey(Person, on_delete=models.PROTECT,
                                verbose_name='Кому', related_name='recipient')
    amount = models.PositiveIntegerField(verbose_name='Сумма')
    time = models.DateTimeField(auto_now_add=True,
                                verbose_name='Дата транзакции')
    hash = models.CharField(max_length=128, verbose_name='Хеш транзакции')


class PayInfo(models.Model):
    to_user = models.ForeignKey(Person, on_delete=models.PROTECT,
                                verbose_name='Кому')
    amount = models.PositiveIntegerField(verbose_name='Сумма')
    crystal_pay_id = models.CharField(max_length=50)
