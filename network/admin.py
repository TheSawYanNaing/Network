from django.contrib import admin
from .models import User, Post, Comment, Like, Follow

# Admin model
class UserAdmin(admin.ModelAdmin):
    list_display = ("id", "username", "email")

class PostAdmin(admin.ModelAdmin):
    list_display = ("id","owner", "description", "timestamp")

class CommentAdmin(admin.ModelAdmin):
    list_display = ("id", "writer", "post", "description", "like")

class LikeAdmin(admin.ModelAdmin):
    list_display = ("id", "giver", "post")

class FollowAdmin(admin.ModelAdmin):
    list_display = ("id", "creator", "follower")
    
# Register your models here.
admin.site.register(User, UserAdmin)
admin.site.register(Post, PostAdmin)
admin.site.register(Comment, CommentAdmin)
admin.site.register(Like, LikeAdmin)
admin.site.register(Follow, FollowAdmin)