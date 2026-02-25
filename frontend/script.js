// Elements
const authForm = document.getElementById("authForm");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const message = document.getElementById("message");
const toggleMode = document.getElementById("toggleMode");
const toggleText = document.getElementById("toggleText");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");

let isLogin = true; 


fullName.style.display = "none";
confirmPassword.style.display = "none";

// Toggle between Login and Signup
toggleMode.addEventListener("click", () => {
    isLogin = !isLogin;

    formTitle.textContent = isLogin ? "Login" : "Sign Up";
    submitBtn.textContent = isLogin ? "Login" : "Create Account";
    toggleText.textContent = isLogin ? "Don't have an account?" : "Already have an account?";
    toggleMode.textContent = isLogin ? "Sign Up" : "Login";

    fullName.style.display = isLogin ? "none" : "block";
    confirmPassword.style.display = isLogin ? "none" : "block";

    message.textContent = "";
});

// Handle form submit
authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    message.textContent = "";

    if (isLogin) {
        // LOGIN
        if (!email.value || !password.value) {
            return message.textContent = "Please fill in all fields.";
        }

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.value,
                password: password.value
            });

            if (error) return message.textContent = error.message;

            // Save user info
            localStorage.setItem("userEmail", data.user.email);
            localStorage.setItem("userName", data.user.user_metadata?.full_name || data.user.email);

            // Redirect to POS
            window.location.href = "pos.html";

        } catch (err) {
            message.textContent = "Connection error. Please try again later.";
        }

    } else {
        // SIGNUP
        if (!fullName.value || !email.value || !password.value || !confirmPassword.value) {
            return message.textContent = "Please fill in all fields.";
        }

        if (password.value.length < 6) {
            return message.textContent = "Password must be at least 6 characters.";
        }

        if (password.value !== confirmPassword.value) {
            return message.textContent = "Passwords do not match.";
        }

        try {
            const { data, error } = await supabase.auth.signUp({
                email: email.value,
                password: password.value,
                options: {
                    data: { full_name: fullName.value }
                }
            });

            if (error) return message.textContent = error.message;

            // Save user info
            localStorage.setItem("userEmail", data.user.email);
            localStorage.setItem("userName", data.user.user_metadata?.full_name || data.user.email);

            // Redirect to POS
            window.location.href = "pos.html";

        } catch (err) {
            message.textContent = "Connection error. Please try again later.";
        }
    }
});

// Auto login if session exists
window.addEventListener("DOMContentLoaded", async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        localStorage.setItem("userEmail", session.user.email);
        localStorage.setItem("userName", session.user.user_metadata?.full_name || session.user.email);
        window.location.href = "pos.html";
    }
});