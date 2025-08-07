
from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),
    path("verify", views.verify, name="verify"),
    path("verifyLogin", views.verify_login, name="verify_login"),
    path("create", views.create, name="create"),
    path("posts", views.posts, name="posts"),
    path("profile/<int:id>", views.profile, name="profile"),
    path("follow", views.follow, name="follow"),
    path("edit/<int:id>", views.edit, name="edit"),
    path("like/<int:id>", views.like, name="like"),
    path("comment/<int:id>", views.comment, name="comment"),
    path("follow/<int:id>", views.follow_creator, name="followCreator")
]
