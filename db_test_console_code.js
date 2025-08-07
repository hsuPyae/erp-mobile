let request = indexedDB.open("POS_DB");
request.onsuccess = function(event) {
    let db = event.target.result;
    let tx = db.transaction("customers", "readonly");
    let store = tx.objectStore("customers");
    let getAllRequest = store.getAll();

    getAllRequest.onsuccess = function() {
        console.log("Manual Read Test: ", getAllRequest.result);
    };
};

const dbRequest = indexedDB.open("POS_DB",1);
dbRequest.onsuccess = function(event) {
    const db = event.target.result;
    const tx = db.transaction("sales", "readonly");
    const store = tx.objectStore("sales");
    const getAllRequest = store.getAll();

    getAllRequest.onsuccess = function() {
        console.log("💾 All Sales Tx:", getAllRequest.result);
        console.log("🔹 Sale Payload:", JSON.stringify(getAllRequest.result, null, 2));

    };
};
