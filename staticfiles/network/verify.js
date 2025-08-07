document.addEventListener("DOMContentLoaded", function()
{
    const verifyForm = document.querySelector(".verify-form")

    verifyForm.addEventListener("submit", function(event)
    {
        event.preventDefault()

        // Getting verify code
        let verifyCode = new FormData(verifyForm).get("verify")

        // Convert to number
        verifyCode = parseInt(verifyCode)

        if (!verifyCode)
        {
            document.querySelector(".verify-error").textContent = "Missing Verification Code"
            return
        }

        verifyForm.submit()
    })
})