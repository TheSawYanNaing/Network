from datetime import datetime,timezone
from .models import Like 

# Function for calculation timestamp
def calculate_time(seconds):
        
    if seconds >= 31536000:
        timestamp = f"{seconds // 31536000}years"
    
    elif seconds >= 2592000:
        timestamp = f"{seconds // 2592000}months"
    
    elif seconds >= 86400:
        timestamp = f"{seconds // 86400}days"
    
    elif seconds >= 3600:
        timestamp = f"{seconds // 3600}hours"
    
    elif seconds >= 60:
        timestamp = f"{seconds // 60}mins"
    
    else:
        timestamp = f"{seconds}sec"
    
    return timestamp

# Function for getting post reletd data
def getPost(request, iterable):
    data = []
    # Looping each post and added to data
    for post in iterable:
        
        # Calculate how long the post is posted
        now = datetime.now(timezone.utc)
        diff = now - post.timestamp 
        seconds = int(diff.total_seconds())
                
        timestamp = calculate_time(seconds)
        
        post_data = {
            "id" : post.id,
            "description" : post.description,
            "owner" : {
                "id" : post.owner.id,
                "username" : post.owner.username,
                "image" : post.owner.image.url if post.owner.image else None
            },
            "is_owner" : request.user == post.owner,
            "like" : post.likes.count(),
            "username" : request.user.username,
            "image" : request.user.image.url if request.user.image else None,
            "has_liked" : Like.objects.filter(post=post, giver=request.user).exists(),
            "timestamp" : timestamp,
            "comments" : []
        }
        
        # Getting all comments
        for comment in post.comments.all().order_by("-timestamp"):
            
            timestamp = now - comment.timestamp 
            timestamp = calculate_time(int(timestamp.total_seconds()))
            comment = {
                "id" : comment.id,
                "writer" : {
                    "username" : comment.writer.username,
                    "image" : comment.writer.image.url if comment.writer.image else None
                },
                "description" : comment.description,
                "timestamp" : timestamp
            }
            
            post_data["comments"].append(comment)
            
        data.append(post_data)
        
    return data