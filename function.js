export function renderMessage(doc, db) {
    let data = doc.data();
    let msgId = doc.id;

    let pelement = document.createElement("p");
    pelement.setAttribute("id", msgId);
    pelement.innerHTML = `
        <b>${data.username}:</b> 
        <span class="msg-text">${data.message}</span> 
        <span class="material-symbols-outlined delete-btn" style="cursor:pointer;">delete</span>
        <span class="material-symbols-outlined edit-btn" style="cursor:pointer;">edit</span>`;

    pelement.querySelector(".delete-btn").addEventListener("click", async () => {
        if (confirm("Are you sure you want to delete this message?")) {
            await db.collection("chat").doc(msgId).delete();
        }
    });

    let editBtn = pelement.querySelector(".edit-btn");
    editBtn.addEventListener("click", async () => {
        let newMsg = prompt("Enter new message:", data.message);
        if (newMsg && newMsg !== data.message) {
            await db.collection("chat").doc(msgId).update({ message: newMsg });
            editBtn.style.display = "none";
        }
    });

    document.getElementById("messages").appendChild(pelement);
}

export function getMessage(db, renderMessage) {
    db.collection("chat").onSnapshot((snapshot) => {
        snapshot.docChanges().forEach((change) => {
            if (change.type === "added") {
                renderMessage(change.doc, db);
            }
            if (change.type === "removed") {
                let elem = document.getElementById(change.doc.id);
                if (elem) elem.remove();
            }
            if (change.type === "modified") {
                let elem = document.getElementById(change.doc.id);
                if (elem) {
                    elem.querySelector(".msg-text").textContent =
                        change.doc.data().message;
                }
            }
        });
    });
}