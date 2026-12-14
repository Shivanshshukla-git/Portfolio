const hamburger = document.querySelector("#hamburger");
const navLinks = document.querySelector("#navLinks");
const backToTop = document.querySelector("#back-to-top");
const sections = document.querySelectorAll("section[id]");
const navLinksLists = document.querySelectorAll("#navLinks a");
const formMessage = document.querySelector("#formMessage");
const form = document.querySelector("form");
const submitBtn = document.querySelector("#submit-btn");
const regexName = /^[a-zA-Z\s'-]{2,40}$/;
const usernameInp = document.querySelector("#fullName");
const emailInp = document.querySelector("#email");
const select = document.querySelector("#select");
const yourMsg = document.querySelector("#note");
const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let messageTimer;

const roleElement = document.querySelector(".role");
const roleText = "B.Tech CS Student · Frontend Developer";
let charIndex = 0;
const revealElements = document.querySelectorAll(".skill-card, .mini-card, .project, .about p, .skill-learning p, form");
const gotchaInp = document.querySelector("#gotcha");

hamburger.addEventListener("click", ()=>{
    navLinks.classList.toggle("active");
    hamburger.classList.toggle("open");
    const isOpen = navLinks.classList.contains("active");
    hamburger.setAttribute("aria-expanded", isOpen);
})
function closeMenu(){
    navLinks.classList.remove("active");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", false);
}

navLinks.addEventListener("click", (e)=>{
    if(e.target.tagName === "A"){
        closeMenu();
    }
})
document.addEventListener("click", (e)=>{
    if(!e.target.closest("header")){
        closeMenu();
    }
})
document.addEventListener("keydown", (e)=>{
    if(e.key === "Escape"){
        closeMenu();
    }
});

function setInitialActiveNav(){
    if(window.scrollY < 100){
        navLinksLists.forEach((link)=>{
            link.classList.remove("active-link");
        })
        navLinksLists[0].classList.add("active-link");
    };
}

window.addEventListener("scroll", ()=>{
    if(window.scrollY > 400){
        backToTop.classList.add("show");
    }
    else{
        backToTop.classList.remove("show");
    };

    setInitialActiveNav();

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 10 && sections.length>0){
        navLinksLists.forEach((link)=>{
            link.classList.remove("active-link");
        })
        navLinksLists[navLinksLists.length - 1].classList.add("active-link");
    }
})

const observer = new IntersectionObserver((entries, obj)=>{
    if(window.scrollY < 100) return;

    entries.forEach((entry)=>{
        if(entry.isIntersecting){
            const currentId = entry.target.getAttribute("id");
            navLinksLists.forEach((link)=>{
                link.classList.remove("active-link");

                if(link.getAttribute("href") === `#${currentId}`){
                    link.classList.add("active-link");
                }
            });
        }
    })
}, {threshold: 0.05, rootMargin: "-25% 0px -45% 0px"});

sections.forEach((section)=>{
    observer.observe(section);
})
setInitialActiveNav();

form.addEventListener("submit", async(e)=>{
    e.preventDefault();

    if (gotchaInp.value) return;

    const username = usernameInp.value.trim();
    const email = emailInp.value.trim();
    const selectValue = select.value;
    const noteMsg = yourMsg.value.trim();

    if(!regexName.test(username)){
        showMessage("Please enter a valid name (2–40 letters)", "error");
        return;
    }
    if(!regexEmail.test(email)){
        showMessage("Please enter a valid Email", "error");
        return;
    }
    if(!selectValue){
        showMessage("Please select a subject", "error");
        return;
    }
    if(!noteMsg){
        showMessage("Please Enter some Text", "error")
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    try{
        const res = await fetch("https://formspree.io/f/mkjbboql", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                name: username, 
                email: email, 
                subject: selectValue, 
                message: noteMsg,
                _gotcha: gotchaInp.value 
            })
        })

        if(!res.ok){
            throw new Error("Failed to send message. Please try again.");
        }

        const data = await res.json();

        showMessage("Message sent! Thanks for reaching out.", "success");

        form.reset();
    }
    catch(err){
        const isNetwork = err instanceof TypeError;
        showMessage(isNetwork ? "Network error. Check your connection." : err.message, "error");
    }
    finally{
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit";
    }
});

function showMessage(text, type){
    formMessage.textContent = text;
    formMessage.className = `form-message ${type}`;

    clearTimeout(messageTimer);

    messageTimer = setTimeout(()=>{
        formMessage.className = "form-message";
        formMessage.textContent = "";
    }, 5000);
}

function typeRole(){
    if(charIndex < roleText.length){
        roleElement.innerHTML = roleText.substring(0, charIndex + 1) + '<span class="cursor" aria-hidden="true">|</span>';
        charIndex++;
        setTimeout(typeRole, 55); 
    }
    else{
        roleElement.innerHTML = roleText + '<span class="cursor" aria-hidden="true">|</span>';
    }
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    roleElement.textContent = "";
    roleElement.setAttribute("aria-label", roleText);
    setTimeout(typeRole, 500);
}

const revealObserver = new IntersectionObserver((entries, obs)=>{
    entries.forEach((entry, index)=>{
        if(entry.isIntersecting){
            setTimeout(()=>{
                entry.target.classList.add("visible");
            }, index * 120);

            obs.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15,
    rootMargin: "0px 0px -40px 0px"
});

revealElements.forEach(el=>{
    el.classList.add("reveal");
    revealObserver.observe(el);
})