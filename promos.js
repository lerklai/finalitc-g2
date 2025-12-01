// ---------------- CODE GENERATION ----------------
function generateVoucherCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";

    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return code.slice(0,4) + "-" + code.slice(4,8);
}

// ---------------- STORING THE CODE ----------------
function purchaseProduct(name, type, value) {
    const code = generateVoucherCode();

    localStorage.setItem('appliedVoucher', JSON.stringify({ code, type, value }));

    document.getElementById("voucherCode").textContent = code;
    document.getElementById("voucherModal").style.display = "flex";

    console.log(`Voucher purchased: ${name}, DiscountType: ${type}, Value: ${value}`);
}

function closeVoucherModal() {
    document.getElementById("voucherModal").style.display = "none";
}

function goToBooking() {
    window.location.href = 'booking.html';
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
        }
        
        else if (rect.top < hidePointTop || rect.top > hidePointBottom) {
            el.classList.remove('active');
        }
    });
}

function selectProduct(name, price) {
    const product = {
        name: name,
        price: price
    };

    localStorage.setItem("selectedProduct", JSON.stringify(product));

    window.location.href = "booking.html";
}

window.addEventListener('scroll', reveal);
window.addEventListener('load', reveal);