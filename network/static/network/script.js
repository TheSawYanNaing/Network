document.addEventListener("DOMContentLoaded", function()
{
    load_view("post")

    // Selecting menu bar
    const menuBar = document.querySelector(".menu-bar")

    // Closing menu 
    document.addEventListener("click", function()
    {
        document.querySelector(".header-menu-container").classList.remove("show")
    })

    // Toggling menu
    menuBar.addEventListener("click", function(event)
    {
        event.stopPropagation()
        document.querySelector(".header-menu-container").classList.toggle("show")
    })

    const createBtn = document.querySelector(".new-post-btn")

    if (createBtn)
    {
        createBtn.addEventListener("click", () => load_view("new"))
    }

    // Selecing create form
    const createForm = document.querySelector(".create-form")

    // Adding submit event on making new post
    createForm.addEventListener("submit", function(event)
    {
        event.preventDefault()

        document.querySelector(".description-error").textContent = ""

        const formData = new FormData(createForm)

        const description = formData.get("description")

        if (!description.trim())
        {
            document.querySelector(".description-error").textContent = "This field is required"
            return
        }

        // Clearing input
        document.querySelector("#description").value = ""
        // Creating post
        createPost(description)
    })

    // Ading event on discard button
    document.querySelector(".post-discard-btn").addEventListener("click", function(event)
    {
        event.preventDefault()
        load_view("post")
    })
    // Selecing following nav
    const followingBtn = document.querySelector(".follow-post-btn")

    if(followingBtn)
    {
        followingBtn.addEventListener("click", function()
        {
            load_view("follow")
        })
    }

})

// Function for loading view
function load_view(type)
{
    if (type === "post")
    {
        document.querySelector("#create-post").style.display = "none"
        document.querySelector("#post-view").style.display = "block"
        document.querySelector("#profile-view").style.display = "none"
        document.querySelector("#follow-view").style.display = "none"
        document.querySelector("#edit-view").style.display = "none"
        viewPost()
        return
    }

    if (type === "new")
    {
        document.querySelector("#create-post").style.display = "block"
        document.querySelector("#post-view").style.display = "none"
        document.querySelector("#profile-view").style.display = "none"
        document.querySelector("#follow-view").style.display = "none"
        document.querySelector("#edit-view").style.display = "none"
        return
    }

    if (type === "follow")
    {
        document.querySelector("#create-post").style.display = "none"
        document.querySelector("#post-view").style.display = "none"
        document.querySelector("#profile-view").style.display = "none"
        document.querySelector("#follow-view").style.display = "block"
        document.querySelector("#edit-view").style.display = "none"
        getFollowingPost()
        return
    }

    if (type === "profile")
    {
        document.querySelector("#create-post").style.display = "none"
        document.querySelector("#post-view").style.display = "none"
        document.querySelector("#follow-view").style.display = "none"
        document.querySelector("#profile-view").style.display = "block"
        document.querySelector("#edit-view").style.display = "none"
        return
    }

    if (type === "edit")
    {
        document.querySelector("#create-post").style.display = "none"
        document.querySelector("#post-view").style.display = "none"
        document.querySelector("#follow-view").style.display = "none"
        document.querySelector("#profile-view").style.display = "none"
        document.querySelector("#edit-view").style.display = "block"
        return
    }
}

// Function for creating post
async function createPost(description)
{
    // Create post
    try
    {
        const response = await fetch("/create", {
            method : "POST",
            body : JSON.stringify({
                description : description
            })
        })

        if (response.ok)
        {
            load_view("post")
        }
    }

    catch(error)
    {
        console.log(error)
    }
}

// For Getting all the posts
async function viewPost(page = 1)
{
    try 
    {
        const response = await fetch(`/posts?page=${page}`)

        if (response.ok)
        {
            const data = await response.json()

            showPost(data)
        }
    }

    catch(error)
    {
        console.log(error)
    }
}

// For showing post
function showPost(data)
{   
    // Updating url
    const parent = document.querySelector("#post-view")

    // Clearing previous post
    parent.innerHTML = ""

    getPosts(parent, data.data)

    // Creating a ul
    const ul = document.createElement("ul")
    ul.className = "pagination"

    if (data.has_previous)
    {
        const prev = document.createElement("button")
        prev.textContent = "Previous"
        prev.onclick = () => {
            viewPost(data.current_page - 1)
        }

        ul.append(prev)
    }

    if (data.has_next)
    {
        const next = document.createElement("button")
        next.textContent = "Next"
        next.onclick = () => {
            viewPost(data.current_page + 1)
        }
        ul.append(next)
    }

    parent.append(ul)
}

// For Create comment
function createComment(comments)
{

    if (comments.length === 0)
    {
        return
    }
    // Create a div
    const div = document.createElement("div")
    div.className = "comment-container"

    for (const comment of comments)
    {   
        // Create a comment div
        const commentDiv = document.createElement("div")
        commentDiv.className = "comment"

        // Create a profile div
        const profile = document.createElement("div")
        profile.className = "profile"

        if (comment.writer.image)
        {
            profile.innerHTML = `
                <img src=${comment.writer.image} alt=${comment.writer.username} />
                <h4>${comment.writer.username}</h4>
            `
        }

        else 
        {
            profile.innerHTML = `
                <h4>${comment.writer.username}</h4>
            `
        }

        commentDiv.innerHTML = `
            <p>${comment.description}</p>
        `

        commentDiv.prepend(profile)

        div.append(commentDiv)
    }

    return div
}

// Function for showing profile
async function getProfile(id, page=1)
{
    try 
    {
        const response = await fetch(`/profile/${id}?page=${page}`)

        if (response.ok)
        {
            const data = await response.json()

            load_view("profile")
            showProfile(data)
        }
    }

    catch(error)
    {
        console.log(error)
    }
}

// Function for showing profile
function showProfile(data)
{

    console.log(data)
    const profileContainer = document.querySelector("#profile-view")

    profileContainer.innerHTML = ""

    // Create a profile div
    const profile = document.createElement("div")
    profile.className = "profile"

    if (data.image)
    {
        profile.innerHTML = `
            <img src=${data.image} alt=${data.username} />
            <h1>${data.username}</h1>
        `
    }

    else 
    {
        profile.innerHTML = `
            <button><i class="fa-solid fa-camera"></i></button>
            <h1>${data.username}</h1>
        `
    }

    profileContainer.append(profile)
    // For follwing
    if (!data.is_owner)
    {
        const button = document.createElement("button")
        button.className = "toggle-follow-btn"
        button.textContent = `${data.is_follower? "Unfollow" : "Follow"}`
        profileContainer.append(button)

        button.addEventListener("click", async function()
        {
            // Change text content 
            this.textContent = `${this.textContent === "Unfollow"? "Follow" : "Unfollow"}`

            // Update in database
            try 
            {
                const response = await fetch(`/follow/${data.id}`, {
                    "method" : "POST",
                    "body" : JSON.stringify({
                        "follow" : this.textContent === "Unfollow"
                    })
                })

                if (response.ok)
                {
                    getProfile(data.id)
                }
            }

            catch(error)
            {
                console.log(error)  
            }
        })
    }

    // Creating following, folower lists
    const followContainer = document.createElement("div")
    followContainer.className = "follow-container"
    followContainer.innerHTML = `
        <div class="following">
            <h5>Following</h5>
            <span>${data.following}</span>
        </div>

        <div class="follower">
            <h5>Follower</h5>
            <span>${data.follower}</span>
        </div>
    `

    profileContainer.append(followContainer)

    // Create a div for posts
    const postContainer = document.createElement("div")
    postContainer.className = "post-container"

    getPosts(postContainer, data.posts)

    profileContainer.append(postContainer)

    // Creating a navigation
    const ul = document.createElement("ul")
    ul.className = "pagination"

    if (data.has_previous)
    {
        const previous = document.createElement("button")
        previous.textContent = "Previous"
        previous.onclick = () => {
            getProfile(data.id, data.current_page - 1)
        }

        ul.append(previous)
    }

    if (data.has_next)
    {
        const next = document.createElement("button")
        next.textContent = "Next"
        next.onclick = () => {
            getProfile(data.id, data.current_page + 1)
        }

        ul.append(next)
    }

    const backButton = document.createElement("button")
    backButton.textContent = "<"
    backButton.className = "back-btn"
    backButton.addEventListener("click", () => load_view("post"))

    profileContainer.prepend(backButton)

    profileContainer.append(ul)

}

// Function for showing post
function getPosts(parent, iterable)
{
    for (const post of iterable)
    {   
        console.log(post)
        
        const commentContainer = createComment(post.comments)

        // Create a div for post
        const div = document.createElement("div")
        div.className = "post"

        // Creating a div for profile
        const profile = document.createElement("div")
        profile.className = "profile"

        // if image add image to profile else only show usernmae
        if (post.owner.image)
        {
            profile.innerHTML = `
                <div>
                    <img src=${post.owner.image} alt=${post.owner.username} />
                    <h3 onclick="getProfile(${post.owner.id})">${post.owner.username}</h3>
                </div>
                <span>${post.timestamp} ago</span>
            `
        }

        else 
        {
            profile.innerHTML = `
                <h3 onclick="getProfile(${post.owner.id})">${post.owner.username}</h3>
                <span>${post.timestamp} ago</span>
            `
        }

        // Create a like button
        const LikeButton = document.createElement("button")
        LikeButton.className = "like-btn"
        if (post.has_liked)
        {
            LikeButton.innerHTML = `<i class="fa-solid fa-heart"></i> <span>${post.like}</span>`
            LikeButton.dataset.isLiked = "true"
        }

        else 
        {
            LikeButton.innerHTML = `<i class="fa-regular fa-heart"></i> <span>${post.like}</span>`
            LikeButton.dataset.isLiked = "false"
        }

    

        // Create a comment button
        const commentButton = document.createElement("button")
        commentButton.className = "comment-btn"
        commentButton.innerHTML = `
            <i class="fa-regular fa-comment"></i>
            <span>${post.comments.length}</span>
        `

        // Adding event on commentButtn
        commentButton.addEventListener("click", function()
        {
            commentContainer.classList.toggle("show")
        })

        // Create a div for button
        const buttonContainer = document.createElement("div")
        buttonContainer.className = "button-container"

        buttonContainer.append(LikeButton)
        buttonContainer.append(commentButton)

        // Create a post
        div.innerHTML = `
            <p>${post.description}</p>
        `

        // Create a form for adding comment
        const form = document.createElement("form")
        form.className = "comment-form"
        form.innerHTML = `
            <input type="text" name="comment" id="comment" placeholder="Add a comment" />
            <button type="submit"><i class="fa-solid fa-paper-plane"></i></button>
        `

        // Adding submit event on comment-form
        form.addEventListener("submit", async function(event)
        {
            event.preventDefault() 

            // Getting form data
            const form = new FormData(this)
            const comment = form.get("comment")

            if (!comment || !comment.trim())
            {
                return 
            }

            // Creat a div that shows comment
            const commentDiv = document.createElement("div")
            commentDiv.className = "comment"
           
            // Creat a div for profile 
            const profileDiv = document.createElement("div")

            if (post.image)
            {
                profileDiv.innerHTML = `
                    <img src=${post.image} alt=${post.username}/>
                    <h4>${post.username}</h4>
                `
            }

            else 
            {
                profileDiv.innerHTML = `
                    <h4>${post.username}</h4>
                `
            }

            commentDiv.innerHTML = `
                <p>${comment}</p>
            `

            commentDiv.prepend(profileDiv)
            
            // Selecting span from commentBtn
            const span = commentButton.querySelector("span")
            span.textContent = parseInt(span.textContent) + 1

            // Removing value from input form
            this.querySelector("#comment").value = ""

            div.append(commentDiv)

            // Fetch data
            try 
            {
                const response = await fetch(`/comment/${post.id}`, {
                    "method" : "POST",
                    "body" : JSON.stringify({
                        "comment" : comment
                    })
                })

                if (response.ok)
                {
                    console.log(response)
                }
            }

            catch(error)
            {
                console.log(error)
            }
            
        })

        
        div.prepend(profile)
        div.append(buttonContainer)
        div.append(form)
        
        if (commentContainer)
        {
            div.append(commentContainer)
        }

        // Adding event on lick-btn
        LikeButton.onclick = async function()
        {
            const likeCount = parseInt(this.querySelector("span").textContent)
            // Check the situatin
            if (this.dataset.isLiked == "true")
            {
                console.log(this.dataset.isLiked)
                // remove like by 1 and update ui
                this.innerHTML = `<i class="fa-regular fa-heart"></i> <span>${likeCount - 1}</span>`

                // update dataset
                this.dataset.isLiked = "false"
            }

            else 
            {   
                // add like by 1 and update ui
                this.innerHTML = `<i class="fa-solid fa-heart"></i> <span>${likeCount + 1}</span>`

                // update dataset
                this.dataset.isLiked = "true" 
            }

            // fetch according to isLiked
            try 
            {
                const response = await fetch(`/like/${post.id}`, {
                    "method" : "POST",
                    "body" : JSON.stringify({
                        "is_liked" : this.dataset.isLiked === "true"
                    })
                })

                if (response.ok)
                {
                    console.log(response)
                }
            }

            catch(error)
            {
                console.log(error)
            }
        }

        if (post.is_owner)
        {
            // Create an edit button
            const edit = document.createElement("button")
            edit.className = "edit"
            edit.textContent = "Edit"
            div.append(edit)

            // Add click event on edit
            edit.onclick = () => {
                load_view("edit")
                showEditPage(post)
            }
        }

        parent.append(div)
    }
}

// Function for getting following post
async function getFollowingPost(page = 1)
{
    try 
    {
        const response = await fetch(`/follow?page=${page}`)

        if (response.ok)
        {
            const data = await response.json()
            showFollowPost(data)
        }
    }

    catch(error)
    {
        console.log(error)
    }
}

// Function for showing folloing post
function showFollowPost(data)
{
    const parent = document.querySelector("#follow-view")

    parent.innerHTML = ""

    getPosts(parent, data.data)

    // Creating a ul
    const ul = document.createElement("ul")
    ul.className = "pagination"

    if (data.has_previous)
    {
        const previous = document.createElement("button")
        previous.textContent = "Previous"
        previous.onclick = () => {
            getFollowingPost(data.current_page - 1)
        }

        ul.append(previous)
    }

    if (data.has_next)
    {
        const next = document.createElement("button")
        next.textContent = "Next"
        next.onclick =  () => {
            getFollowingPost(data.current_page + 1)
        }

        ul.append(next)
    }

    parent.append(ul)

    const backButton = document.createElement("button")
    backButton.textContent = "<"
    backButton.className = "back-btn"
    backButton.addEventListener("click", () => load_view("post"))
    parent.prepend(backButton)

}

// Function for showing edit page
function showEditPage(post)
{
    const parent = document.querySelector("#edit-view")
    parent.innerHTML = `
        <form class="edit-form">
            <textarea name="content" id="content" rows="5">${post.description}</textarea>
            <div>
                <button type="submit" class="save-btn">Save</button>
                <button class="discard-btn">Discard</button>
            </div>
        </form>
    `

    // Adding event on discradbtn
    document.querySelector(".discard-btn").addEventListener("click", function(event)
    {
        event.preventDefault()
        document.querySelector("#create-post").style.display = "none"
        document.querySelector("#post-view").style.display = "block"
        document.querySelector("#follow-view").style.display = "none"
        document.querySelector("#profile-view").style.display = "none"
        document.querySelector("#edit-view").style.display = "none"
    })

    // Adding event on savebtn
    document.querySelector(".edit-form").addEventListener("submit", async function(event)
    {
        event.preventDefault()

        // Getting form data
        const formData = new FormData(this)

        const content = formData.get("content")

        if (!content)
        {
            return
        }

        // try to update the data
        try 
        {
            const response = await fetch(`/edit/${post.id}`, {
                "method" : "PUT",
                "body" : JSON.stringify({
                    "content" : content
                })
            })

            if (response.ok)
            {
                load_view("post")
            }

            else 
            {
                return
            }
        }

        catch(error)
        {
            console.log(error)
        }
    })

    

}