from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async

class ChatConsumer(AsyncJsonWebsocketConsumer):
    """
    WebSocket URL: ws://sayt.uz/ws/chat/{room_id}/
    Query param: ?token=<JWT_access_token>
    """

    async def connect(self):
        """
        1. URL dan room_id ol
        2. Query param dan JWT token ol
        3. Tokeni tekshir — user ni aniqlash
        4. User xona a'zosimi tekshir
        5. Channel group ga qo'sh
        6. Accept
        Xato bo'lsa close(code=4001)
        """
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'chat_{self.room_id}'

        # JWT tekshiruv
        user = await self.get_user_from_token()
        if not user:
            await self.close(code=4001)
            return

        # Xona a'zosimi tekshir
        is_member = await self.check_room_membership(user, self.room_id)
        if not is_member:
            await self.close(code=4003)
            return

        self.user = user

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

        # Online bo'lganini xabarlash
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'user_online',
                'user_id': str(user.id),
                'user_name': user.get_full_name(),
            }
        )

    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    async def receive_json(self, content):
        """
        Xabar turlari:
          type=message → yangi xabar yuborish
          type=typing  → yozayapti ko'rsatish
          type=read    → xabarni o'qildi belgilash
        """
        msg_type = content.get('type')

        if msg_type == 'message':
            message_content = content.get('content', '').strip()
            reply_to_id = content.get('reply_to_id')

            if not message_content:
                return

            # DB ga saqlash
            message = await self.save_message(
                room_id=self.room_id,
                sender=self.user,
                content=message_content,
                reply_to_id=reply_to_id
            )

            # Xona a'zolariga yuborish
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'chat_message',
                    'message_id': str(message.id),
                    'content': message.content,
                    'sender_id': str(self.user.id),
                    'sender_name': self.user.get_full_name(),
                    'created_at': message.created_at.isoformat(),
                    'reply_to_id': str(reply_to_id) if reply_to_id else None,
                }
            )

        elif msg_type == 'typing':
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'user_typing',
                    'user_id': str(self.user.id),
                    'user_name': self.user.get_full_name(),
                }
            )

        elif msg_type == 'read':
            message_id = content.get('message_id')
            if message_id:
                await self.mark_as_read(message_id, self.user)
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        'type': 'message_read',
                        'message_id': str(message_id),
                        'user_id': str(self.user.id),
                    }
                )

    # ─── Event handlers ─────────────────────────────────
    async def chat_message(self, event):
        await self.send_json(event)

    async def user_typing(self, event):
        await self.send_json(event)

    async def message_read(self, event):
        await self.send_json(event)

    async def user_online(self, event):
        await self.send_json(event)

    # ─── DB helpers ─────────────────────────────────────
    @database_sync_to_async
    def get_user_from_token(self):
        """
        Query param dan token olish va tekshirish.
        TokenBlocklist da bormi tekshir.
        """
        try:
            from rest_framework_simplejwt.tokens import AccessToken
            from apps.core.users.models.users import User
            from apps.core.users.models.device import TokenBlocklist

            query_string = self.scope.get('query_string', b'').decode()
            params = dict(p.split('=') for p in query_string.split('&') if '=' in p)
            token_str = params.get('token', '')

            if not token_str:
                return None

            token = AccessToken(token_str)
            jti = token.get('jti')

            # Blacklist tekshiruvi
            if hasattr(TokenBlocklist, 'is_blocked') and TokenBlocklist.is_blocked(jti):
                return None
            elif hasattr(TokenBlocklist, 'objects') and TokenBlocklist.objects.filter(jti=jti).exists():
                return None

            user_id = token.get('user_id')
            return User.objects.get(id=user_id, is_active=True)
        except Exception:
            return None

    @database_sync_to_async
    def check_room_membership(self, user, room_id):
        from apps.core.chat.models.room import ChatRoom
        return ChatRoom.objects.filter(
            id=room_id,
            participants=user,
            is_active=True
        ).exists()

    @database_sync_to_async
    def save_message(self, room_id, sender, content, reply_to_id=None):
        from apps.core.chat.models.message import Message
        from apps.core.chat.models.room import ChatRoom
        room = ChatRoom.objects.get(id=room_id)
        return Message.objects.create(
            room=room,
            sender=sender,
            content=content,
            reply_to_id=reply_to_id,
            message_type='text'
        )

    @database_sync_to_async
    def mark_as_read(self, message_id, user):
        from django.utils import timezone
        from apps.core.chat.models.message import Message
        Message.objects.filter(
            id=message_id,
            is_read=False
        ).exclude(sender=user).update(
            is_read=True,
            read_at=timezone.now()
        )
