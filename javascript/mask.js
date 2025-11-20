
function showpassword() {

    var Inputpass = document.getElementById("password")
    var showpwd = document.getElementById("show-pwd")

    if (Inputpass.type === 'password') {

        Inputpass.setAttribute('type', 'text')
        showpwd.classList.replace('bi-eye-fill', 'bi-eye-slash-fill')

    } else {

        Inputpass.setAttribute('type', 'password')
        showpwd.classList.replace('bi-eye-slash-fill', 'bi-eye-fill')

    }
}

// -- Divisão -- //

// <!--Mascara de preços--> //

const el = document.getElementById('price');

el.addEventListener('input', maskPrice);
el.addEventListener('blur', onBlur);

function maskPrice(e) {
    const input = e.target;

    let digits = input.value.replace(/\D/g, '');

    digits = digits.padStart(3, '0');

    const cents = digits.slice(-2);
    let integer = digits.slice(0, -2);

    integer = String(parseInt(integer, 10) || 0);

    const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    input.value = `R$ ${formattedInteger},${cents}`;

    setTimeout(() => {
        input.setSelectionRange(input.value.length, input.value.length);
    }, 0);
}

function onBlur(e) {

    if (!e.target.value || e.target.value.trim() === '') {
        e.target.value = '';
    }
}

function parsePrice(value) {
    if (!value) return 0;
    const digits = String(value).replace(/\D/g, '');
    return Number(digits) / 100;
}

// -- Divisão -- //

// <!--Mascara de número Tel--> //

const numero = document.getElementById('numero');

numero.addEventListener('input', (e) => {
    let valor = e.target.value.replace(/\D/g, ''); // remove tudo que não for número

    if (valor.length > 11) valor = valor.slice(0, 11); // limita a 11 dígitos

    if (valor.length > 6) {
        valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
    } else if (valor.length > 2) {
        valor = valor.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
    } else {
        valor = valor.replace(/^(\d*)/, '($1');
    }

    e.target.value = valor;
});

// -- Divisão -- //
