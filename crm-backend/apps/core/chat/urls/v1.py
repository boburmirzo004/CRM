from django.urls import path
from apps.core.chat.views.room import (
    ChatRoomListView, ChatRoomCreateView, ChatRoomDetailView,
    ChatRoomDeleteView, ChatRoomAddParticipantView,
    ChatRoomRemoveParticipantView
)
from apps.core.chat.views.message import MessageListView

urlpatterns = [
    path('rooms/', ChatRoomListView.as_view()),
    path('rooms/create/', ChatRoomCreateView.as_view()),
    path('rooms/<int:id>/', ChatRoomDetailView.as_view()),
    path('rooms/<int:id>/delete/', ChatRoomDeleteView.as_view()),
    path('rooms/<int:id>/add-participant/', ChatRoomAddParticipantView.as_view()),
    path('rooms/<int:id>/remove-participant/', ChatRoomRemoveParticipantView.as_view()),
    path('rooms/<int:id>/messages/', MessageListView.as_view()),
]
