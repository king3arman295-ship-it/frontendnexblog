// ================= NAVBAR TOGGLE =================
const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");

if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
        mobileMenu.classList.toggle("hidden");
    });
}


// ================= REVEAL ANIMATION =================
const reveals = document.querySelectorAll(".reveal");

function revealSections() {

    reveals.forEach(section => {

        const top = section.getBoundingClientRect().top;

        if (top < window.innerHeight - 100) {
            section.classList.add("active");
        }

    });

}

window.addEventListener("scroll", revealSections);
revealSections();


// ================= COUNTERS =================
const counters = document.querySelectorAll(".counter");

counters.forEach(counter => {

    const update = () => {

        const target = +counter.dataset.target;
        const current = +counter.innerText;
        const increment = target / 60;

        if (current < target) {
            counter.innerText = Math.ceil(current + increment);
            setTimeout(update, 20);
        } else {
            counter.innerText = target;
        }

    };

    update();
});


// ================= LOAD POSTS =================
async function loadPosts() {

    const container = document.getElementById("postsContainer");
    if (!container) return;

    try {

        const res = await fetch("http://localhost:5000/api/posts");
        const posts = await res.json();

        container.innerHTML = "";

        posts.forEach(post => {

            container.innerHTML += `
                <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                    
                    <img src="${post.coverImage || 'https://picsum.photos/600/400'}" class="w-full">

                    <div class="p-6">

                        <h3 class="text-xl font-bold">${post.title}</h3>

                        <p class="text-slate-400 mt-3">${post.excerpt}</p>

                        <a href="post.html?slug=${post.slug}" class="text-blue-400 mt-4 inline-block">
                            Read More →
                        </a>

                    </div>

                </div>
            `;
        });

    } catch (err) {
        console.log(err);
    }
}

document.addEventListener("DOMContentLoaded", loadPosts);


// ================= SINGLE POST =================
async function loadPost() {

    const titleEl = document.getElementById("title");
    const contentEl = document.getElementById("content");

    if (!titleEl || !contentEl) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");

    try {

        const res = await fetch("http://localhost:5000/api/posts");
        const posts = await res.json();

        const post = posts.find(p => p.slug === slug);

        if (!post) return;

        titleEl.innerText = post.title;
        contentEl.innerText = post.content;

    } catch (err) {
        console.log(err);
    }
}


// ================= NAVBAR =================
function getLink(href, text) {
    return `<a href="${href}" class="hover:text-blue-400 transition">${text}</a>`;
}

async function loadNavbar() {

    const nav = document.getElementById("navLinks");
    if (!nav) return;

    const token = localStorage.getItem("token");

    let links = `
        ${getLink("index.html", "Home")}
        ${getLink("blog.html", "Blog")}
        ${getLink("login.html", "Login")}
        ${getLink("register.html", "Register")}
    `;

    if (token) {

        try {

            const res = await fetch("http://localhost:5000/api/auth/me", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const user = await res.json();

            if (user.role === "admin") {

                links = `
                    ${getLink("index.html", "Home")}
                    ${getLink("blog.html", "Blog")}
                    ${getLink("admin.html", "Dashboard")}
                    <a href="#" id="logoutBtn" class="hover:text-red-400 transition">Logout</a>
                `;

            } else {

                links = `
                    ${getLink("index.html", "Home")}
                    ${getLink("blog.html", "Blog")}
                    ${getLink("profile.html", "Profile")}
                    <a href="#" id="logoutBtn" class="hover:text-red-400 transition">Logout</a>
                `;
            }

        } catch (err) {
            console.log(err);
        }
    }

    nav.innerHTML = links;

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("token");
            location.reload();
        });
    }
}

document.addEventListener("DOMContentLoaded", loadNavbar);


// ================= ADMIN CREATE POST =================
async function createPost() {

    const token = localStorage.getItem("token");

    const title = document.getElementById("title");
    const slug = document.getElementById("slug");
    const excerpt = document.getElementById("excerpt");
    const content = document.getElementById("content");

    if (!title || !slug || !excerpt || !content) return;

    const data = {
        title: title.value,
        slug: slug.value,
        excerpt: excerpt.value,
        content: content.value
    };

    try {

        const res = await fetch("http://localhost:5000/api/posts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await res.json();

        alert("Post Created!");

        loadAdminPosts();

    } catch (err) {
        console.log(err);
    }
}


// ================= ADMIN LOAD POSTS =================
async function loadAdminPosts() {

    const container = document.getElementById("postsList");
    if (!container) return;

    const res = await fetch("http://localhost:5000/api/posts");
    const posts = await res.json();

    container.innerHTML = "";

    posts.forEach(post => {

        container.innerHTML += `
            <div class="p-3 border border-slate-700 rounded mb-3">
                <h3 class="font-bold">${post.title}</h3>
                <p class="text-sm text-slate-400">${post.slug}</p>
            </div>
        `;
    });
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("postsList")) {
        loadAdminPosts();
    }
});


// ================= LOGIN =================
async function login() {

    const email = document.getElementById("email");
    const password = document.getElementById("password");

    if (!email || !password) return;

    try {

        const res = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email.value,
                password: password.value
            })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message);
            return;
        }

        localStorage.setItem("token", data.token);

        window.location.href = "index.html";

    } catch (err) {
        console.log(err);
    }
}


// ================= REGISTER =================
async function register() {

    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const password = document.getElementById("password");

    if (!name || !email || !password) return;

    try {

        const res = await fetch("http://localhost:5000/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name.value,
                email: email.value,
                password: password.value
            })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message);
            return;
        }

        alert("Registered successfully");

        window.location.href = "login.html";

    } catch (err) {
        console.log(err);
    }
}


// ================= BUTTON BINDINGS =================
document.addEventListener("DOMContentLoaded", () => {

    const loginBtn = document.getElementById("loginBtn");
    if (loginBtn) loginBtn.addEventListener("click", login);

    const registerBtn = document.getElementById("registerBtn");
    if (registerBtn) registerBtn.addEventListener("click", register);

});
async function loadProfile() {

    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {

        const res = await fetch("http://localhost:5000/api/auth/me", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!res.ok) {
            localStorage.removeItem("token");
            window.location.href = "login.html";
            return;
        }

        const user = await res.json();

        const nameEl = document.getElementById("name");
        const emailEl = document.getElementById("email");
        const roleEl = document.getElementById("role");

        if (nameEl) nameEl.innerText = user.name;
        if (emailEl) emailEl.innerText = user.email;
        if (roleEl) roleEl.innerText = user.role;

    } catch (err) {
        console.log(err);
    }
}
document.addEventListener("DOMContentLoaded", () => {

    if (document.getElementById("name")) {
        loadProfile();
    }

});document.addEventListener("click", (e) => {

    if (e.target && e.target.id === "logoutBtn") {
        localStorage.removeItem("token");
        window.location.href = "login.html";
    }

});
async function loadAdminPosts() {

    const container = document.getElementById("postsList");
    if (!container) return;

    try {

        const res = await fetch("http://localhost:5000/api/posts");
        const posts = await res.json();

        container.innerHTML = "";

        posts.forEach(post => {

            container.innerHTML += `
                <div class="p-3 mb-3 border border-slate-700 rounded">

                    <h3 class="font-bold">${post.title}</h3>
                    <p class="text-sm text-slate-400">${post.slug}</p>

                    <button onclick="deletePost('${post._id}')"
                        class="mt-2 bg-red-600 px-3 py-1 rounded text-sm">
                        Delete
                    </button>

                </div>
            `;
        });

    } catch (err) {
        console.log(err);
    }
}
async function createPost() {

    const token = localStorage.getItem("token");

    const data = {
        title: document.getElementById("title").value,
        slug: document.getElementById("slug").value,
        excerpt: document.getElementById("excerpt").value,
        content: document.getElementById("content").value
    };

    try {

        const res = await fetch("http://localhost:5000/api/posts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await res.json();

        if (!res.ok) {
            alert(result.message);
            return;
        }

        alert("Post created!");

        loadAdminPosts();

    } catch (err) {
        console.log(err);
    }
}
async function deletePost(id) {

    const token = localStorage.getItem("token");

    try {

        const res = await fetch(`http://localhost:5000/api/posts/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message);
            return;
        }

        alert("Post deleted!");

        loadAdminPosts();

    } catch (err) {
        console.log(err);
    }
}
document.addEventListener("DOMContentLoaded", () => {

    const createBtn = document.getElementById("createBtn");

    if (createBtn) {
        createBtn.addEventListener("click", createPost);
    }

    if (document.getElementById("postsList")) {
        loadAdminPosts();
    }

});
document.addEventListener("click", (e) => {

    if (e.target && e.target.id === "logoutBtn") {
        localStorage.removeItem("token");
        window.location.href = "login.html";
    }

});