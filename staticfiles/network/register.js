const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const USERNAME_REGEX = /^[a-zA-Z][a-zA-Z]{3,}[0-9]*$/;


document.addEventListener("DOMContentLoaded", function()
{   
    // Selecting the whole page 
    const registerPage = document.querySelector(".register")

    // Adding fading Animation
    registerPage.style.opacity = 1

    const registerForm = document.querySelector(".register-form")

    // Handling form submission
    registerForm.addEventListener("submit", function(event)
    {
        event.preventDefault()

        // Removing all text-content from form
        const oldSpans = document.querySelectorAll("span")

        oldSpans.forEach(function(oldSpan)
        {
            oldSpan.textContent = ""
        })

        // Getting form data
        const formData = new FormData(registerForm)

        // Getting username, email, password and confirm password
        const username = formData.get("username")
        const email = formData.get("email") 
        const password = formData.get("password") 
        const confirmPassword = formData.get("confirm_password") 

        if (!username || !USERNAME_REGEX.test(username))
        {
            document.querySelector(".username-error").textContent = "Username must start with a letter, be at least 5 characters long, and contain digits only at the end."
            return
        }

        if (!email)
        {
            document.querySelector(".email-error").textContent = "Invalid Email"
            return
        }

        if (!password || !PASSWORD_REGEX.test(password))
        {
            document.querySelector(".password-error").textContent = "Password must be at least 8 characters long and include at least one lowercase letter, one uppercase letter, one number, and one special character (@$!%*?&)."
            return
        }

        if (confirmPassword != password)
        {
            document.querySelector(".confirm-password-error").textContent = "Passwords must match"
            return
        }

        registerForm.submit()
    })

})