export function generatePublicId() {
    const letters = "abcdefghijklmnopqrstuvwxyz";
    const buf = new Uint32Array(12);
    crypto.getRandomValues(buf);
  
    let id = "";
    for (let i = 0; i < 3; i++) id += letters[buf[i] % 26];   // 3 ta harf
    for (let i = 3; i < 12; i++) id += buf[i] % 10;            // 9 ta raqam
    return id; // masalan: shd123782339
  }