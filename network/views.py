from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db import IntegrityError
from django import forms
from django.http import HttpResponse, HttpResponseRedirect, JsonResponse
from django.shortcuts import render
from django.urls import reverse
from django.core.mail import send_mail
from django.views.decorators.csrf import csrf_exempt
from django.core.paginator import Paginator
import json


from datetime import datetime, timezone
from validate_email import validate_email
import re
from random import randint

from .models import User, Post, Follow, Like, Comment

from .helpers import getPost

# Regex
PASSWORD_REGEX = r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$"
USERNAME_REGEX = r"^[a-zA-Z][a-zA-Z]{3,}[0-9]*$"

# Form for registering
class RegisterForm(forms.Form):
    
    # username field
    username = forms.CharField(label="Username", widget=forms.TextInput(attrs={
        "class" : "username",
        "placeholder" : "eg.John Doe",
        "autocomplete" : "off"
    }))
    
    #email field
    email = forms.EmailField(label="Email", widget=forms.EmailInput(attrs={
        "class" : "email",
        "placeholder" : "eg.johndoe@gmail.com",
        "autocomplete" : "email"
    }))
    
    #password_field
    password = forms.CharField(label="Password", widget=forms.PasswordInput(attrs={
        "class" : "password",
        "placeholder" : "**********"
    }))
    
    #confirm_password field
    confirm_password = forms.CharField(label="Confirm Password", widget=forms.PasswordInput(attrs={
        "class" : "confirm-password",
        "placeholder" : "**********"
    }))
    
    #Validation function for username
    def clean_username(self):
        username = self.cleaned_data.get("username")
        if not re.match(USERNAME_REGEX, username):
            raise forms.ValidationError("Username must start with a letter, be at least 5 characters long, and contain digits only at the end.") 
        return username 
    
    #Validation function for email
    def clean_email(self):
        email = self.cleaned_data.get("email")
        if not validate_email(email):
            raise forms.ValidationError("Invalid Email")
        return email 
    
    #Validation for password
    def clean_password(self):
        password = self.cleaned_data.get("password")
        if not re.match(PASSWORD_REGEX, password):
            raise forms.ValidationError("Password must be at least 8 characters long and include at least one lowercase letter, one uppercase letter, one number, and one special character (@$!%*?&).")
        return password
    
    #Validation for confirm password
    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get("password")
        confirm_password = cleaned_data.get("confirm_password")
        
        if (password != confirm_password):
            self.add_error("confirm_password", "Passwords must match")
        return cleaned_data
        
# Form for Loggin
class LoginForm(forms.Form):
    
    # Email Field
    email = forms.EmailField(label="Email", widget=forms.EmailInput(attrs={
        "class" : "email",
        "placeholder" : "johndoe@gmail.com"
    }))
    
    # Password Field
    password = forms.CharField(label="Password", widget=forms.PasswordInput(attrs={
        "class" : "password",
        "placeholder" : "**********"
    }))
    
    # Validating email
    def clean_email(self):
        email = self.cleaned_data.get("email")
        
        if not validate_email(email):
            raise forms.ValidationError("Invalid Email")
        
        return email 

    # Validation for password
    def clean_password(self):
        password = self.cleaned_data.get("password")
        
        if not re.match(PASSWORD_REGEX, password):
            raise forms.ValidationError("Password must be at least 8 characters long and include at least one lowercase letter, one uppercase letter, one number, and one special character (@$!%*?&).")

        return password
    
def index(request):
    return render(request, "network/index.html")


def login_view(request):
    if request.method == "POST":

        form = LoginForm(request.POST)
        
        if form.is_valid():
            email = form.cleaned_data.get("email")
            password = form.cleaned_data.get("password")
            
            # Try to login the user
            user = authenticate(request, username=email, password=password)
            
            if user:
                login(request, user)
                return HttpResponseRedirect(reverse("index"))
            
            # if no user
            # store user email
            request.session["user_email"] = email 
            return render(request, "network/login.html", {
                "form" : form,
                "message" : "Invalid username or password"
            }) 
        
        return render(request, "network/login.html", {
            "form" : form
        })
        
    # for get method
    else:
        return render(request, "network/login.html", {
            "form" : LoginForm()
        })


def logout_view(request):
    logout(request)
    return HttpResponseRedirect(reverse("index"))


def register(request):
    if request.method == "POST":
        
        form = RegisterForm(request.POST)
        
        if form.is_valid():
            
            # Getting username,email password and confirm_password
            username = form.cleaned_data.get("username")
            email = form.cleaned_data.get("email")
            password = form.cleaned_data.get("password")
            
            # for already used email
            if User.objects.filter(email=email).exists():
                return render(request, "network/register.html", {
                    "form" : form,
                    "message" : "Email Already Exists"
                })
            
            # Get random code
            code = randint(100000, 999999)
            
            request.session["verification_code"] = code 
            request.session["user_info"] = {
                "username" : username,
                "email" : email,
                "password" : password
            }
            
            # send a verification code to user email
            send_mail(subject="Verification Code", message=f"{code}", from_email="thesawyannaing@gmail.com", recipient_list=[email], fail_silently=False )
            
            # Rendering the page
            return HttpResponseRedirect(reverse("verify"))
             
        # If validation fail show register page with unvalid data
        return render(request, "network/register.html", {
            "form" : form
        })

    else:
        return render(request, "network/register.html", {
            "form" : RegisterForm()
        })

# for verification
def verify(request):
    if request.method == "GET":
        return render(request, "network/verify.html")
    
    else:
        # getting user input
        code = request.POST.get("verify")
        
        try:
            code = int(code)
            
            if (code == request.session["verification_code"]):
                user_data = request.session["user_info"] 
                
                # create user
                user = User.objects.create_user(user_data["username"], user_data["email"], user_data["password"])
                user.save()
                
            else:
                return render(request, "network/verify.html", {
                    "verification_error" : "Invalid Verification Code"
                })
        except (IntegrityError, ValueError):
            return render(request, "network/verify.html", {
                "verification_error" : "Invalid Verification Code"
            })
        
        # if nothing goes wrong
        else:
            login(request, user)
            return HttpResponseRedirect(reverse("index"))
        

# For Verifying logging
def verify_login(request):
    if request.method == "GET":
        
        # Generate a random code
        code =randint(100000, 999999)
        
        request.session["verify_code"] = code 
        
        # sending email
        send_mail(subject="Verification Code", message=f"{code}", from_email="thesawyannaing@gmail.com", recipient_list=[request.session["user_email"]], fail_silently=False)
        return render(request, "network/verifyLogin.html", {
            "email" : request.session["user_email"]
        })
    
    # for post method
    else:
        # Getting user input
        email = request.POST.get("email")
        code = int(request.POST.get("code"))
        
        if (email == request.session["user_email"] and code == request.session["verify_code"]):
            user = User.objects.filter(email=email).first()
            
            if user:
                login(request, user)
                return HttpResponseRedirect(reverse("index"))
            
            else:
                return render(request, "network/verifyLogin.html", {
                    "message" : "There is no account assosiated with this email",
                    "email" : email
                })
        else:
            return render(request, "network/verifyLogin.html", {
                "message" : "Invalid Email or Code",
                "email" : email
            })
            
# For Creating a new post
@csrf_exempt
@login_required
def create(request):
    
    if request.method != "POST":
        return JsonResponse({
            "error" : "Post method required"
        }, status=400)
    
    print("reached")
    # for post method
    data = json.loads(request.body)
    
    description = data.get("description")
    timestamp = datetime.now(timezone.utc)
    
    # Create a Post
    post = Post(owner=request.user, description=description, timestamp=timestamp)
    post.save()
    
    return JsonResponse({
        "message" : "Post Successfully Created"
    }, status=201)
    
# for getting all the posts
def posts(request):
    
    # Getting all posts order by timestamp
    posts = Post.objects.all().order_by("-timestamp")
    
    # define how many rows per page
    paginator = Paginator(posts, 10)
    
    # Getting the page number from url by using get
    page_number = request.GET.get("page", 1)
    
    # Getting slice of data for the page_number
    page_obj = paginator.get_page(page_number)
    
    data = getPost(request, page_obj)
        
    return JsonResponse({
        "data" : data,
        "has_next" : page_obj.has_next(),
        "has_previous" : page_obj.has_previous(),
        "num_pages" : paginator.num_pages,
        "current_page" : page_obj.number
    })

# For Getting user info
def profile(request, id):
    
    user = User.objects.get(pk=id)
    
    posts = user.posts.all().order_by("-timestamp")
    
    # Defining how many rows per page
    paginator = Paginator(posts, 10)
    
    # Getting page number from url
    page_number = request.GET.get("page")
    
    # Getting related slice data
    page_obj = paginator.get_page(page_number)
    
    data = {
        "id" : id,
        "username" : user.username,
        "image" : user.image.url if user.image else None,
        "following" : user.following.count(),
        "follower" : user.followers.count(),
        "is_owner" : user == request.user,
        "is_follower" : Follow.objects.filter(creator=user, follower=request.user).exists(),
        "posts" : [],
        "has_previous" : page_obj.has_previous(),
        "has_next" : page_obj.has_next(),
        "current_page" : page_obj.number
    }
    
    
    data["posts"] = getPost(request, page_obj)
    
    
    return JsonResponse(data)

# for getting posts from the creator that request use follow
@login_required
def follow(request):
    
    # Getting creator that request user follow 
    creators = User.objects.filter(followers__follower=request.user)
    
    # Getting all the posts from creators
    posts = Post.objects.filter(owner__in = creators).order_by("-timestamp")
    
    # define how many row per page
    paginator = Paginator(posts, 10)
    
    # Get the page number from url
    page_number = request.GET.get("page")
    
    # Get the slice according to page_number
    page_obj = paginator.get_page(page_number)
    
    
    data = getPost(request, page_obj)
    
    return JsonResponse({
        "data" : data,
        "has_next" : page_obj.has_next(),
        "has_previous" : page_obj.has_previous(),
        "current_page" : page_obj.number
    })
    
    
# For Editing post
@csrf_exempt
@login_required
def edit(request, id):
    
    if request.method != "PUT":
        return JsonResponse({"error": "Put request required."}, status=400)
    
    # Getting post of id
    post = Post.objects.get(pk=id)
    
    # Check the owner is the one try to edit
    if (request.user != post.owner):
        return JsonResponse({"message" : "Invalid Request"}, status=403)
    
    data = json.loads(request.body)
    
    content = data.get("content")
    
    if not content or content.strip() == "":
        return JsonResponse({"message" : "Invalid Input"}, status = 403)
    
    post.description = content
    post.save()
    
    return JsonResponse({"message" : "Post Updated"}, status = 200)

# For toggling like
@csrf_exempt
@login_required
def like(request, id):
    
    if request.method != "POST":
        return JsonResponse({"error" : "Post method required"}, status=403)
    
    post = Post.objects.get(pk=id)
    
    # Getting user input
    data = json.loads(request.body)
    
    is_liked = data.get("is_liked")
    
    if is_liked:
        like = Like(post=post, giver=request.user)
        like.save()
    
    else:
        like = Like.objects.filter(post=post, giver=request.user).first()
        like.delete()
 
    return JsonResponse({"message" : "Successfully updated like"}, status=200)
        
        
# For creating comment
@csrf_exempt
@login_required
def comment(request, id):
    if request.method != "POST":
        return JsonResponse({"error" : "Post method required"}, status = 403)
    
    # Get post
    post = Post.objects.get(pk=id)
    
    # Get request data
    data = json.loads(request.body)
    
    # Get comment
    user_comment = data.get("comment")
    
    now = datetime.now(timezone.utc)
    
    # create comment
    comment = Comment(writer=request.user, post=post, description=user_comment, timestamp=now)
    comment.save()
    
    return JsonResponse({"message" : "Comment creat successfully"}, status=200)

# For following creator
@csrf_exempt
@login_required
def follow_creator(request, id):
    
    if request.method != "POST":
        return JsonResponse({"error" : "Post method required"}, status=403)
    
    # Getting creator
    user = User.objects.get(pk=id)
    
    # Getting user input data
    data = json.loads(request.body)
    
    is_follow = data.get("follow")
    
    if is_follow:
        follow_obj = Follow(creator=user, follower=request.user)
        follow_obj.save()
    else:
        follow_obj = Follow.objects.get(creator=user, follower=request.user)
        follow_obj.delete()
    
    return JsonResponse({"message" : "Follow updates successfully"}, status=200)