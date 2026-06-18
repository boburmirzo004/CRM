import hashlib
import logging
import base64

from django.conf import settings
from django.utils import timezone
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView

from apps.core.payments.models import ClinicPayment
from apps.core.payments.serializers.payment import PaymeCallbackSerializer, ClickCallbackSerializer
from apps.education.payments.models import EduPayment
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)


def _find_payment(merchant_trans_id: str):
    """
    merchant_trans_id formatidan to'lovni topish.
    Format: clinic_{id}  yoki  edu_{id}
    """
    try:
        if merchant_trans_id.startswith('clinic_'):
            pid = int(merchant_trans_id.split('_', 1)[1])
            return ClinicPayment.objects.filter(id=pid).first()
        elif merchant_trans_id.startswith('edu_'):
            pid = int(merchant_trans_id.split('_', 1)[1])
            return EduPayment.objects.filter(id=pid).first()
    except (ValueError, IndexError):
        pass
    return None


# ────────────────────────────────────────────────────────────
# PAYME CALLBACK
# ────────────────────────────────────────────────────────────
class PaymeCallbackView(APIView):
    """POST /payments/payme/callback/"""
    permission_classes = [AllowAny]

    def _check_auth(self, request) -> bool:
        """Basic Auth: Payme_Id:Payme_Key"""
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if not auth_header.startswith('Basic '):
            return False
        try:
            decoded = base64.b64decode(auth_header[6:]).decode('utf-8')
            _, key = decoded.split(':', 1)
            return key == getattr(settings, 'PAYME_KEY', '')
        except Exception:
            return False

    def post(self, request):
        try:
            if not self._check_auth(request):
                return self._error(-32504, "Ruxsat yo'q")

            serializer = PaymeCallbackSerializer(data=request.data)
            if not serializer.is_valid():
                return self._error(-32600, "Noto'g'ri so'rov")

            method = serializer.validated_data['method']
            params = serializer.validated_data['params']
            req_id = serializer.validated_data['id']

            if method == 'CheckPerformTransaction':
                return self._check_perform(params, req_id)
            elif method == 'CreateTransaction':
                return self._create_transaction(params, req_id)
            elif method == 'PerformTransaction':
                return self._perform_transaction(params, req_id)
            elif method == 'CancelTransaction':
                return self._cancel_transaction(params, req_id)
            elif method == 'CheckTransaction':
                return self._check_transaction(params, req_id)
            else:
                return self._error(-32601, "Method topilmadi", req_id)

        except Exception as e:
            logger.error("PaymeCallbackView error", exc_info=True)
            return self._error(-32400, str(e))

    # ─── helpers ───────────────────────────────────────────────
    @staticmethod
    def _ok(result, req_id=None):
        from rest_framework.response import Response
        body = {"result": result}
        if req_id is not None:
            body["id"] = req_id
        return Response(body)

    @staticmethod
    def _error(code, message, req_id=None):
        from rest_framework.response import Response
        body = {"error": {"code": code, "message": message}}
        if req_id is not None:
            body["id"] = req_id
        return Response(body)

    # ─── methods ───────────────────────────────────────────────
    def _check_perform(self, params, req_id):
        merchant_trans_id = params.get('account', {}).get('order_id', '')
        payment = _find_payment(merchant_trans_id)
        if not payment:
            return self._error(-31050, "To'lov topilmadi", req_id)

        amount_tiyin = params.get('amount', 0)
        if abs(float(payment.amount) * 100 - float(amount_tiyin)) > 1:
            return self._error(-31001, "Summa mos emas", req_id)

        return self._ok({"allow": True}, req_id)

    def _create_transaction(self, params, req_id):
        merchant_trans_id = params.get('account', {}).get('order_id', '')
        payment = _find_payment(merchant_trans_id)
        if not payment:
            return self._error(-31050, "To'lov topilmadi", req_id)

        payme_time = params.get('time', int(timezone.now().timestamp() * 1000))
        payme_id = params.get('id', '')

        # Idempotency: bir tranzaksiya qayta kelsa
        meta = payment.meta or {}
        if payment.status == 'processing' and meta.get('payme_id') == payme_id:
            return self._ok({
                "create_time": meta.get('payme_create_time', 0),
                "transaction": str(payment.id),
                "state": 1,
            }, req_id)

        meta['payme_id'] = payme_id
        meta['payme_create_time'] = payme_time
        payment.meta = meta
        payment.status = 'processing'
        payment.save(update_fields=['meta', 'status'])

        return self._ok({
            "create_time": payme_time,
            "transaction": str(payment.id),
            "state": 1,
        }, req_id)

    def _perform_transaction(self, params, req_id):
        payme_id = params.get('id', '')
        payment = self._find_by_payme_id(payme_id)
        if not payment:
            return self._error(-31003, "Tranzaksiya topilmadi", req_id)

        # Idempotency: allaqachon to'langan bo'lsa qayta hisoblama
        if payment.status == 'paid':
            meta = payment.meta or {}
            return self._ok({
                "perform_time": meta.get('payme_perform_time', 0),
                "transaction": str(payment.id),
                "state": 2,
            }, req_id)

        # Bekor qilingan to'lovni perform qilib bo'lmaydi
        if payment.status == 'cancelled':
            return self._error(-31008, "To'lov bekor qilingan", req_id)

        perform_time = int(timezone.now().timestamp() * 1000)
        payment.status = 'paid'
        payment.paid_at = timezone.now()
        payment.transaction_id = payme_id

        meta = payment.meta or {}
        meta['payme_perform_time'] = perform_time
        payment.meta = meta
        payment.save(update_fields=['status', 'paid_at', 'transaction_id', 'meta'])

        return self._ok({
            "perform_time": perform_time,
            "transaction": str(payment.id),
            "state": 2,
        }, req_id)

    def _cancel_transaction(self, params, req_id):
        payme_id = params.get('id', '')
        payment = self._find_by_payme_id(payme_id)
        if not payment:
            return self._error(-31003, "Tranzaksiya topilmadi", req_id)

        # To'langan to'lovni bekor qilib bo'lmaydi
        if payment.status == 'paid':
            return self._error(-31007, "To'lov amalga oshirilgan, bekor qilib bo'lmaydi", req_id)

        # Idempotency: allaqachon bekor qilingan bo'lsa qayta hisoblama
        if payment.status == 'cancelled':
            meta = payment.meta or {}
            return self._ok({
                "cancel_time": meta.get('payme_cancel_time', 0),
                "transaction": str(payment.id),
                "state": -1,
            }, req_id)

        cancel_time = int(timezone.now().timestamp() * 1000)
        payment.status = 'cancelled'

        meta = payment.meta or {}
        meta['payme_cancel_time'] = cancel_time
        meta['payme_cancel_reason'] = params.get('reason', '')
        payment.meta = meta
        payment.save(update_fields=['status', 'meta'])

        return self._ok({
            "cancel_time": cancel_time,
            "transaction": str(payment.id),
            "state": -1,
        }, req_id)

    def _check_transaction(self, params, req_id):
        payme_id = params.get('id', '')
        payment = self._find_by_payme_id(payme_id)
        if not payment:
            return self._error(-31003, "Tranzaksiya topilmadi", req_id)

        state_map = {
            'pending': 1, 'processing': 1,
            'paid': 2,
            'cancelled': -1, 'refunded': -2,
        }
        meta = payment.meta or {}
        return self._ok({
            "create_time": meta.get('payme_create_time', 0),
            "perform_time": meta.get('payme_perform_time', 0),
            "cancel_time": meta.get('payme_cancel_time', 0),
            "transaction": str(payment.id),
            "state": state_map.get(payment.status, 1),
        }, req_id)

    @staticmethod
    def _find_by_payme_id(payme_id: str):
        """meta->payme_id orqali ClinicPayment yoki EduPayment topish"""
        payment = ClinicPayment.objects.filter(meta__payme_id=payme_id).first()
        if not payment:
            payment = EduPayment.objects.filter(meta__payme_id=payme_id).first()
        return payment


# ────────────────────────────────────────────────────────────
# CLICK CALLBACK
# ────────────────────────────────────────────────────────────
class ClickCallbackView(APIView):
    """POST /payments/click/callback/"""
    permission_classes = [AllowAny]

    def _verify_sign(self, data) -> bool:
        secret = getattr(settings, 'CLICK_SECRET_KEY', '')
        sign_string = "{}{}{}{}{}{}{}".format(
            data['click_trans_id'],
            data['service_id'],
            secret,
            data['merchant_trans_id'],
            data['amount'],
            data['action'],
            data['sign_time'],
        )
        expected = hashlib.md5(sign_string.encode('utf-8')).hexdigest()
        return expected == data['sign_string']

    def post(self, request):
        try:
            serializer = ClickCallbackSerializer(data=request.data)
            if not serializer.is_valid():
                return self._resp(error=-8, note="Noto'g'ri parametrlar")

            data = serializer.validated_data

            if not self._verify_sign(data):
                return self._resp(
                    click_trans_id=data['click_trans_id'],
                    merchant_trans_id=data['merchant_trans_id'],
                    error=-1,
                    note="SIGN_CHECK_FAILED"
                )

            merchant_trans_id = data['merchant_trans_id']
            payment = _find_payment(merchant_trans_id)

            if not payment:
                return self._resp(
                    click_trans_id=data['click_trans_id'],
                    merchant_trans_id=merchant_trans_id,
                    error=-5,
                    note="User does not exist"
                )

            action = data['action']

            if action == 0:
                # Amount tekshiruvi (amount manipulation himoyasi)
                if abs(float(payment.amount) - float(data['amount'])) > 1:
                    return self._resp(
                        click_trans_id=data['click_trans_id'],
                        merchant_trans_id=merchant_trans_id,
                        error=-2,
                        note="Incorrect parameter amount"
                    )
                return self._resp(
                    click_trans_id=data['click_trans_id'],
                    merchant_trans_id=merchant_trans_id,
                    error=0,
                    note="Success"
                )

            elif action == 1:
                # Replay attack himoyasi: allaqachon to'langan
                if payment.status == 'paid':
                    return self._resp(
                        click_trans_id=data['click_trans_id'],
                        merchant_trans_id=merchant_trans_id,
                        error=0,
                        note="Already paid"
                    )

                # Bekor qilingan to'lovni to'lab bo'lmaydi
                if payment.status == 'cancelled':
                    return self._resp(
                        click_trans_id=data['click_trans_id'],
                        merchant_trans_id=merchant_trans_id,
                        error=-4,
                        note="Already cancelled"
                    )

                # Amount tekshiruvi (amount manipulation himoyasi)
                if abs(float(payment.amount) - float(data['amount'])) > 1:
                    return self._resp(
                        click_trans_id=data['click_trans_id'],
                        merchant_trans_id=merchant_trans_id,
                        error=-2,
                        note="Incorrect parameter amount"
                    )

                # Complete — to'lovni amalga oshirish
                payment.status = 'paid'
                payment.paid_at = timezone.now()
                payment.transaction_id = data['click_trans_id']

                meta = payment.meta or {}
                meta['click_trans_id'] = data['click_trans_id']
                payment.meta = meta
                payment.save(update_fields=['status', 'paid_at', 'transaction_id', 'meta'])

                return self._resp(
                    click_trans_id=data['click_trans_id'],
                    merchant_trans_id=merchant_trans_id,
                    error=0,
                    note="Success"
                )
            else:
                return self._resp(
                    click_trans_id=data['click_trans_id'],
                    merchant_trans_id=merchant_trans_id,
                    error=-3,
                    note="Action not supported"
                )

        except Exception as e:
            logger.error("ClickCallbackView error", exc_info=True)
            return self._resp(error=-9, note=str(e))

    @staticmethod
    def _resp(click_trans_id=None, merchant_trans_id=None, error=0, note=""):
        from rest_framework.response import Response
        body = {"error": error, "error_note": note}
        if click_trans_id is not None:
            body["click_trans_id"] = click_trans_id
        if merchant_trans_id is not None:
            body["merchant_trans_id"] = merchant_trans_id
        return Response(body)
