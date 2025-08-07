document.addEventListener("DOMContentLoaded", function()
{
    // Selecing form 
    const verifyForm = document.querySelector(".login-verify-form")

    const verifyPage = document.querySelector(".login-verify")

    verifyPage.style.opacity = 1

    verifyForm.addEventListener("submit", function(event)
    {
        event.preventDefault()

        // Getting form data
        const formData = new FormData(verifyForm)
        const email = formData.get("email")
        const code = formData.get("code")

        if (!email)
        {
            document.querySelector(".email-error").textContent = "Invalid Email"
            return 
        }

        if (!code || !parseInt(code))
        {
            document.querySelector(".code-error").textContent = "Invalid code"
            return 
        }

        verifyForm.submit()

    })
})