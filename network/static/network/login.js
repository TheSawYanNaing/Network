const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;


document.addEventListener("DOMContentLoaded", function()
{
    // Selecing the whole login page
    const loginPage = document.querySelector(".login")

    loginPage.style.opacity = 1

    // Selecting form
    const loginForm = document.querySelector(".login-form")

    // Checking form validation on submit
    loginForm.addEventListener("submit", function(event)
    {
        event.preventDefault()

        // Removing old spans
        const oldSpans = document.querySelectorAll("span")
        oldSpans.forEach(function(oldSpan)
        {
            oldSpan.textContent = ""
        })

        // Getting form data
        const formData = new FormData(loginForm)
        const email = formData.get("email")
        const password = formData.get("password")

        if (!email)
        {
            document.querySelector(".email-error").textContent = "Invalid Email"
            return 
        }

        if (!PASSWORD_REGEX.test(password))
        {
            document.querySelector(".password-error").textContent = "Password must be at least 8 characters long and include at least one lowercase letter, one uppercase letter, one number, and one special character (@$!%*?&)."
            return
        }

        loginForm.submit()
    })

})
