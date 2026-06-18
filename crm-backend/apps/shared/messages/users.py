from typing import Dict

from .types import MessageTemplate

USER_MESSAGES: Dict[str, MessageTemplate] = {
    "USER_NOT_FOUND": {
        "id": "USER_NOT_FOUND",
        "messages": {
            "en": "Invalid credentials. Please check your login details.",
            "uz": "Ushbu ma'lumotlar bo'yicha foydalanuvchi topilmadi.",
            "ru": "Неверные учетные данные. Пожалуйста, проверьте свои данные для входа.",
        },
        "status_code": 400
    },
    "USER_IS_NOT_ACTIVE": {
        "id": "USER_IS_NOT_ACTIVE",
        "messages": {
            "en": "User is not active.",
            "uz": "Faol foydalanuvchi emas.",
            "ru": "Пользователь неактивен.",
        },
        "status_code": 400
    },
    "TOKEN_GENERATING_ERROR": {
        "id": "TOKEN_GENERATING_ERROR",
        "messages": {
            "en": "Error happens while generating tokens.",
            "uz": "Token yaratishda xatolik yuz berdi.",
            "ru": "Ошибка возникает при генерации токенов.",
        },
        "status_code": 500
    },
    "INVALID_TOKEN": {
        "id": "INVALID_TOKEN",
        "messages": {
            "en": "Invalid token",
            "uz": "Token yaroqli emas.",
            "ru": "Недействительный токен",
        },
        "status_code": 500
    },
    "PHONE_NUMBER_EXIST_ERROR": {
        "id": "PHONE_NUMBER_EXIST_ERROR",
        "messages": {
            "en": "Phone number already exists",
            "uz": "Bu telefon raqami allaqachon mavjud",
            "ru": "Этот номер телефона уже существует",
        },
        "status_code": 400
    },
    "INVALID_PHONE_NUMBER_FORMAT": {
        "id": "INVALID_PHONE_NUMBER_FORMAT",
        "messages": {
            "en": "Invalid phone number format",
            "uz": "Noto'g'ri telefon raqami formati",
            "ru": "Неверный формат номера телефона",
        },
        "status_code": 400
    },
    "USER_REGISTERED_SUCCESSFULLY": {
        "id": "USER_REGISTERED_SUCCESSFULLY",
        "messages": {
            "en": "User registered successfully",
            "uz": "Foydalanuvchi muvaffaqiyatli ro'yxatdan o'tdi",
            "ru": "Пользователь успешно зарегистрирован",
        },
        "status_code": 201
    },
    "INVALID_LANGUAGE_TYPE": {
        "id": "INVALID_LANGUAGE_TYPE",
        "messages": {
            "en": "Invalid language type",
            "uz": "Noto'g'ri til tipi",
            "ru": "Неверный тип языка"
        },
        "status_code": 400
    },
    "PHONE_NUMBER_UNVERIFIED": {
        "id": "PHONE_NUMBER_UNVERIFIED",
        "messages": {
            "en": "No verification code found for this phone number.",
            "uz": "Ushbu telefon raqami uchun tasdiqlash kod topilmadi.",
            "ru": "Для этого номера телефона не найден код подтверждения.",
        },
        "status_code": 400
    },
    "INVALID_VERIFICATION_CODE": {
        "id": "INVALID_VERIFICATION_CODE",
        "messages": {
            "en": "Invalid verification code.",
            "uz": "Noto'g'ri tasdiqlash kod.",
            "ru": "Неверный код подтверждения.",
        },
        "status_code": 400
    },
    "VERIFICATION_CODE_EXPIRED": {
        "id": "VERIFICATION_CODE_EXPIRED",
        "messages": {
            "en": "Verification code has expired.",
            "uz": "Tasdiqlash kodining muddati tugagan.",
            "ru": "Срок действия кода подтверждения истек.",
        },
        "status_code": 400
    },

    "VERIFICATION_SUCCESSFUL": {
        "id": "VERIFICATION_SUCCESSFUL",
        "messages": {
            "en": "Verification successful.",
            "uz": "Tasdiqlash muvaffaqiyatli.",
            "ru": "Подтверждение успешно.",
        },
        "status_code": 200
    },
    "VERIFICATION_CODE_RESENT": {
        "id": "VERIFICATION_CODE_RESENT",
        "messages": {
            "en": "Verification code resent successfully.",
            "uz": "Tasdiqlash qaytadan jo'natildi.",
            "ru": "Код подтверждения успешно отправлен повторно.",
        },
        "status_code": 200
    },
    "INVALID_PASSWORD_ERROR": {
        "id": "INVALID_PASSWORD_ERROR",
        "messages": {
            "en": "Invalid password.",
            "uz": "Noto'g'ri parol.",
            "ru": "Неверный пароль.",
        },
        "status_code": 400
    },
    "LOGIN_SUCCESSFUL": {
        "id": "LOGIN_SUCCESSFUL",
        "messages": {
            "en": "Login successful.",
            "uz": "Kirish muvaffaqiyatli.",
            "ru": "Вход выполнен успешно.",
        },
        "status_code": 200
    },
    "VERIFICATION_CODE_SENT": {
        "id": "VERIFICATION_CODE_SENT",
        "messages": {
            "en": "Verification code sent successfully.",
            "uz": "Tasdiqlash kodi muvaffaqiyatli jo'natildi.",
            "ru": "Код подтверждения успешно отправлен.",
        },
        "status_code": 200
    },
}
