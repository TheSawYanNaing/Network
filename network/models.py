from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    image = models.ImageField(upload_to='images/', blank=True)
    username = models.CharField(unique=False, null=False, blank=False)
    email = models.EmailField(unique=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

# Model for Post
class Post(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="posts")
    description = models.TextField()
    timestamp = models.DateTimeField()

# Model for Comments of the Post
class Comment(models.Model):
    writer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="comments")
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="comments")
    description = models.TextField()
    timestamp = models.DateTimeField()
    like = models.IntegerField(default=0)

# Model for Like
class Like(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="likes")
    giver = models.ForeignKey(User, on_delete=models.CASCADE, related_name="likes")

# Model for Follower
class Follow(models.Model):
    creator = models.ForeignKey(User, on_delete=models.CASCADE, related_name="followers")
    follower = models.ForeignKey(User, on_delete=models.CASCADE, related_name="following")