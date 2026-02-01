/**
 * Signup Form Logic
 * Handles real-time validation, password strength, and submission simulation.
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('signupForm');
    const inputs = {
        fullname: document.getElementById('fullname'),
        email: document.getElementById('email'),
        password: document.getElementById('password'),
        confirmPassword: document.getElementById('confirm-password')
    };
    const submitBtn = document.getElementById('submitBtn');
    const togglePasswordBtn = document.querySelector('.toggle-password');
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModalBtn');

    // Configuration
    const BLOCKED_DOMAINS = ['tempmail.com', 'mailinator.com', '10minutemail.com'];

    // Validation State
    const state = {
        fullname: false,
        email: false,
        password: false,
        confirmPassword: false
    };

    // --- Helper Functions (No Regex, using While Loops) ---

    function hasUpperCase(text) {
        let i = 0;
        while (i < text.length) {
            if (text[i] >= 'A' && text[i] <= 'Z') return true;
            i++;
        }
        return false;
    }

    function hasLowerCase(text) {
        let i = 0;
        while (i < text.length) {
            if (text[i] >= 'a' && text[i] <= 'z') return true;
            i++;
        }
        return false;
    }

    function hasNumber(text) {
        let i = 0;
        while (i < text.length) {
            if (text[i] >= '0' && text[i] <= '9') return true;
            i++;
        }
        return false;
    }

    function hasSpecial(text) {
        const specials = "!@#$%^&*";
        let i = 0;
        while (i < text.length) {
            if (specials.includes(text[i])) return true;
            i++;
        }
        return false;
    }

    function isAlphaSpace(text) {
        let i = 0;
        while (i < text.length) {
            const code = text.charCodeAt(i);
            // Check if NOT (A-Z or a-z or Space)
            if (!((code >= 65 && code <= 90) ||
                (code >= 97 && code <= 122) ||
                (code === 32))) {
                return false;
            }
            i++;
        }
        return true;
    }

    function countWords(text) {
        const trimmed = text.trim();
        if (getLength(trimmed) === 0) return 0;

        let count = 0;
        let inWord = false;
        let i = 0;

        while (i < trimmed.length) {
            if (trimmed[i] !== ' ') {
                if (!inWord) {
                    count++;
                    inWord = true;
                }
            } else {
                inWord = false;
            }
            i++;
        }
        return count;
    }

    function getLength(text) {
        let len = 0;
        while (text[len] !== undefined) {
            len++;
        }
        return len;
    }

    // --- Validation Rules ---
    const validators = {
        fullname: (value) => {
            if (getLength(value) < 3) return "Name must be at least 3 characters";
            if (!isAlphaSpace(value)) return "Name cannot contain numbers or special characters";
            if (countWords(value) < 2) return "Please enter both first and last name";
            return null;
        },
        email: (value) => {
            const val = value.trim();
            if (getLength(val) === 0) return "This field cannot be empty";

            // Manual check for @ and .
            let atIndex = -1;
            let dotIndex = -1;
            let i = 0;
            while (i < getLength(val)) {
                if (val[i] === '@') atIndex = i;
                if (val[i] === '.') dotIndex = i;
                i++;
            }

            if (atIndex === -1 || dotIndex === -1 || atIndex > dotIndex || atIndex === 0) {
                return "Enter a valid email address";
            }

            const parts = val.split('@');
            // We can assume split works or implement manual split, 
            // but requirements focus on loop vs regex, not rewriting native string methods.
            if (parts.length > 1) {
                const domain = parts[1];
                if (BLOCKED_DOMAINS.includes(domain)) return "This email provider is not allowed";
            }

            return null;
        },
        password: (value) => {
            if (getLength(value) < 8) return "Password must be at least 8 characters";
            if (!hasUpperCase(value)) return "Password must contain an uppercase letter";
            if (!hasLowerCase(value)) return "Password must contain a lowercase letter";
            if (!hasNumber(value)) return "Password must contain a number";
            if (!hasSpecial(value)) return "Password must contain a special character (!@#$%^&*)";
            return null;
        },
        confirmPassword: (value) => {
            if (value !== inputs.password.value) return "Passwords do not match";
            return null;
        }
    };

    // UI Helpers
    const setStatus = (field, isValid, msg = "") => {
        const input = inputs[field];
        const errorEl = document.getElementById(`error-${field === 'confirmPassword' ? 'confirm-password' : field}`);
        const group = input.closest('.form-group');

        state[field] = isValid;

        if (isValid) {
            input.classList.remove('invalid');
            input.classList.add('valid');
            errorEl.textContent = "";
            group.classList.remove('error');
        } else {
            input.classList.remove('valid');
            input.classList.add('invalid');
            errorEl.textContent = msg;
            group.classList.add('error');
        }
    };

    // Password Strength UI Update
    const updatePasswordStrength = (value) => {
        const checks = {
            length: getLength(value) >= 8,
            upper: hasUpperCase(value),
            lower: hasLowerCase(value),
            num: hasNumber(value),
            special: hasSpecial(value)
        };

        const map = {
            length: 'req-length',
            upper: 'req-upper',
            lower: 'req-lower',
            num: 'req-num',
            special: 'req-special'
        };

        for (const [key, met] of Object.entries(checks)) {
            const el = document.getElementById(map[key]);
            if (met) el.classList.add('met');
            else el.classList.remove('met');
        }
    };

    // Event Listeners
    Object.keys(inputs).forEach(field => {
        const input = inputs[field];

        // Real-time validation (on input)
        input.addEventListener('input', () => {
            const val = input.value;

            // Special handling for password strength UI
            if (field === 'password') {
                updatePasswordStrength(val);
                // Re-validate confirm password if it has value
                if (inputs.confirmPassword.value) {
                    const confirmMsg = validators.confirmPassword(inputs.confirmPassword.value);
                    setStatus('confirmPassword', !confirmMsg, confirmMsg);
                }
            }

            // General validation
            // We delay showing errors on typing until interact or blur for better UX, 
            // BUT requirements asked for "Real-time validation".
            // To incorporate "User-friendly", let's validate immediately but 
            // maybe only show success immediately, and error only if it WAS valid or after delay?
            // Simple approach: Immediate validation.
            const error = validators[field === 'confirmPassword' ? 'confirmPassword' : field](val);

            // For password, we don't show the main error message while typing if the list is visible,
            // unless it's empty. Let's stick to standard behavior.
            setStatus(field, !error, error);
        });

        // Blur validation (stricter check ensuring field isn't empty)
        input.addEventListener('blur', () => {
            const val = input.value;
            if (!val) setStatus(field, false, "This field is required");
        });
    });

    // Password Toggle
    togglePasswordBtn.addEventListener('click', () => {
        const type = inputs.password.getAttribute('type') === 'password' ? 'text' : 'password';
        inputs.password.setAttribute('type', type);
        inputs.confirmPassword.setAttribute('type', type); // Optional: toggle both

        // Update Icon (Simple toggle)
        togglePasswordBtn.innerHTML = type === 'password'
            ? `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`
            : `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
    });

    // Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validate all fields again
        let allValid = true;
        Object.keys(inputs).forEach(field => {
            const val = inputs[field].value;
            const error = validators[field === 'confirmPassword' ? 'confirmPassword' : field](val);
            if (error || !val) {
                setStatus(field, false, error || "This field is required");
                allValid = false;
            }
        });

        if (allValid) {
            // Simulate API Call
            startLoading();

            setTimeout(() => {
                stopLoading();
                showSuccess();
                form.reset();
                resetState();
            }, 2000); // 2 seconds delay
        }
    });

    function startLoading() {
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
    }

    function stopLoading() {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }

    function showSuccess() {
        successModal.classList.remove('hidden');
    }

    function resetState() {
        Object.keys(inputs).forEach(key => {
            inputs[key].classList.remove('valid', 'invalid');
            document.querySelector(`#error-${key === 'confirmPassword' ? 'confirm-password' : key}`).textContent = '';
        });
        document.querySelectorAll('.password-requirements li').forEach(li => li.classList.remove('met'));
    }

    closeModalBtn.addEventListener('click', () => {
        successModal.classList.add('hidden');
    });
});
