const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach(entry => {

            if(entry.isIntersecting){
                entry.target.classList.add("show");
            }

        });
    },
    {
        threshold: 0.15
    }
);

const animatedElements = document.querySelectorAll(
    ".value-card, .feature-card, .step-card, .stat-card, .preview-card"
);

animatedElements.forEach(element => {
    observer.observe(element);
});

const statNumbers = document.querySelectorAll(".stat-card h2");

function animateCounter(element){

    let text = element.textContent;

    let target = parseInt(text);

    if(isNaN(target)) return;

    let current = 0;

    let increment = Math.ceil(target / 40);

    const timer = setInterval(() => {

        current += increment;

        if(current >= target){

            current = target;

            if(text.includes("+")){
                element.textContent = target + "+";
            }
            else{
                element.textContent = target;
            }

            clearInterval(timer);
        }
        else{

            if(text.includes("+")){
                element.textContent = current + "+";
            }
            else{
                element.textContent = current;
            }

        }

    }, 25);
}

const statObserver = new IntersectionObserver(
    (entries) => {

        entries.forEach(entry => {

            if(entry.isIntersecting){

                animateCounter(
                    entry.target.querySelector("h2")
                );

                statObserver.unobserve(entry.target);
            }

        });

    },
    {
        threshold:0.4
    }
);

document.querySelectorAll(".stat-card").forEach(card => {
    statObserver.observe(card);
});

document.querySelectorAll(".btn-primary").forEach(button => {

    button.addEventListener("mouseenter", () => {

        button.style.transform = "translateY(-3px)";

    });

});

const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", () => {

    if(window.scrollY > 30){

        navbar.style.boxShadow =
        "0 10px 30px rgba(0,0,0,0.08)";
    }
    else{

        navbar.style.boxShadow = "none";
    }

});

const copyright =
document.querySelector(".copyright");

if(copyright){

    copyright.textContent =
    `© ${new Date().getFullYear()} LiveLocal`;

}


const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

document.querySelectorAll(".nav-item").forEach(link => {
    link.addEventListener("click", () => {
        sidebar.classList.remove("open");
    });
});