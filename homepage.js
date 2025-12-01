function bookRm(roomName) {
    try { localStorage.setItem("selectedRoom", roomName); } catch (e) { }

    alert("You selected: " + roomName + "\nRedirecting to booking page...");

    setTimeout(function () {
        window.location.href = "booking.html";
    }, 1000);
}

function reveal() {
    const reveals = document.querySelectorAll('.reveal');

    reveals.forEach(el => {
        const rect = el.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const revealPoint = windowHeight * 0.8;
        const hidePointTop = -100;
        const hidePointBottom = windowHeight + 100;

        if (rect.top < revealPoint && rect.bottom > 0) {
            el.classList.add('active');
        } else if (rect.top < hidePointTop || rect.top > hidePointBottom) {
            el.classList.remove('active');
        }
    });
}

window.addEventListener('scroll', reveal);
window.addEventListener('load', reveal);
