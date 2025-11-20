
//agenda

function agenda() {

    const modal = document.getElementById("agenda-modal")

    modal.classList.add('abrir')

    modal.addEventListener('click', (e) => {

        if (e.target.id == 'fecharbtn-agenda') {

            modal.classList.remove("abrir")
        }
    })

}

//Carrinho

function carrinhomodal() {

    const modal = document.getElementById("carrinho")

    modal.classList.add('abrir')

    modal.addEventListener('click', (e) => {

        if (e.target.id == 'fecharbtn-cart') {

            modal.classList.remove("abrir")
        }
    })

}

//Musica player

function playermusic() {

    const modal = document.getElementById("player")

    modal.classList.add('abrir')

    modal.addEventListener('click', (e) => {

        if (e.target.id == 'fecharbtn-player') {

            modal.classList.remove("abrir")
        }
    })
}


//Configurações

function cog() {

    const modal = document.getElementById("cog");

    modal.classList.add('abrir');

    modal.addEventListener('click', (e) => {

        if (e.target.id === "fecharbtn-cog") {

            modal.classList.remove('abrir');
        }
    });
}


//Enviar produto

function register() {

    const enviar = document.getElementById("register-modal")

    enviar.classList.add('abrir')

    modal.addEventListener('click', (e) => {

        if (e.target.id == "fecharbtn-register") {

            enviar.classList.remove('abrir')
        }
    })

}

//Mensagens

function email() {

    const email = document.getElementById("email")

    email.classList.add('abrir')

    email.addEventListener('click', (e) => {

        if (e.target.id == "fecharbtn-email") {

            email.classList.remove('abrir')
        }
    })
}

//Histórico de Vendas

function saleshistory() {

    const hist = document.getElementById("salesHistoryModal")

    hist.classList.add('abrir')

    hist.addEventListener('click', (e) => {

        if (e.target.id == "fecharbtn-salesHistory") {

            hist.classList.remove('abrir')
        }
    })
}

function menuList() {

    const enviar = document.getElementById("MenuMobileList")

    enviar.classList.add('abrir')

    modal.addEventListener('clicker', (e) => {

        if (e.target.id == "closeMenuList" || e.target.id == "fecharbtn") {

            enviar.classList.remove('abrir')

        }
    })
}