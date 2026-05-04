import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from .models import Message, Attachment, MessageStatus
from chats.models import Chat, ChatMember
from accounts.models import User

User = get_user_model()

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.chat_id = self.scope['url_route']['kwargs']['chat_id']
        self.room_group_name = f'chat_{self.chat_id}'

        # Проверяем, является ли пользователь участником чата
        user = self.scope['user']
        if not user.is_authenticated:
            await self.close()
            return

        if not await self.is_chat_member(user, self.chat_id):
            await self.close()
            return

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        data = json.loads(text_data)
        event_type = data.get('type')
        user = self.scope['user']

        if event_type == 'new_message':
            # Сохраняем сообщение в БД
            message = await self.save_message(
                chat_id=self.chat_id,
                sender=user,
                encrypted_content=data['encrypted_content'],
                encryption_nonce=data.get('encryption_nonce')
            )
            # Рассылаем всем участникам
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'chat_message',
                    'message': {
                        'id': message.id,
                        'sender': {
                            'id': user.id,
                            'username': user.username,
                        },
                        'encrypted_content': message.encrypted_content,
                        'encryption_nonce': message.encryption_nonce,
                        'created_at': message.created_at.isoformat(),
                        'is_edited': message.is_edited,
                        'is_deleted': message.is_deleted,
                    }
                }
            )
        elif event_type == 'typing':
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'typing_indicator',
                    'user_id': user.id,
                    'is_typing': data['is_typing']
                }
            )
        # Можно добавить обработку редактирования/удаления

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'new_message',
            'message': event['message']
        }))

    async def typing_indicator(self, event):
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user_id': event['user_id'],
            'is_typing': event['is_typing']
        }))

    @database_sync_to_async
    def is_chat_member(self, user, chat_id):
        return ChatMember.objects.filter(user=user, chat_id=chat_id).exists()

    @database_sync_to_async
    def save_message(self, chat_id, sender, encrypted_content, encryption_nonce):
        chat = Chat.objects.get(id=chat_id)
        message = Message.objects.create(
            chat=chat,
            sender=sender,
            encrypted_content=encrypted_content,
            encryption_nonce=encryption_nonce
        )
        # Создаём статусы для всех участников, кроме отправителя
        members = ChatMember.objects.filter(chat=chat).exclude(user=sender)
        for member in members:
            MessageStatus.objects.create(message=message, user=member.user, status='sent')
        # Для отправителя сразу 'sent'
        MessageStatus.objects.create(message=message, user=sender, status='sent')
        return message