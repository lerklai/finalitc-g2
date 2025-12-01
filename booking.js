// ---------------- PREFILL SELECTED ROOM ----------------
(function prefillSelectedRoom() {
    try {
        const selected = localStorage.getItem("selectedRoom");
        if (!selected) return;

        const possibleIds = ['roomSelect', 'room', 'selection', 'roomtype'];
        for (let id of possibleIds) {
            const el = document.getElementById(id);
            if (!el) continue;

            if (el.tagName === 'SELECT') {
                for (let i = 0; i < el.options.length; i++) {
                    const opt = el.options[i];
                    if (
                        (opt.value && opt.value.toLowerCase() === selected.toLowerCase()) ||
                        (opt.text && opt.text.toLowerCase().includes(selected.toLowerCase()))
                    ) {
                        el.selectedIndex = i;
                        el.dispatchEvent(new Event('change', { bubbles: true }));
                        return;
                    }
                }
            } else if (el.tagName === 'INPUT') {
                el.value = selected;
                el.dispatchEvent(new Event('input', { bubbles: true }));
                return;
            }
        }
    } catch (e) {
        console.warn('Prefill room failed:', e);
    }
})();

// ---------------- ELEMENTS ----------------
const roomSelect = document.getElementById('roomSelect');
const checkin = document.getElementById('checkin');
const checkout = document.getElementById('checkout');
const nightsInput = document.getElementById('nights');
const totalOutput = document.getElementById('total');

const fullname = document.getElementById('fullname');
const phone = document.getElementById('phone');
const email = document.getElementById('email');
const guests = document.getElementById('guests');
const voucherInputField = document.getElementById('voucherInput');

const bookingForm = document.getElementById('bookingForm');
const resultBox = document.getElementById('resultBox');

const addonCheckboxes = document.querySelectorAll('.addon'); 

// ---------------- HELPERS ----------------
function formatPHP(n) {
    return '₱' + Number(n).toLocaleString('en-PH');
}

function computeNightsFromDates() {
    if (!checkin.value || !checkout.value) return null;
    const inDate = new Date(checkin.value);
    const outDate = new Date(checkout.value);

    inDate.setHours(0,0,0,0);
    outDate.setHours(0,0,0,0);

    const diff = (outDate - inDate) / (1000 * 60 * 60 * 24);
    if (isNaN(diff) || diff < 1) return null;
    return Math.floor(diff);
}

// ---------------- UPDATE TOTAL ----------------
function updateNightsAndTotal() {
    const price = parseInt(roomSelect.options[roomSelect.selectedIndex]?.getAttribute('data-price')) || 0;
    const nights = computeNightsFromDates() || Math.max(Number(nightsInput.value) || 1, 1);
    nightsInput.value = nights;

    let total = price * nights;
    let discountAmount = 0;

    // ---- VOUCHER ----
    let voucher = JSON.parse(localStorage.getItem('appliedVoucher'));
    if (voucher && voucherInputField && voucherInputField.value.trim() !== '') {
        if (voucher.type === "percent") {
            discountAmount = total * (voucher.value / 100);
        } else if (voucher.type === "fixed") {
            discountAmount = voucher.value;
        }
        total -= discountAmount;
        if (total < 0) total = 0;
    } else {
        voucher = null;
    }

    // ---- ADD-ONS ----
    let addonsTotal = 0;
    let selectedAddons = [];

    addonCheckboxes.forEach(cb => {
        if (cb.checked) {
            const price = parseInt(cb.getAttribute("data-price")) || 0;
            addonsTotal += price;
            selectedAddons.push({ name: cb.value, price });
        }
    });

    total += addonsTotal;

    if (totalOutput) totalOutput.value = formatPHP(total);

    return {
        total, discountAmount,
        price, nights,
        addonsTotal, selectedAddons,
        voucher
    };
}

// ---------------- VOUCHER PREFILL ----------------
(function prefillVoucher() {
    const voucher = JSON.parse(localStorage.getItem('appliedVoucher'));
    if (voucher && voucherInputField) {
        voucherInputField.value = voucher.code;
    }
})();

// ---------------- RESET VOUCHER ON ROOM CHANGE ----------------
if (roomSelect) {
    roomSelect.addEventListener('change', () => {
        localStorage.removeItem('appliedVoucher');
        if (voucherInputField) voucherInputField.value = '';
        updateNightsAndTotal();
    });
}

// ---------------- EVENT LISTENERS ----------------
if (roomSelect) roomSelect.addEventListener('change', updateNightsAndTotal);
if (checkin) checkin.addEventListener('change', updateNightsAndTotal);
if (checkout) checkout.addEventListener('change', updateNightsAndTotal);
if (nightsInput) nightsInput.addEventListener('input', updateNightsAndTotal);
addonCheckboxes.forEach(cb => cb.addEventListener('change', updateNightsAndTotal));

// ---------------- SUBMIT ----------------
bookingForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const nights = computeNightsFromDates();
    if (!roomSelect.value || !fullname.value.trim() || !phone.value.trim() || !email.value.trim() || !nights) {
        alert("Please fill all required fields.");
        return;
    }

    const { total, discountAmount, price, nights: nightsFinal, addonsTotal, selectedAddons, voucher } = updateNightsAndTotal();

    const roomText = roomSelect.options[roomSelect.selectedIndex]?.text || roomSelect.value;

    let addonsText = "";
    if (selectedAddons.length > 0) {
        addonsText = `<div><strong>Add-ons:</strong></div>`;
        selectedAddons.forEach(a => {
            addonsText += `<div>• ${a.name}: +${formatPHP(a.price)}</div>`;
        });
        addonsText += `<div><strong>Add-ons Total:</strong> +${formatPHP(addonsTotal)}</div>`;
    }

    let voucherText = "";
    if (voucher) {
        voucherText = `
            <div><strong>Voucher Applied:</strong> ${voucher.code}</div>
            <div><strong>Voucher Discount:</strong> -${formatPHP(discountAmount)}</div>
        `;
    }

    resultBox.hidden = false;
    resultBox.style.display = "block";

    resultBox.innerHTML = `
        <strong>Booking Confirmed!</strong>
        <div style="margin-top:10px;">
            <div><strong>Name:</strong> ${fullname.value}</div>
            <div><strong>Phone:</strong> ${phone.value}</div>
            <div><strong>Email:</strong> ${email.value}</div>

            <div><strong>Room:</strong> ${roomText}</div>
            <div><strong>Nights:</strong> ${nightsFinal}</div>

            <div><strong>Room Total:</strong> ${formatPHP(price * nightsFinal)}</div>

            ${addonsText}
            ${voucherText}

            <div style="margin-top:8px;"><strong>Final Total:</strong> ${formatPHP(total)}</div>
        </div>
    `;

    setTimeout(() => {
        bookingForm.reset();
        resultBox.hidden = true;
        resultBox.style.display = "none";
        totalOutput.value = "";
        if (voucherInputField) voucherInputField.value = '';
        localStorage.removeItem('appliedVoucher');
    }, 5500);
});

// ---------------- REVEAL EFFECT ----------------
function reveal() {
    document.querySelectorAll('.reveal').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85 && rect.bottom > 0) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }
    });
}

window.addEventListener("scroll", reveal);
window.addEventListener("load", function () {
    reveal();
    updateNightsAndTotal();
});
