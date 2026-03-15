
const estado = {};

function crearModal() {
    const modal = document.createElement("div");
    modal.id = "modal-comentarios";
    modal.innerHTML = `
        <div class="modal-overlay" id="modal-overlay"></div>
        <div class="modal-box">
            <div class="modal-header">
                <h3 id="modal-titulo">Comentarios</h3>
                <button class="modal-close" id="modal-close">&times;</button>
            </div>
            <div class="modal-lista" id="modal-lista">
                <p class="modal-vacio">No hay comentarios aún. ¡Sé el primero!</p>
            </div>
            <div class="modal-input-area">
                <input type="text" id="modal-input" placeholder="Escribe un comentario..." maxlength="200">
                <button id="modal-enviar">Enviar</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("modal-close").addEventListener("click", cerrarModal);
    document.getElementById("modal-overlay").addEventListener("click", cerrarModal);
    document.getElementById("modal-input").addEventListener("keydown", (e) => {
        if (e.key === "Enter") enviarComentario();
    });
    document.getElementById("modal-enviar").addEventListener("click", enviarComentario);
}

let postActual = null;

function abrirModal(postId) {
    postActual = postId;
    const modal = document.getElementById("modal-comentarios");
    document.getElementById("modal-titulo").textContent = `Comentarios de @${estado[postId].usuario}`;
    renderizarComentarios(postId);
    modal.classList.add("activo");
    document.getElementById("modal-input").focus();
}

function cerrarModal() {
    document.getElementById("modal-comentarios").classList.remove("activo");
    postActual = null;
}

function enviarComentario() {
    if (!postActual && postActual !== 0) return;
    const input = document.getElementById("modal-input");
    const texto = input.value.trim();
    if (!texto) return;

    estado[postActual].comentarios.push({
        texto,
        fecha: new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })
    });

    const btnComentario = document.querySelector(`[data-post-id="${postActual}"] .btn-comentario .count-label`);
    if (btnComentario) {
        const total = estado[postActual].comentarios.length;
        btnComentario.textContent = `${total} ${total === 1 ? "Comentario" : "Comentarios"}`;
    }

    input.value = "";
    renderizarComentarios(postActual);
}

function renderizarComentarios(postId) {
    const lista = document.getElementById("modal-lista");
    const comentarios = estado[postId].comentarios;

    if (comentarios.length === 0) {
        lista.innerHTML = `<p class="modal-vacio">No hay comentarios aún. ¡Sé el primero!</p>`;
        return;
    }

    lista.innerHTML = comentarios.map(c => `
        <div class="modal-comentario">
            <span class="comentario-texto">${c.texto}</span>
            <span class="comentario-hora">${c.fecha}</span>
        </div>
    `).join("");

    lista.scrollTop = lista.scrollHeight;
}


// LEER JSON Y GENERAR POSTS
fetch("bd.json")
    .then(response => response.json())
    .then(data => {
        const main = document.querySelector(".main");

        data.posts.forEach((post, index) => {
            estado[index] = {
                usuario: post.usuario,
                likes: post.likes,
                likeado: false,
                comentarios: [],
                shares: 0
            };
        });

        crearModal();

        data.posts.forEach((post, index) => {
            const box = document.createElement("div");
            box.classList.add("boxes");
            box.setAttribute("data-post-id", index);

            const hashtags = post.hashtags.map(tag => `<p>${tag}</p>`).join("");

            box.innerHTML = `
            <div class="box">
                <div class="box-main">
                    <div class="box_usuario">
                        <img src="${post.user}" alt="${post.usuario}">
                        <h3>${post.usuario}</h3>
                    </div>
                    <div class="box_comment">
                        <p>${post.comentario}</p>
                        <div class="box_hashtag">
                            ${hashtags}
                        </div>
                        <img src="${post.img}" alt="Imagen del post">
                    </div>
                </div>
            </div>
            <div class="box-footer">
                <div class="box-f_s">
                    <button class="btn-like" data-id="${index}">
                        <svg class="heart-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                        </svg>
                        <span class="count-label">${post.likes} Likes</span>
                    </button>
                </div>
                <div class="box-f_s">
                    <button class="btn-comentario" data-id="${index}">
                        <svg class="comment-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                        </svg>
                        <span class="count-label">0 Comentarios</span>
                    </button>
                </div>
                <div class="box-f_s">
                    <button class="btn-compartir" data-id="${index}">
                        <svg class="share-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <circle cx="18" cy="5" r="3"/>
                            <circle cx="6" cy="12" r="3"/>
                            <circle cx="18" cy="19" r="3"/>
                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                        </svg>
                        <span class="count-label">0 Shares</span>
                    </button>
                </div>
            </div>
            `;

            main.appendChild(box);

            // LIKE
            const btnLike = box.querySelector(".btn-like");
            btnLike.addEventListener("click", () => {
                const s = estado[index];
                s.likeado = !s.likeado;
                s.likes += s.likeado ? 1 : -1;
                const svg = btnLike.querySelector(".heart-icon");
                const label = btnLike.querySelector(".count-label");
                if (s.likeado) {
                    svg.classList.add("liked");
                    btnLike.classList.add("liked", "pop");
                    setTimeout(() => btnLike.classList.remove("pop"), 300);
                } else {
                    svg.classList.remove("liked");
                    btnLike.classList.remove("liked");
                }
                label.textContent = `${s.likes} ${s.likes === 1 ? "Like" : "Likes"}`;
            });

            // COMENTARIO
            box.querySelector(".btn-comentario").addEventListener("click", () => abrirModal(index));

            // COMPARTIR
            const btnCompartir = box.querySelector(".btn-compartir");
            btnCompartir.addEventListener("click", () => {
                estado[index].shares++;
                const total = estado[index].shares;
                btnCompartir.querySelector(".count-label").textContent = `${total} ${total === 1 ? "Share" : "Shares"}`;
                btnCompartir.classList.add("shared");
                setTimeout(() => btnCompartir.classList.remove("shared"), 300);
            });
        });
    })
    .catch(error => console.log(error));
